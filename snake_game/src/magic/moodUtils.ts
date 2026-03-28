import { MAGIC_WORD_TO_MOOD, type MoodType } from './magicWordsConfig';

export interface MoodRuntimeState {
  activeMood: MoodType | null;
  expiresAt: number | null;
  remainingMs: number;
}

export function resolveMoodForWord(word: string): MoodType | null {
  return MAGIC_WORD_TO_MOOD[word] ?? null;
}

export function activateMood(
  now: number,
  mood: MoodType,
  durationMs = 10000,
): MoodRuntimeState {
  const expiresAt = now + durationMs;
  return {
    activeMood: mood,
    expiresAt,
    remainingMs: durationMs,
  };
}

export function getRemainingMoodMs(
  now: number,
  expiresAt: number | null,
): number {
  if (expiresAt === null) {
    return 0;
  }
  return Math.max(0, expiresAt - now);
}

export function isMoodExpired(now: number, expiresAt: number | null): boolean {
  if (expiresAt === null) {
    return true;
  }
  return now >= expiresAt;
}
