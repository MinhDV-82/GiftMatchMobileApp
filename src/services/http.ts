import { API_BASE_URL } from '@/config';
import type { RefreshRes } from '@/types';
import { parseApiErr } from '@/utils';
import { clearTokens, getTokens, saveTokens } from './storage';

export interface ApiReqOpts {
  method?: string;
  body?: unknown;
  auth?: boolean;
  optionalAuth?: boolean;
  headers?: Record<string, string>;
}

export interface ApiMetaRes<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

let pendingRefresh: Promise<string | null> | null = null;

export function buildQuery(params?: QueryParams): string {
  if (!params) {
    return '';
  }
  const parts: string[] = [];
  Object.keys(params).forEach(key => {
    const val = params[key];
    if (val !== undefined && val !== null && val !== '') {
      parts.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`,
      );
    }
  });
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

function buildUrl(path: string): string {
  const base = API_BASE_URL.replace(/\/+$/, '');
  const rel = path.startsWith('/') ? path : `/${path}`;
  return `${base}${rel}`;
}

function unwrapEnvelope<T>(raw: unknown): T {
  if (
    raw !== null &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    'data' in raw
  ) {
    const wrapped = raw as { data?: T };
    if (wrapped.data !== undefined) {
      return wrapped.data;
    }
  }
  return raw as T;
}

function unwrapEnvelopeWithMeta<T>(raw: unknown): ApiMetaRes<T> {
  if (
    raw !== null &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    'data' in raw
  ) {
    const wrapped = raw as { data?: T; meta?: Record<string, unknown> };
    return {
      data: (wrapped.data !== undefined ? wrapped.data : raw) as T,
      ...(wrapped.meta && typeof wrapped.meta === 'object'
        ? { meta: wrapped.meta }
        : {}),
    };
  }
  return { data: raw as T };
}

function hasAuthHeader(headers: Record<string, string>): boolean {
  return Boolean(headers.Authorization || headers.authorization);
}

function stripAuthHeader(
  headers: Record<string, string>,
): Record<string, string> {
  const next: Record<string, string> = {};
  for (const [k, v] of Object.entries(headers)) {
    if (k.toLowerCase() !== 'authorization') {
      next[k] = v;
    }
  }
  return next;
}

async function parseResponseBody(res: Response): Promise<unknown> {
  if (res.status === 204) {
    return undefined;
  }
  const txt = await res.text();
  if (!txt) {
    return undefined;
  }
  try {
    return JSON.parse(txt);
  } catch {
    return txt;
  }
}

async function runTokenRefresh(): Promise<string | null> {
  const cur = await getTokens();
  if (!cur || !cur.refreshToken) {
    await clearTokens();
    return null;
  }
  try {
    const res = await fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${cur.refreshToken}`,
      },
    });
    const raw = await parseResponseBody(res);
    if (!res.ok) {
      await clearTokens();
      return null;
    }
    const data = unwrapEnvelope<RefreshRes>(raw);
    if (!data || typeof data.token !== 'string' || !data.token) {
      await clearTokens();
      return null;
    }
    await saveTokens(data.token, data.refreshToken || cur.refreshToken);
    return data.token;
  } catch {
    await clearTokens();
    return null;
  }
}

async function refreshAccessToken(): Promise<string | null> {
  if (!pendingRefresh) {
    pendingRefresh = runTokenRefresh().finally(() => {
      pendingRefresh = null;
    });
  }
  return pendingRefresh;
}

async function sendFetch(
  url: string,
  method: string,
  headers: Record<string, string>,
  body: unknown,
): Promise<Response> {
  try {
    return await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (err) {
    throw parseApiErr(err, 0);
  }
}

async function executeReq(path: string, opts?: ApiReqOpts): Promise<unknown> {
  const method = opts?.method ?? 'GET';
  const useAuth = opts?.auth !== false;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(opts?.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(opts?.headers ?? {}),
  };

  if (useAuth && !hasAuthHeader(headers)) {
    const tok = await getTokens();
    if (tok?.token) {
      headers.Authorization = `Bearer ${tok.token}`;
    }
  }

  const hadAuth = hasAuthHeader(headers);
  const url = buildUrl(path);
  let res = await sendFetch(url, method, headers, opts?.body);

  if (res.status === 401 && useAuth && hadAuth) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      const retryHeaders: Record<string, string> = {
        ...stripAuthHeader(headers),
        Authorization: `Bearer ${nextToken}`,
      };
      res = await sendFetch(url, method, retryHeaders, opts?.body);
    }
    if (res.status === 401 && opts?.optionalAuth) {
      res = await sendFetch(url, method, stripAuthHeader(headers), opts?.body);
    }
  }

  const raw = await parseResponseBody(res);
  if (!res.ok) {
    throw parseApiErr(raw, res.status);
  }
  return raw;
}

export async function apiReq<T>(
  path: string,
  opts?: ApiReqOpts,
): Promise<T> {
  const raw = await executeReq(path, opts);
  return unwrapEnvelope<T>(raw);
}

export async function apiReqWithMeta<T>(
  path: string,
  opts?: ApiReqOpts,
): Promise<ApiMetaRes<T>> {
  const raw = await executeReq(path, opts);
  return unwrapEnvelopeWithMeta<T>(raw);
}
