import type Database from 'better-sqlite3';
import { Router } from 'express';
import { z } from 'zod';
import { config } from '../config';
import {
  addWordEvent,
  getRecentWords,
  listWordEventsByRun,
} from '../repositories/eventsRepo';
import { addImage, listImagesByRun } from '../repositories/imagesRepo';
import { addPoemLine, listPoemLinesByRun } from '../repositories/poemRepo';
import {
  createRun,
  finishRun,
  getRunById,
  updateRunScore,
} from '../repositories/runsRepo';
import {
  buildImagePrompt,
  buildLinePrompt,
  shouldGenerateImage,
  withRetry,
} from '../services/generationService';
import { RunJobQueue } from '../services/jobQueue';
import { OpenAiClient } from '../services/openaiClient';
import { SseHub } from '../services/sseHub';

const createRunSchema = z.object({
  theme: z.string().min(1).max(120).default('Mixed Dreams'),
  languageMode: z.literal('mixed').default('mixed'),
});

const moodSchema = z.enum(['night', 'storm', 'dream']);

const wordEatenSchema = z.object({
  runId: z.string().min(8),
  word: z.string().min(1).max(60),
  index: z.number().int().min(1),
  score: z.number().int().min(0),
  mood: moodSchema.nullish(),
  moodExpiresAt: z.number().int().positive().nullish(),
});

const finishRunSchema = z.object({
  score: z.number().int().min(0),
});

interface ApiDeps {
  db: Database.Database;
  queue: RunJobQueue;
  openai: OpenAiClient;
  sse: SseHub;
}

export function createApiRouter(deps: ApiDeps): Router {
  const router = Router();

  router.post('/runs', (req, res) => {
    const parsed = createRunSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const runId = createRun(deps.db, parsed.data);
    res.json({ runId });
  });

  router.get('/runs/:runId/stream', (req, res) => {
    const runId = req.params.runId;
    const run = getRunById(deps.db, runId);
    if (!run) {
      res.status(404).json({ error: 'run not found' });
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    deps.sse.addClient(runId, res);
    res.write(`event: connected\n`);
    res.write(`data: ${JSON.stringify({ runId })}\n\n`);

    const existingLines = listPoemLinesByRun(deps.db, runId);
    const existingImages = listImagesByRun(deps.db, runId);

    for (const line of existingLines) {
      deps.sse.publish(runId, 'line_generated', {
        id: line.id,
        eventIndex: line.event_idx,
        lineText: line.line_text,
        mood: line.mood,
        createdAt: line.created_at,
      });
    }

    for (const image of existingImages) {
      deps.sse.publish(runId, 'image_generated', {
        id: image.id,
        fromEventIndex: image.from_event_idx,
        toEventIndex: image.to_event_idx,
        imageUrl: image.image_url,
        prompt: image.prompt,
        mood: image.mood,
        createdAt: image.created_at,
      });
    }

    req.on('close', () => {
      deps.sse.removeClient(runId, res);
    });
  });

  router.post('/events/word-eaten', (req, res) => {
    const parsed = wordEatenSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const payload = parsed.data;
    const run = getRunById(deps.db, payload.runId);

    if (!run) {
      res.status(404).json({ error: 'run not found' });
      return;
    }

    if (run.status !== 'running') {
      res.status(409).json({ error: 'run is not running' });
      return;
    }

    addWordEvent(deps.db, payload);
    updateRunScore(deps.db, payload.runId, payload.score);

    deps.queue.enqueue(payload.runId, async () => {
      const recentWords = getRecentWords(deps.db, payload.runId, 3);

      try {
        const linePrompt = buildLinePrompt({
          theme: run.theme,
          currentWord: payload.word,
          recentWords,
          mood: payload.mood,
        });

        const lineText = await withRetry(
          () => deps.openai.generateLine(linePrompt),
          1,
        );
        const lineId = addPoemLine(deps.db, {
          runId: payload.runId,
          eventIndex: payload.index,
          lineText,
          mood: payload.mood,
        });

        deps.sse.publish(payload.runId, 'line_generated', {
          id: lineId,
          eventIndex: payload.index,
          lineText,
          mood: payload.mood ?? null,
          createdAt: Date.now(),
        });
      } catch (error) {
        deps.sse.publish(payload.runId, 'generation_error', {
          type: 'line',
          message: formatError(error),
          eventIndex: payload.index,
        });
      }

      if (!shouldGenerateImage(payload.index)) {
        return;
      }

      try {
        const latest = getRecentWords(deps.db, payload.runId, 3);
        const imagePrompt = buildImagePrompt({
          theme: run.theme,
          recentWords: latest,
          mood: payload.mood,
        });

        const imageUrl = await withRetry(
          () => deps.openai.generateImage(imagePrompt),
          1,
        );
        const imageId = addImage(deps.db, {
          runId: payload.runId,
          fromEventIndex: Math.max(1, payload.index - 2),
          toEventIndex: payload.index,
          imageUrl,
          prompt: imagePrompt,
          mood: payload.mood,
        });

        deps.sse.publish(payload.runId, 'image_generated', {
          id: imageId,
          fromEventIndex: Math.max(1, payload.index - 2),
          toEventIndex: payload.index,
          imageUrl,
          prompt: imagePrompt,
          mood: payload.mood ?? null,
          createdAt: Date.now(),
        });
      } catch (error) {
        deps.sse.publish(payload.runId, 'generation_error', {
          type: 'image',
          message: formatError(error),
          eventIndex: payload.index,
        });
      }
    });

    res.status(202).json({ accepted: true });
  });

  router.post('/runs/:runId/finish', (req, res) => {
    const runId = req.params.runId;
    const parsed = finishRunSchema.safeParse(req.body ?? {});

    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const run = getRunById(deps.db, runId);
    if (!run) {
      res.status(404).json({ error: 'run not found' });
      return;
    }

    const shareId = finishRun(deps.db, runId, parsed.data.score);
    const shareUrl = `${config.appOrigin.replace(/\/$/, '')}/share/${shareId}`;

    res.json({ shareId, shareUrl });
  });

  router.get('/runs/:runId/artifacts', (req, res) => {
    const runId = req.params.runId;
    const run = getRunById(deps.db, runId);
    if (!run) {
      res.status(404).json({ error: 'run not found' });
      return;
    }

    const events = listWordEventsByRun(deps.db, runId);
    const lines = listPoemLinesByRun(deps.db, runId);
    const images = listImagesByRun(deps.db, runId);

    res.json({ run, events, lines, images });
  });

  return router;
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unknown generation error';
}
