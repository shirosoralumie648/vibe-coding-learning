import type Database from 'better-sqlite3';
import { customAlphabet } from 'nanoid';

const makeShareId = customAlphabet(
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ',
  12,
);

export type RunStatus = 'running' | 'finished';

export interface RunRecord {
  id: string;
  theme: string;
  language_mode: string;
  status: RunStatus;
  score: number;
  created_at: number;
  finished_at: number | null;
  share_id: string | null;
}

interface CreateRunInput {
  theme: string;
  languageMode: 'mixed';
}

export function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS runs (
      id TEXT PRIMARY KEY,
      theme TEXT NOT NULL,
      language_mode TEXT NOT NULL,
      status TEXT NOT NULL,
      score INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL,
      finished_at INTEGER,
      share_id TEXT UNIQUE
    );
  `);
}

export function createRun(db: Database.Database, input: CreateRunInput): string {
  const id = cryptoRandomId();
  const now = Date.now();

  db.prepare(
    `
    INSERT INTO runs (
      id, theme, language_mode, status, score, created_at, finished_at, share_id
    ) VALUES (
      @id, @theme, @language_mode, 'running', 0, @created_at, NULL, NULL
    )
  `,
  ).run({
    id,
    theme: input.theme,
    language_mode: input.languageMode,
    created_at: now,
  });

  return id;
}

export function getRunById(
  db: Database.Database,
  id: string,
): RunRecord | undefined {
  return db.prepare('SELECT * FROM runs WHERE id = ?').get(id) as
    | RunRecord
    | undefined;
}

export function getRunByShareId(
  db: Database.Database,
  shareId: string,
): RunRecord | undefined {
  return db.prepare('SELECT * FROM runs WHERE share_id = ?').get(shareId) as
    | RunRecord
    | undefined;
}

export function finishRun(
  db: Database.Database,
  id: string,
  score: number,
): string {
  const existing = getRunById(db, id);
  if (!existing) {
    throw new Error(`Run not found: ${id}`);
  }

  if (existing.share_id) {
    db.prepare(
      `
      UPDATE runs
      SET score = @score,
          status = 'finished',
          finished_at = @finished_at
      WHERE id = @id
    `,
    ).run({
      id,
      score,
      finished_at: Date.now(),
    });
    return existing.share_id;
  }

  let shareId = '';
  while (!shareId) {
    const candidate = makeShareId();
    const row = db
      .prepare('SELECT id FROM runs WHERE share_id = ? LIMIT 1')
      .get(candidate);
    if (!row) {
      shareId = candidate;
    }
  }

  db.prepare(
    `
    UPDATE runs
    SET score = @score,
        status = 'finished',
        finished_at = @finished_at,
        share_id = @share_id
    WHERE id = @id
  `,
  ).run({
    id,
    score,
    finished_at: Date.now(),
    share_id: shareId,
  });

  return shareId;
}

export function updateRunScore(
  db: Database.Database,
  id: string,
  score: number,
): void {
  db.prepare('UPDATE runs SET score = ? WHERE id = ?').run(score, id);
}

function cryptoRandomId(): string {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyz';
  let out = '';
  for (let i = 0; i < 20; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return out;
}
