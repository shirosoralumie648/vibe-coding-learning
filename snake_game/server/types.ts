export type LanguageMode = 'mixed';

export interface CreateRunPayload {
  theme: string;
  languageMode: LanguageMode;
}

export interface WordEatenPayload {
  runId: string;
  word: string;
  index: number;
  score: number;
}

export interface FinishRunPayload {
  score: number;
}

export interface PoemLineRecord {
  id: number;
  run_id: string;
  event_idx: number;
  line_text: string;
  created_at: number;
}

export interface ImageRecord {
  id: number;
  run_id: string;
  from_event_idx: number;
  to_event_idx: number;
  image_url: string;
  prompt: string;
  created_at: number;
}
