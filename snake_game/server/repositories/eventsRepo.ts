import type Database from 'better-sqlite3';

interface AddWordEventInput {
  runId: string;
  word: string;
  index: number;
  score: number;
}

export interface WordEventRecord {
  id: number;
  run_id: string;
  word: string;
  idx: number;
  score: number;
  created_at: number;
}

export function initWordEventsSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS word_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_id TEXT NOT NULL,
      word TEXT NOT NULL,
      idx INTEGER NOT NULL,
      score INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );
  `);
}

export function addWordEvent(
  db: Database.Database,
  input: AddWordEventInput,
): number {
  const result = db
    .prepare(
      `
      INSERT INTO word_events (run_id, word, idx, score, created_at)
      VALUES (@run_id, @word, @idx, @score, @created_at)
    `,
    )
    .run({
      run_id: input.runId,
      word: input.word,
      idx: input.index,
      score: input.score,
      created_at: Date.now(),
    });

  return Number(result.lastInsertRowid);
}

export function getRecentWords(
  db: Database.Database,
  runId: string,
  limit = 3,
): string[] {
  const rows = db
    .prepare(
      `
      SELECT word
      FROM word_events
      WHERE run_id = ?
      ORDER BY idx DESC
      LIMIT ?
    `,
    )
    .all(runId, limit) as Array<{ word: string }>;

  return rows.map((row) => row.word).reverse();
}

export function listWordEventsByRun(
  db: Database.Database,
  runId: string,
): WordEventRecord[] {
  return db
    .prepare(
      `
      SELECT *
      FROM word_events
      WHERE run_id = ?
      ORDER BY idx ASC
    `,
    )
    .all(runId) as WordEventRecord[];
}
