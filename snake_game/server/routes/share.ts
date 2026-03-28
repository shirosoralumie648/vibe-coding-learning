import type Database from 'better-sqlite3';
import { Router } from 'express';
import { listImagesByRun } from '../repositories/imagesRepo';
import { listPoemLinesByRun } from '../repositories/poemRepo';
import { getRunByShareId } from '../repositories/runsRepo';
import type { MoodType } from '../types';

const MOOD_LABELS: Record<MoodType, string> = {
  night: 'Moonlit Night',
  storm: 'Electric Storm',
  dream: 'Surreal Dream',
};

export function createShareRouter(db: Database.Database): Router {
  const router = Router();

  router.get('/:shareId', (req, res) => {
    const shareId = req.params.shareId;
    const run = getRunByShareId(db, shareId);

    if (!run) {
      res.status(404).send('<h1>Share not found</h1>');
      return;
    }

    const lines = listPoemLinesByRun(db, run.id);
    const images = listImagesByRun(db, run.id);

    const poemHtml = lines
      .map(
        (line) =>
          `<li>${escapeHtml(line.line_text)}${renderMoodTag(line.mood)}</li>`,
      )
      .join('');
    const imageHtml = images
      .map(
        (image) => `
          <figure class="card">
            <img src="${escapeAttribute(image.image_url)}" alt="AI art ${image.to_event_idx}" />
            <figcaption>
              Words ${image.from_event_idx}-${image.to_event_idx}
              ${renderMoodTag(image.mood)}
            </figcaption>
          </figure>
        `,
      )
      .join('');

    res.send(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Snake AI Share</title>
          <style>
            body { font-family: "Segoe UI", sans-serif; margin: 0; background: #f3f7ff; color: #1d2c42; }
            .wrap { max-width: 920px; margin: 0 auto; padding: 24px; }
            .panel { background: #fff; border-radius: 16px; border: 1px solid #d7e0ef; padding: 20px; margin-bottom: 18px; }
            h1, h2 { margin: 0 0 10px; }
            ul { margin: 0; padding-left: 20px; line-height: 1.8; }
            .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 12px; }
            .card { margin: 0; background: #fbfdff; border: 1px solid #d7e0ef; border-radius: 12px; overflow: hidden; }
            .card img { width: 100%; display: block; }
            .card figcaption { padding: 8px 10px; font-size: 13px; color: #55657d; }
            .meta { color: #5b6c86; }
            .mood-tag {
              display: inline-block;
              margin-left: 8px;
              padding: 2px 8px;
              border-radius: 999px;
              font-size: 11px;
              font-weight: 700;
              color: #fff;
              background: linear-gradient(90deg, #2f66f1, #7452c5);
            }
          </style>
        </head>
        <body>
          <main class="wrap">
            <section class="panel">
              <h1>Snake AI Co-Creation</h1>
              <p class="meta">Theme: ${escapeHtml(run.theme)} | Score: ${run.score}</p>
              <p class="meta">Share ID: ${escapeHtml(shareId)}</p>
            </section>
            <section class="panel">
              <h2>Poem</h2>
              <ul>${poemHtml || '<li>No lines generated.</li>'}</ul>
            </section>
            <section class="panel">
              <h2>Artwork</h2>
              <div class="grid">${imageHtml || '<p>No images generated.</p>'}</div>
            </section>
          </main>
        </body>
      </html>
    `);
  });

  return router;
}

function escapeHtml(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttribute(input: string): string {
  return escapeHtml(input);
}

function renderMoodTag(mood: string | null): string {
  if (!mood) {
    return '';
  }
  if (!Object.hasOwn(MOOD_LABELS, mood)) {
    return '';
  }
  const label = MOOD_LABELS[mood as MoodType];
  return `<span class="mood-tag">${escapeHtml(label)}</span>`;
}
