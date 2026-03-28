import {
  activateMood,
  getRemainingMoodMs,
  isMoodExpired,
  resolveMoodForWord,
} from './moodUtils';

describe('mood utils', () => {
  it('resolves configured magic words to moods', () => {
    expect(resolveMoodForWord('夜')).toBe('night');
    expect(resolveMoodForWord('风')).toBe('storm');
    expect(resolveMoodForWord('梦')).toBe('dream');
    expect(resolveMoodForWord('moon')).toBeNull();
  });

  it('activates mood with default 10s duration', () => {
    const now = 1000;
    const state = activateMood(now, 'night');

    expect(state.activeMood).toBe('night');
    expect(state.expiresAt).toBe(11000);
    expect(state.remainingMs).toBe(10000);
  });

  it('supports custom duration on activation', () => {
    const state = activateMood(500, 'storm', 4000);
    expect(state.expiresAt).toBe(4500);
    expect(state.remainingMs).toBe(4000);
  });

  it('calculates remaining time with floor at zero', () => {
    expect(getRemainingMoodMs(3000, 5000)).toBe(2000);
    expect(getRemainingMoodMs(7000, 5000)).toBe(0);
    expect(getRemainingMoodMs(7000, null)).toBe(0);
  });

  it('detects expiration correctly', () => {
    expect(isMoodExpired(15000, 14999)).toBe(true);
    expect(isMoodExpired(14998, 14999)).toBe(false);
    expect(isMoodExpired(14998, null)).toBe(true);
  });
});
