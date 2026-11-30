export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw || typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('<')) return fallback;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

export function safeParseSsePayload<T = Record<string, unknown>>(rawData: string): T | null {
  const trimmed = rawData.trim();
  if (!trimmed || trimmed === '[DONE]' || trimmed.startsWith('<')) {
    return null;
  }
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

export async function parseApiResponse<T = Record<string, unknown>>(res: Response): Promise<T> {
  const rawText = await res.text();
  const trimmed = rawText.trim();
  const contentType = res.headers.get('content-type') || '';

  const looksLikeHtml =
    trimmed.startsWith('<!doctype') ||
    trimmed.startsWith('<!DOCTYPE') ||
    trimmed.startsWith('<html') ||
    trimmed.startsWith('<') ||
    contentType.includes('text/html');

  if (looksLikeHtml) {
    throw new Error(
      `API returned HTML instead of JSON (HTTP ${res.status}). Please verify the backend server is running and refresh.`
    );
  }

  if (!trimmed) {
    if (!res.ok) {
      throw new Error(`Request failed with status ${res.status}.`);
    }
    return {} as T;
  }

  try {
    return JSON.parse(trimmed) as T;
  } catch {
    throw new Error(
      `Received invalid JSON response from server (HTTP ${res.status}). Please try again.`
    );
  }
}

export async function safeFetchJson<T = Record<string, unknown>>(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<{ ok: boolean; status: number; data: T }> {
  const headers = new Headers(init?.headers || {});
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  const res = await fetch(input, { ...init, headers });
  const data = await parseApiResponse<T>(res);
  return { ok: res.ok, status: res.status, data };
}
