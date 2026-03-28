// @vitest-environment node
import { buildOpenAiUrl, normalizeBaseUrl } from './openaiClient';

describe('openai base url helpers', () => {
  it('normalizes trailing slashes', () => {
    expect(normalizeBaseUrl('https://api.openai.com/v1/')).toBe(
      'https://api.openai.com/v1',
    );
    expect(normalizeBaseUrl('https://proxy.example.com/openai////')).toBe(
      'https://proxy.example.com/openai',
    );
  });

  it('builds endpoint url from configurable base', () => {
    expect(
      buildOpenAiUrl('https://api.openai.com/v1/', '/responses'),
    ).toBe('https://api.openai.com/v1/responses');
    expect(
      buildOpenAiUrl('https://proxy.example.com/custom', 'images/generations'),
    ).toBe('https://proxy.example.com/custom/images/generations');
  });
});
