/** Default request timeout in ms */
const DEFAULT_TIMEOUT = 5000;

/** Fetch with timeout using AbortController */
export async function fetchWithTimeout(
  url: string,
  init?: RequestInit & { timeout?: number },
): Promise<Response> {
  const timeout = init?.timeout ?? DEFAULT_TIMEOUT;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/** Fetch JSON with timeout, throwing on non-OK responses */
export async function fetchJSON<T>(
  url: string,
  init?: RequestInit & { timeout?: number },
): Promise<T> {
  const response = await fetchWithTimeout(url, init);
  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`HTTP ${response.status}: ${text || response.statusText}`);
  }
  return response.json() as Promise<T>;
}
