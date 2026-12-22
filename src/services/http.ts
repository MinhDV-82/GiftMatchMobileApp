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
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT_MS,
  headers: { Accept: 'application/json' },
});

async function refreshToken(): Promise<string | null> {
  const cur = await getTokens();
  if (!cur?.refreshToken) {
    await clearTokens();
    return null;
  }
  try {
    const res = await apiClient.post('/auth/refresh', undefined, {
      headers: { Authorization: `Bearer ${cur.refreshToken}` },
    });
    const data = (res.data?.data ?? res.data) as RefreshRes;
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
}

export async function apiReq<T>(path: string, opts?: ApiReqOpts): Promise<T> {
  const useAuth = opts?.auth !== false;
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
  };
  try {
    const res = await apiClient.request(reqCfg);
    return (res.data?.data !== undefined ? res.data.data : res.data) as T;
  } catch (err) {
    if (useAuth && headers.Authorization && axios.isAxiosError(err) && err.response?.status === 401) {
      const nextTok = await refreshToken();
      if (nextTok) {
        const res = await apiClient.request({
          ...reqCfg,
          headers: { Authorization: `Bearer ${nextTok}` },
        });
        return (res.data?.data !== undefined ? res.data.data : res.data) as T;
      }
    }
    if (axios.isAxiosError(err)) {
      throw parseApiErr(err.response?.data ?? err.message, err.response?.status ?? 0);
    }
    throw parseApiErr(err, 0);
  }
}
