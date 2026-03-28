import { config } from '../config';

interface ResponsesApiResult {
  output_text?: string;
  output?: Array<{
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
}

interface ImagesApiResult {
  data?: Array<{
    url?: string;
    b64_json?: string;
  }>;
}

export function normalizeBaseUrl(rawBase: string): string {
  return rawBase.replace(/\/+$/, '');
}

export function buildOpenAiUrl(baseUrl: string, endpoint: string): string {
  const base = normalizeBaseUrl(baseUrl);
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  return `${base}${path}`;
}

export class OpenAiClient {
  constructor(
    private readonly apiKey: string = config.openAiApiKey,
    private readonly baseUrl: string = config.openAiBaseUrl,
  ) {}

  async generateLine(prompt: string): Promise<string> {
    const payload = {
      model: config.textModel,
      input: prompt,
    };

    const response = await this.request<ResponsesApiResult>(
      buildOpenAiUrl(this.baseUrl, '/responses'),
      payload,
    );

    const direct = response.output_text?.trim();
    if (direct) {
      return direct;
    }

    const fallback =
      response.output
        ?.flatMap((block) => block.content ?? [])
        .find((item) => item.type === 'output_text' || item.type === 'text')
        ?.text?.trim() ?? '';

    if (fallback) {
      return fallback;
    }

    throw new Error('OpenAI text response missing output text');
  }

  async generateImage(prompt: string): Promise<string> {
    const payload = {
      model: config.imageModel,
      prompt,
      size: '512x512',
    };

    const response = await this.request<ImagesApiResult>(
      buildOpenAiUrl(this.baseUrl, '/images/generations'),
      payload,
    );

    const first = response.data?.[0];
    if (!first) {
      throw new Error('OpenAI image response is empty');
    }

    if (first.url) {
      return first.url;
    }

    if (first.b64_json) {
      return `data:image/png;base64,${first.b64_json}`;
    }

    throw new Error('OpenAI image response missing url and b64_json');
  }

  private async request<T>(url: string, body: unknown): Promise<T> {
    if (!this.apiKey) {
      throw new Error('OPENAI_API_KEY is missing');
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`OpenAI request failed: ${response.status} ${text}`);
    }

    return (await response.json()) as T;
  }
}
