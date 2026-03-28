export function resolveApiBaseUrl(rawBase: string | undefined): string {
  const trimmed = rawBase?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  return trimmed.replace(/\/+$/, '');
}

export function buildApiUrl(path: string, baseUrl: string): string {
  if (!baseUrl) {
    return path;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${baseUrl}${normalizedPath}`;
}
