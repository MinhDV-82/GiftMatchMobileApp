import axios, { type Method } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@/config';
import type { RefreshRes } from '@/types';
import { parseApiErr } from '@/utils';
import { clearTokens, getTokens, saveTokens } from './storage';

export interface ApiReqOpts {
  method?: string;
  body?: unknown;
  auth?: boolean;
  optionalAuth?: boolean;
  headers?: Record<string, string>;
  params?: QueryParams;
}

export interface ApiMetaRes<T> {
  data: T;
  meta?: Record<string, unknown>;
}

export type QueryParams = Record<
  string,
  string | number | boolean | undefined | null
>;

export const apiClient = axios.create({
  baseURL: API_BASE_URL.replace(/\/+$/, ''),
  timeout: API_TIMEOUT_MS,
  headers: {
    Accept: 'application/json',
  },
});

let refreshJob: Promise<string | null> | null = null;

export function buildQuery(params?: QueryParams): string {
  if (!params) {
    return '';
  }
  const parts: string[] = [];
  for (const key of Object.keys(params)) {
    const val = params[key];
    if (val !== undefined && val !== null && val !== '') {
      parts.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`,
      );
    }
  }
  return parts.length > 0 ? `?${parts.join('&')}` : '';
}

async function getNewToken(): Promise<string | null> {
  if (refreshJob) {
    return refreshJob;
  }
  refreshJob = (async () => {
    const cur = await getTokens();
    if (!cur?.refreshToken) {
      await clearTokens();
      return null;
    }
    try {
      const res = await apiClient.post('/auth/refresh', undefined, {
        headers: { Authorization: `Bearer ${cur.refreshToken}` },
      });
      const raw = res.data as { data?: RefreshRes } | RefreshRes;
      const data =
        raw && typeof raw === 'object' && 'data' in raw && raw.data
          ? raw.data
          : (raw as RefreshRes);
      if (!data?.token) {
        await clearTokens();
        return null;
      }
      await saveTokens(data.token, data.refreshToken || cur.refreshToken);
      return data.token;
    } catch {
      await clearTokens();
      return null;
    }
  })().finally(() => {
    refreshJob = null;
  });
  return refreshJob;
}

function throwErr(err: unknown): never {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? 0;
    const body = err.response?.data;
    if (body && typeof body === 'object') {
      throw parseApiErr(body, status);
    }
    const msg =
      typeof body === 'string' && body.trim() ? body.trim() : err.message;
    throw parseApiErr({ code: err.code, message: msg }, status);
  }
  throw parseApiErr(err, 0);
}

async function requestRaw(path: string, opts?: ApiReqOpts): Promise<unknown> {
  const url = path.startsWith('/') ? path : `/${path}`;
  const method = (opts?.method ?? 'GET') as Method;
  const useAuth = opts?.auth !== false;
  const baseHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(opts?.headers ?? {}),
  };
  const headers: Record<string, string> = { ...baseHeaders };

  let hadAuth = Boolean(headers.Authorization || headers.authorization);
  if (useAuth && !hadAuth) {
    const tok = await getTokens();
    if (tok?.token) {
      headers.Authorization = `Bearer ${tok.token}`;
      hadAuth = true;
    }
  }

  const send = (h: Record<string, string>) =>
    apiClient.request({
      url,
      method,
      headers: h,
      data: opts?.body,
      params: opts?.params,
    });

  try {
    const res = await send(headers);
    return res.status === 204 || res.data === '' ? undefined : res.data;
  } catch (err) {
    if (!axios.isAxiosError(err) || err.response?.status !== 401) {
      throwErr(err);
    }
    if (!useAuth || !hadAuth) {
      throwErr(err);
    }
    const newTok = await getNewToken();
    if (newTok) {
      try {
        const res = await send({
          ...baseHeaders,
          Authorization: `Bearer ${newTok}`,
        });
        return res.status === 204 || res.data === '' ? undefined : res.data;
      } catch (err2) {
        if (!axios.isAxiosError(err2) || err2.response?.status !== 401) {
          throwErr(err2);
        }
        if (!opts?.optionalAuth) {
          throwErr(err2);
        }
      }
    }
    if (opts?.optionalAuth) {
      try {
        const guestHeaders = { ...baseHeaders };
        delete guestHeaders.Authorization;
        delete guestHeaders.authorization;
        const res = await send(guestHeaders);
        return res.status === 204 || res.data === '' ? undefined : res.data;
      } catch (err3) {
        throwErr(err3);
      }
    }
    throwErr(err);
  }
}

export async function apiReq<T>(path: string, opts?: ApiReqOpts): Promise<T> {
  const raw = await requestRaw(path, opts);
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    'data' in raw
  ) {
    const data = (raw as { data?: T }).data;
    if (data !== undefined) {
      return data;
    }
  }
  return raw as T;
}

export async function apiReqWithMeta<T>(
  path: string,
  opts?: ApiReqOpts,
): Promise<ApiMetaRes<T>> {
  const raw = await requestRaw(path, opts);
  if (
    raw &&
    typeof raw === 'object' &&
    !Array.isArray(raw) &&
    'data' in raw
  ) {
    const obj = raw as { data?: T; meta?: Record<string, unknown> };
    return {
      data: (obj.data !== undefined ? obj.data : raw) as T,
      ...(obj.meta && typeof obj.meta === 'object' ? { meta: obj.meta } : {}),
    };
  }
  return { data: raw as T };
}
