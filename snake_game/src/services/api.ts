export interface CreateRunResponse {
  runId: string;
}

export interface FinishRunResponse {
  shareId: string;
  shareUrl: string;
}

export async function createRun(theme: string): Promise<CreateRunResponse> {
  const response = await fetch('/api/runs', {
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

interface WordEatenPayload {
  runId: string;
  word: string;
  index: number;
  score: number;
}

export async function sendWordEaten(payload: WordEatenPayload): Promise<void> {
  const response = await fetch('/api/events/word-eaten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }
}

export async function finishRun(
  runId: string,
  score: number,
): Promise<FinishRunResponse> {
  const response = await fetch(`/api/runs/${runId}/finish`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ score }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return (await response.json()) as FinishRunResponse;
}
