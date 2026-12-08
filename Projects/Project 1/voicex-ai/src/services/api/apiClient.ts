export interface ApiConfig {
  baseUrl: string;
  wsBaseUrl: string;
  isBackendConfigured: boolean;
}

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
  mode: 'live_api' | 'mock_sandbox';
}

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';
const rawWsBaseUrl = (import.meta.env.VITE_WS_BASE_URL as string | undefined) ?? '';

export const apiConfig: ApiConfig = {
  baseUrl: rawBaseUrl.trim() || 'http://localhost:8000/api/v1',
  wsBaseUrl: rawWsBaseUrl.trim() || 'ws://localhost:8000/ws',
  isBackendConfigured: true,
};

export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 4500);

    const response = await fetch(`${apiConfig.baseUrl}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers ?? {}),
      },
      signal: controller.signal,
      ...options,
    });

    window.clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        ok: false,
        error: `HTTP ${response.status}: ${response.statusText}`,
        mode: 'live_api',
      };
    }

    const data = (await response.json()) as T;
    return { ok: true, data, mode: 'live_api' };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Backend not reachable',
      mode: 'mock_sandbox',
    };
  }
}
