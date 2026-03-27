export interface LineGeneratedEvent {
  id: number;
  eventIndex: number;
  lineText: string;
  createdAt: number;
}

export interface ImageGeneratedEvent {
  id: number;
  fromEventIndex: number;
  toEventIndex: number;
  imageUrl: string;
  prompt: string;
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

export function subscribeRunStream(
  runId: string,
  handlers: SubscribeHandlers,
): () => void {
  const source = new EventSource(`/api/runs/${runId}/stream`);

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
