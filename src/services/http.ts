import axios, { type Method } from 'axios';
import { API_BASE_URL, API_TIMEOUT_MS } from '@/config';
import type { RefreshRes } from '@/types';
import { parseApiErr } from '@/utils';
import { clearTokens, getTokens, saveTokens } from './storage';

export interface ApiReqOpts {
  method?: string;
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined | null>;
  auth?: boolean;
  optionalAuth?: boolean;
  skipRefresh?: boolean;
  timeoutMs?: number;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

let refreshPromise: Promise<string | null> | null = null;
let authEpoch = 0;
let onUnauthorized: (() => void) | null = null;

export function bumpAuthEpoch(): void {
  authEpoch += 1;
}

export function setUnauthorizedHandler(cb: (() => void) | null): void {
  onUnauthorized = cb;
}

function normalizeAxiosError(err: unknown) {
  if (axios.isAxiosError(err)) {
    return parseApiErr(
      err.response?.data ?? err.message,
      err.response?.status ?? 0,
    );
  }
  return parseApiErr(err, 0);
}

async function refreshToken(): Promise<string | null> {
  const startEpoch = authEpoch;
  const cur = await getTokens();
  if (authEpoch !== startEpoch) {
    return null;
  }
  if (!cur?.refreshToken) {
    await clearTokens();
    return null;
  }
  try {
    const res = await apiClient.post('/auth/refresh', undefined, {
      headers: { Authorization: `Bearer ${cur.refreshToken}` },
    });
    if (authEpoch !== startEpoch) {
      return null;
    }
    const data = (res.data?.data ?? res.data) as RefreshRes;
    if (!data?.token) {
      await clearTokens();
      return null;
    }
    await saveTokens(data.token, data.refreshToken || cur.refreshToken);
    return data.token;
  } catch {
    if (authEpoch === startEpoch) {
      await clearTokens();
    }
    return null;
  }
}

function refreshTokenOnce(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = refreshToken().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

export async function apiReq<T>(path: string, opts?: ApiReqOpts): Promise<T> {
  if (!API_BASE_URL) {
    throw {
      status: 0,
      errorCode: 'CONFIG_ERROR',
      message: 'Thiếu cấu hình máy chủ API. Vui lòng kiểm tra file môi trường.',
    };
  }
  const reqEpoch = authEpoch;
  const isOptional = Boolean(opts?.optionalAuth);
  const useAuth = isOptional || opts?.auth !== false;
  const headers: Record<string, string> = {};
  if (useAuth) {
    const tok = await getTokens();
    if (tok?.token) {
      headers.Authorization = `Bearer ${tok.token}`;
    }
  }
  const reqCfg = {
    url: path,
    method: (opts?.method ?? 'GET') as Method,
    data: opts?.body,
    params: opts?.params,
    headers,
    ...(opts?.timeoutMs ? { timeout: opts.timeoutMs } : {}),
  };
  try {
    const res = await apiClient.request(reqCfg);
    return (res.data?.data !== undefined ? res.data.data : res.data) as T;
  } catch (err) {
    if (
      useAuth &&
      !opts?.skipRefresh &&
      headers.Authorization &&
      axios.isAxiosError(err) &&
      err.response?.status === 401
    ) {
      if (authEpoch !== reqEpoch) {
        throw normalizeAxiosError(err);
      }
      const nextTok = await refreshTokenOnce();
      if (nextTok && authEpoch === reqEpoch) {
        try {
          const res = await apiClient.request({
            ...reqCfg,
            headers: { Authorization: `Bearer ${nextTok}` },
          });
          return (res.data?.data !== undefined ? res.data.data : res.data) as T;
        } catch (retryErr) {
          if (
            !isOptional &&
            authEpoch === reqEpoch &&
            axios.isAxiosError(retryErr) &&
            retryErr.response?.status === 401
          ) {
            onUnauthorized?.();
          }
          throw normalizeAxiosError(retryErr);
        }
      }
      if (isOptional) {
        try {
          const res = await apiClient.request({
            ...reqCfg,
            headers: {},
          });
          return (res.data?.data !== undefined ? res.data.data : res.data) as T;
        } catch (anonErr) {
          throw normalizeAxiosError(anonErr);
        }
      }
      if (authEpoch === reqEpoch) {
        onUnauthorized?.();
      }
    }
    throw normalizeAxiosError(err);
  }
}
