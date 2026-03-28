import { buildApiUrl, resolveApiBaseUrl } from './baseUrl';
import type { MoodType } from '../magic/magicWordsConfig';

export interface LineGeneratedEvent {
  id: number;
  eventIndex: number;
  lineText: string;
  mood?: MoodType | null;
  createdAt: number;
}

export interface ImageGeneratedEvent {
  id: number;
  fromEventIndex: number;
  toEventIndex: number;
  imageUrl: string;
  prompt: string;
  mood?: MoodType | null;
  createdAt: number;
}

export interface GenerationErrorEvent {
  type: 'line' | 'image';
  message: string;
  eventIndex: number;
}

interface SubscribeHandlers {
  onLine: (event: LineGeneratedEvent) => void;
  onImage: (event: ImageGeneratedEvent) => void;
  onError: (event: GenerationErrorEvent) => void;
}

const API_BASE_URL = resolveApiBaseUrl(import.meta.env.VITE_API_BASE_URL);

export function subscribeRunStream(
  runId: string,
  handlers: SubscribeHandlers,
): () => void {
  const source = new EventSource(
    buildApiUrl(`/api/runs/${runId}/stream`, API_BASE_URL),
  );

  source.addEventListener('line_generated', (raw) => {
    handlers.onLine(JSON.parse(raw.data) as LineGeneratedEvent);
  });

  source.addEventListener('image_generated', (raw) => {
    handlers.onImage(JSON.parse(raw.data) as ImageGeneratedEvent);
  });

  source.addEventListener('generation_error', (raw) => {
    handlers.onError(JSON.parse(raw.data) as GenerationErrorEvent);
  });

  source.onerror = () => {
    handlers.onError({
      type: 'line',
      message: 'SSE disconnected. Trying to reconnect...',
      eventIndex: -1,
    });
  };

  return () => {
    source.close();
  };
}
