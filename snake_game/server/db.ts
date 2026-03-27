import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { config } from './config';
import { initWordEventsSchema } from './repositories/eventsRepo';
import { initImagesSchema } from './repositories/imagesRepo';
import { initPoemLinesSchema } from './repositories/poemRepo';
import { initSchema as initRunsSchema } from './repositories/runsRepo';

export function createDatabase(dbPath = config.dbPath): Database.Database {
  mkdirSync(dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);

  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  initRunsSchema(db);
  initWordEventsSchema(db);
  initPoemLinesSchema(db);
  initImagesSchema(db);

  return db;
}
