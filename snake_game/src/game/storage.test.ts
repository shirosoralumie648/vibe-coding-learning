import { loadBestScore, saveBestScore } from './storage';

describe('best score storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns 0 when best score is not stored', () => {
    expect(loadBestScore()).toBe(0);
  });

  it('saves and loads best score from localStorage', () => {
    saveBestScore(12);

    expect(loadBestScore()).toBe(12);
  });

  it('returns 0 for malformed values', () => {
    localStorage.setItem('snake.bestScore', 'nope');

    expect(loadBestScore()).toBe(0);
  });
});
