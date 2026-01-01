type FetchOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  params?: Record<string, string | number | boolean | undefined | null>;
};

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

function buildUrl(path: string, params?: FetchOptions['params']) {
  // In development, use relative URLs to leverage Vite proxy
  // In production, use the full BASE_URL
  const baseUrl = import.meta.env.DEV ? '' : BASE_URL;
  const url = baseUrl
    ? new URL(path, baseUrl)
    : new URL(path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function request<T>(
  path: string,
  options: FetchOptions = {},
): Promise<T> {
  const { method = 'GET', headers = {}, body, params } = options;

  const stored = localStorage.getItem(
    `${import.meta.env.VITE_APP_NAME}-auth-v${
      import.meta.env.VITE_APP_VERSION || '1.0'
    }`,
  );
  let token: string | undefined;
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      token = parsed?.access_token;
    } catch {}
  }

  const url = buildUrl(path, params);
  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await res.json()
    : ((await res.text()) as unknown as T);

  if (!res.ok) {
    throw new Error((data as any)?.message || 'Request failed');
  }
  return data as T;
}

export const http = {
  get: <T>(path: string, params?: FetchOptions['params']) =>
    request<T>(path, { method: 'GET', params }),
  post: <T>(path: string, body?: any) =>
    request<T>(path, { method: 'POST', body }),
  put: <T>(path: string, body?: any) =>
    request<T>(path, { method: 'PUT', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
