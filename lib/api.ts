import { globalLoader } from '@/lib/loader';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '') || 'http://localhost:8000/api';

export type TokenScope = 'user' | 'admin';

const TOKEN_KEYS: Record<TokenScope, string> = {
  user: 'auth_user_token',
  admin: 'auth_admin_token',
};

export function getAuthToken(scope: TokenScope = 'user'): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEYS[scope]);
}

export function setAuthToken(token: string, scope: TokenScope = 'user'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEYS[scope], token);
}

export function clearAuthToken(scope: TokenScope = 'user'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEYS[scope]);
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  scope?: TokenScope;
  withAuth?: boolean;
  silent?: boolean;
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, scope = 'user', withAuth = false, silent = false, headers = {}, ...rest } = options;
  const path = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${path}`;

  const requestHeaders = new Headers(headers);
  requestHeaders.set('Accept', 'application/json');

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (withAuth) {
    const token = getAuthToken(scope);
    if (token) {
      requestHeaders.set('Authorization', `Bearer ${token}`);
    }
  }

  const trackInBrowser = !silent && typeof window !== 'undefined';
  if (trackInBrowser) {
    globalLoader.beginApi();
  }

  try {
    const response = await fetch(url, {
      ...rest,
      headers: requestHeaders,
      body:
        body === undefined
          ? undefined
          : isFormData
            ? (body as FormData)
            : JSON.stringify(body),
    });

    const contentType = response.headers.get('content-type') || '';
    const data = contentType.includes('application/json')
      ? await response.json().catch(() => null)
      : await response.text().catch(() => null);

    if (!response.ok) {
      if (response.status === 401 && withAuth) {
        clearAuthToken(scope);
      }
      const message =
        (data && typeof data === 'object' && 'message' in data && String((data as { message: string }).message)) ||
        `Request failed with status ${response.status}`;
      throw new ApiError(message, response.status, data);
    }

    return data as T;
  } finally {
    if (trackInBrowser) {
      globalLoader.endApi();
    }
  }
}
