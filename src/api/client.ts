import { getStoredLanguage } from '@/i18n/language';

const BASE_URL = '/api/v1';

export interface ApiRequestConfig {
  /** Appended as a query string; `undefined` and `null` entries are skipped. */
  params?: Record<string, string | number | boolean | undefined | null>;
  headers?: Record<string, string>;
  responseType?: 'json' | 'blob' | 'text';
  signal?: AbortSignal;
}

/**
 * Responses stay wrapped in `{ data }`. Every call site in the SPA destructures
 * that envelope, and unwrapping would mean touching all of them plus every page
 * the routing agent still has to port.
 */
export interface ApiResponse<T> {
  data: T;
  status: number;
}

export interface ApiErrorBody {
  error?: string;
  code?: string;
  [key: string]: unknown;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  /**
   * Mirrors the axios error shape. Components read
   * `err.response.data.error`; keeping the alias avoids rewriting every
   * catch block for a purely cosmetic gain.
   */
  readonly response: { status: number; data: ApiErrorBody };

  constructor(status: number, body: ApiErrorBody) {
    super(body.error || `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
    this.code = body.code;
    this.response = { status, data: body };
  }
}

type Redirector = (href: string) => void;

let redirector: Redirector = (href) => {
  window.location.href = href;
};

/**
 * Lets AuthProvider swap in `router.replace` so a 401 bounce is a client
 * transition rather than a full document load. Falls back to a hard
 * navigation for calls made outside the React tree.
 */
export function setApiRedirector(redirect: Redirector) {
  redirector = redirect;
}

/**
 * Sign-in and registration endpoints answer 401 for bad credentials. Bouncing
 * those to /login would wipe the form the visitor is standing on.
 */
function isCredentialFlow(path: string): boolean {
  return (
    path.includes('/auth/google') ||
    path.includes('/auth/brand/') ||
    path.includes('/auth/influencer/')
  );
}

function redirectToLogin() {
  const path = window.location.pathname;
  const role = path.startsWith('/brand') ? 'brand' : 'influencer';
  const params = new URLSearchParams({ next: path, role });
  redirector(`/login?${params.toString()}`);
}

function buildUrl(path: string, params: ApiRequestConfig['params']): string {
  const url = `${BASE_URL}${path}`;
  if (!params) return url;

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    search.set(key, String(value));
  }
  const qs = search.toString();
  if (!qs) return url;
  return url.includes('?') ? `${url}&${qs}` : `${url}?${qs}`;
}

async function parseBody(response: Response, responseType: ApiRequestConfig['responseType']) {
  if (responseType === 'blob') return response.blob();
  if (responseType === 'text') return response.text();
  if (response.status === 204) return undefined;

  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  config: ApiRequestConfig = {},
): Promise<ApiResponse<T>> {
  const isFormData = body instanceof FormData;
  const headers: Record<string, string> = {
    'Accept-Language': getStoredLanguage(),
    ...config.headers,
  };

  // The browser has to pick the multipart boundary itself; any manual
  // Content-Type here corrupts the upload.
  if (isFormData) {
    delete headers['Content-Type'];
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildUrl(path, config.params), {
    method,
    headers,
    // Auth is a Supabase cookie session, so every call has to carry cookies.
    credentials: 'include',
    signal: config.signal,
    body: isFormData ? body : body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    let errorBody: ApiErrorBody = {};
    try {
      const parsed = await response.json();
      if (parsed && typeof parsed === 'object') errorBody = parsed as ApiErrorBody;
    } catch {
      /* non-JSON error body */
    }

    if (response.status === 401 && !isCredentialFlow(path) && typeof window !== 'undefined') {
      redirectToLogin();
    }
    throw new ApiError(response.status, errorBody);
  }

  return {
    data: (await parseBody(response, config.responseType)) as T,
    status: response.status,
  };
}

const api = {
  get: <T>(path: string, config?: ApiRequestConfig) => request<T>('GET', path, undefined, config),
  post: <T>(path: string, body?: unknown, config?: ApiRequestConfig) =>
    request<T>('POST', path, body, config),
  put: <T>(path: string, body?: unknown, config?: ApiRequestConfig) =>
    request<T>('PUT', path, body, config),
  patch: <T>(path: string, body?: unknown, config?: ApiRequestConfig) =>
    request<T>('PATCH', path, body, config),
  delete: <T>(path: string, config?: ApiRequestConfig) =>
    request<T>('DELETE', path, undefined, config),
};

export default api;
