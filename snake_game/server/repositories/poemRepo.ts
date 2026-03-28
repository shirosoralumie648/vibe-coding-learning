import type Database from 'better-sqlite3';
import type { MoodType, PoemLineRecord } from '../types';

interface AddPoemLineInput {
  runId: string;
  eventIndex: number;
  lineText: string;
  mood?: MoodType | null;
}

export function initPoemLinesSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS poem_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_id TEXT NOT NULL,
      event_idx INTEGER NOT NULL,
      line_text TEXT NOT NULL,
      mood TEXT,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );
  `);

  ensureColumn(db, 'poem_lines', 'mood', 'TEXT');
}

export function addPoemLine(
  db: Database.Database,
  input: AddPoemLineInput,
): number {
  const result = db
    .prepare(
      `
      INSERT INTO poem_lines (run_id, event_idx, line_text, mood, created_at)
      VALUES (@run_id, @event_idx, @line_text, @mood, @created_at)
    `,
    )
    .run({
      run_id: input.runId,
      event_idx: input.eventIndex,
      line_text: input.lineText,
      mood: input.mood ?? null,
      created_at: Date.now(),
    });

  return Number(result.lastInsertRowid);
}

export function listPoemLinesByRun(
  db: Database.Database,
  runId: string,
): PoemLineRecord[] {
  return db
    .prepare(
      `
      SELECT *
      FROM poem_lines
      WHERE run_id = ?
      ORDER BY event_idx ASC, id ASC
    `,
    )
    .all(runId) as PoemLineRecord[];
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
