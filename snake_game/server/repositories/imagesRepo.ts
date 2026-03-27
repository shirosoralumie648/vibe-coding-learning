import type Database from 'better-sqlite3';
import type { ImageRecord } from '../types';

interface AddImageInput {
  runId: string;
  fromEventIndex: number;
  toEventIndex: number;
  imageUrl: string;
  prompt: string;
}

export function initImagesSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_id TEXT NOT NULL,
      from_event_idx INTEGER NOT NULL,
      to_event_idx INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      prompt TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );
  `);
}

export function addImage(
  db: Database.Database,
  input: AddImageInput,
): number {
  const result = db
    .prepare(
      `
      INSERT INTO images (
        run_id, from_event_idx, to_event_idx, image_url, prompt, created_at
      ) VALUES (
        @run_id, @from_event_idx, @to_event_idx, @image_url, @prompt, @created_at
      )
    `,
    )
    .run({
      run_id: input.runId,
      from_event_idx: input.fromEventIndex,
      to_event_idx: input.toEventIndex,
      image_url: input.imageUrl,
      prompt: input.prompt,
      created_at: Date.now(),
    });

  return Number(result.lastInsertRowid);
}

export function listImagesByRun(
  db: Database.Database,
  runId: string,
): ImageRecord[] {
  return db
    .prepare(
      `
      SELECT *
      FROM images
      WHERE run_id = ?
      ORDER BY to_event_idx ASC, id ASC
    `,
    )
    .all(runId) as ImageRecord[];
}
