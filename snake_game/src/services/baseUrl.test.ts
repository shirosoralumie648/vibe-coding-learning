import { buildApiUrl, resolveApiBaseUrl } from './baseUrl';

describe('api base url helpers', () => {
  it('resolves empty base to relative mode', () => {
    expect(resolveApiBaseUrl(undefined)).toBe('');
    expect(resolveApiBaseUrl('')).toBe('');
    expect(resolveApiBaseUrl('   ')).toBe('');
  });

  it('normalizes non-empty base url', () => {
    expect(resolveApiBaseUrl('http://localhost:8787/')).toBe(
      'http://localhost:8787',
    );
    expect(resolveApiBaseUrl('https://gateway.example.com/api///')).toBe(
      'https://gateway.example.com/api',
    );
  });

  it('builds request url with or without base', () => {
    expect(buildApiUrl('/api/runs', '')).toBe('/api/runs');
    expect(buildApiUrl('/api/runs', 'http://localhost:8787')).toBe(
      'http://localhost:8787/api/runs',
    );
  });
});
