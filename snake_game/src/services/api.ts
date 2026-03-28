import { buildApiUrl, resolveApiBaseUrl } from './baseUrl';
import type { MoodType } from '../magic/magicWordsConfig';

export interface CreateRunResponse {
  runId: string;
}

export interface FinishRunResponse {
  shareId: string;
  shareUrl: string;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

export async function createRun(theme: string): Promise<CreateRunResponse> {
  const response = await fetch(buildApiUrl('/api/runs', API_BASE_URL), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      theme,
      languageMode: 'mixed',
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as CreateRunResponse;
}

export interface WordEatenPayload {
  runId: string;
  word: string;
  index: number;
  score: number;
  mood?: MoodType;
  moodExpiresAt?: number;
}

export async function sendWordEaten(payload: WordEatenPayload): Promise<void> {
  const response = await fetch(
    buildApiUrl('/api/events/word-eaten', API_BASE_URL),
    {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }
}

export async function finishRun(
  runId: string,
  score: number,
): Promise<FinishRunResponse> {
  const response = await fetch(
    buildApiUrl(`/api/runs/${runId}/finish`, API_BASE_URL),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ score }),
    },
  );

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as FinishRunResponse;
}
