// @vitest-environment node
import Database from 'better-sqlite3';
import {
  createRun,
  finishRun,
  getRunById,
  getRunByShareId,
  initSchema,
} from './runsRepo';

describe('runsRepo', () => {
  it('creates and fetches a run', () => {
    const db = new Database(':memory:');
    initSchema(db);

    const runId = createRun(db, {
      theme: '童话',
      languageMode: 'mixed',
    });

    const run = getRunById(db, runId);
    expect(run?.id).toBe(runId);
    expect(run?.status).toBe('running');
    expect(run?.theme).toBe('童话');
  });

  it('finishes a run and assigns unique share id', () => {
    const db = new Database(':memory:');
    initSchema(db);

    const runId = createRun(db, {
      theme: '科幻',
      languageMode: 'mixed',
    });

    const shareId = finishRun(db, runId, 12);
    const byShare = getRunByShareId(db, shareId);

    expect(shareId).toBeTruthy();
    expect(byShare?.id).toBe(runId);
    expect(byShare?.score).toBe(12);
    expect(byShare?.status).toBe('finished');
  });
});
