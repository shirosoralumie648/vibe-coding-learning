import express from 'express';
import { config } from './config';
import { createDatabase } from './db';
import { createApiRouter } from './routes/api';
import { createShareRouter } from './routes/share';
import { RunJobQueue } from './services/jobQueue';
import { OpenAiClient } from './services/openaiClient';
import { SseHub } from './services/sseHub';

const app = express();

const db = createDatabase();
const queue = new RunJobQueue();
const sse = new SseHub();
const openai = new OpenAiClient();

app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', createApiRouter({ db, queue, openai, sse }));
app.use('/share', createShareRouter(db));

app.listen(config.port, () => {
  console.log(`[server] listening on http://localhost:${config.port}`);
});
