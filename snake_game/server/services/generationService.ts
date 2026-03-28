import type { MoodType } from '../types';

export interface LinePromptInput {
  theme: string;
  currentWord: string;
  recentWords: string[];
  mood?: MoodType | null;
}

export interface ImagePromptInput {
  theme: string;
  recentWords: string[];
  mood?: MoodType | null;
}

const MOOD_PROMPT_HINTS: Record<MoodType, string> = {
  night:
    'Moonlit night atmosphere, quiet glow, silver-blue tones, reflective and tender mood.',
  storm:
    'Electric storm atmosphere, charged sky, wind and motion, high contrast with kinetic energy.',
  dream:
    'Surreal dream atmosphere, floating forms, soft haze, unexpected but poetic color transitions.',
};

export function buildMoodPromptHint(mood?: MoodType | null): string | null {
  if (!mood) {
    return null;
  }
  return `Mood style: ${MOOD_PROMPT_HINTS[mood]}`;
}

export async function withRetry<T>(
  task: () => Promise<T>,
  retries = 1,
): Promise<T> {
  let attempt = 0;
  let lastError: unknown = null;

  while (attempt <= retries) {
    try {
      return await task();
    } catch (error) {
      lastError = error;
      attempt += 1;
    }
  }

  throw lastError;
}

export function shouldGenerateImage(index: number): boolean {
  return index > 0 && index % 3 === 0;
}

export function buildLinePrompt(input: LinePromptInput): string {
  const recent = input.recentWords.join(', ');
  const moodHint = buildMoodPromptHint(input.mood);
  return [
    `Theme: ${input.theme}`,
    `Current word: ${input.currentWord}`,
    `Recent words: ${recent}`,
    moodHint,
    'Write one short poetic line in mixed Chinese and English.',
    'Keep it vivid and concise.',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildImagePrompt(input: ImagePromptInput): string {
  const recent = input.recentWords.join(', ');
  const moodHint = buildMoodPromptHint(input.mood);
  return [
    `Theme: ${input.theme}`,
    `Keywords: ${recent}`,
    moodHint,
    'Create a painterly mini artwork that blends the keywords into one scene.',
    'Style: cinematic, textured, poetic.',
  ]
    .filter(Boolean)
    .join('\n');
}
