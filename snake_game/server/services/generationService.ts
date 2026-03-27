export interface LinePromptInput {
  theme: string;
  currentWord: string;
  recentWords: string[];
}

export interface ImagePromptInput {
  theme: string;
  recentWords: string[];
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
  return [
    `Theme: ${input.theme}`,
    `Current word: ${input.currentWord}`,
    `Recent words: ${recent}`,
    'Write one short poetic line in mixed Chinese and English.',
    'Keep it vivid and concise.',
  ].join('\n');
}

export function buildImagePrompt(input: ImagePromptInput): string {
  const recent = input.recentWords.join(', ');
  return [
    `Theme: ${input.theme}`,
    `Keywords: ${recent}`,
    'Create a painterly mini artwork that blends the keywords into one scene.',
    'Style: cinematic, textured, poetic.',
  ].join('\n');
}
