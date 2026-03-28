export const MOOD_TYPES = ['night', 'storm', 'dream'] as const;

export const MOOD_DURATION_MS = 10000;

export type MoodType = (typeof MOOD_TYPES)[number];

export const MAGIC_WORD_TO_MOOD: Record<string, MoodType> = {
  夜: 'night',
  风: 'storm',
  梦: 'dream',
};

export interface MoodVisualPreset {
  mood: MoodType;
  label: string;
  backgroundClass: string;
  snakeColor: string;
  foodColor: string;
}

export const MOOD_PRESETS: Record<MoodType, MoodVisualPreset> = {
  night: {
    mood: 'night',
    label: 'Moonlit Night',
    backgroundClass: 'mood-night',
    snakeColor: '#6ed7ff',
    foodColor: '#b984ff',
  },
  storm: {
    mood: 'storm',
    label: 'Electric Storm',
    backgroundClass: 'mood-storm',
    snakeColor: '#36d6c5',
    foodColor: '#ffd76f',
  },
  dream: {
    mood: 'dream',
    label: 'Surreal Dream',
    backgroundClass: 'mood-dream',
    snakeColor: '#ff8ec8',
    foodColor: '#7ad0ff',
  },
};
