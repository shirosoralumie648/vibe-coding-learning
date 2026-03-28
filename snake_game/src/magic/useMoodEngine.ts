import { useCallback, useEffect, useState } from 'react';
import { MOOD_DURATION_MS, type MoodType } from './magicWordsConfig';
import {
  activateMood,
  getRemainingMoodMs,
  isMoodExpired,
  resolveMoodForWord,
  type MoodRuntimeState,
} from './moodUtils';

const EMPTY_STATE: MoodRuntimeState = {
  activeMood: null,
  expiresAt: null,
  remainingMs: 0,
};

export interface UseMoodEngineResult extends MoodRuntimeState {
  activateFromWord: (word: string) => MoodType | null;
  clearMood: () => void;
}

export function useMoodEngine(): UseMoodEngineResult {
  const [state, setState] = useState<MoodRuntimeState>(EMPTY_STATE);

  const clearMood = useCallback(() => {
    setState(EMPTY_STATE);
  }, []);

  const activateFromWord = useCallback((word: string): MoodType | null => {
    const mood = resolveMoodForWord(word);
    if (!mood) {
      return null;
    }

    const now = Date.now();
    setState(activateMood(now, mood, MOOD_DURATION_MS));
    return mood;
  }, []);

  useEffect(() => {
    if (!state.activeMood || state.expiresAt === null) {
      return;
    }

    const timer = window.setInterval(() => {
      const now = Date.now();
      setState((prev) => {
        if (!prev.activeMood || prev.expiresAt === null) {
          return EMPTY_STATE;
        }

        if (isMoodExpired(now, prev.expiresAt)) {
          return EMPTY_STATE;
        }

        return {
          ...prev,
          remainingMs: getRemainingMoodMs(now, prev.expiresAt),
        };
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [state.activeMood, state.expiresAt]);

  useEffect(() => {
    if (!state.activeMood || state.expiresAt === null) {
      return;
    }

    const delay = Math.max(0, state.expiresAt - Date.now());
    const timeout = window.setTimeout(() => {
      setState(EMPTY_STATE);
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [state.activeMood, state.expiresAt]);

  return {
    ...state,
    activateFromWord,
    clearMood,
  };
}
