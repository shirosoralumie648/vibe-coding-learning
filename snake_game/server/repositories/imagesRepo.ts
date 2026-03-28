import type Database from 'better-sqlite3';
import type { ImageRecord, MoodType } from '../types';

interface AddImageInput {
  runId: string;
  fromEventIndex: number;
  toEventIndex: number;
  imageUrl: string;
  prompt: string;
  mood?: MoodType | null;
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
      mood TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );
  `);

  ensureColumn(db, 'images', 'mood', 'TEXT');
}

export function addImage(
  db: Database.Database,
  input: AddImageInput,
): number {
  const result = db
    .prepare(
      `
      INSERT INTO images (
        run_id, from_event_idx, to_event_idx, image_url, prompt, mood, created_at
      ) VALUES (
        @run_id, @from_event_idx, @to_event_idx, @image_url, @prompt, @mood, @created_at
      )
    `,
    )
    .run({
      run_id: input.runId,
      from_event_idx: input.fromEventIndex,
      to_event_idx: input.toEventIndex,
      image_url: input.imageUrl,
      prompt: input.prompt,
      mood: input.mood ?? null,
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

function ensureColumn(
  db: Database.Database,
  table: string,
  column: string,
  sqlType: string,
): void {
  const rows = db
    .prepare(`PRAGMA table_info(${table})`)
    .all() as Array<{ name: string }>;
  if (rows.some((row) => row.name === column)) {
    return;
  }
  db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${sqlType};`);
}
