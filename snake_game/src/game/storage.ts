const BEST_SCORE_KEY = 'snake.bestScore';

export function loadBestScore(): number {
  try {
    const raw = localStorage.getItem(BEST_SCORE_KEY);

    if (!raw) {
      return 0;
    }

    const score = Number.parseInt(raw, 10);

    return Number.isFinite(score) && score >= 0 ? score : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): void {
  try {
    localStorage.setItem(BEST_SCORE_KEY, String(Math.max(0, Math.floor(score))));
  } catch {
    // Storage can fail in private/restricted contexts.
  }
}
