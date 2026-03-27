import type Database from 'better-sqlite3';
import type { PoemLineRecord } from '../types';

interface AddPoemLineInput {
  runId: string;
  eventIndex: number;
  lineText: string;
}

export function initPoemLinesSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS poem_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      run_id TEXT NOT NULL,
      event_idx INTEGER NOT NULL,
      line_text TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (run_id) REFERENCES runs(id)
    );
  `);
}

export function addPoemLine(
  db: Database.Database,
  input: AddPoemLineInput,
): number {
  const result = db
    .prepare(
      `
      INSERT INTO poem_lines (run_id, event_idx, line_text, created_at)
      VALUES (@run_id, @event_idx, @line_text, @created_at)
    `,
    )
    .run({
      run_id: input.runId,
      event_idx: input.eventIndex,
      line_text: input.lineText,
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
