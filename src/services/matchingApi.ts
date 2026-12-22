import type { MatchingRec, MatchingSession } from '@/types';
import { apiReq } from './http';

export function createSession(payload: Record<string, unknown>) {
  return apiReq<MatchingSession>('/matching/sessions', {
    method: 'POST',
    body: payload,
  });
}

export async function getSessions(params?: {
  userId?: number;
  page?: number;
  limit?: number;
}) {
  const res = await apiReq<{ items?: MatchingSession[] }>('/matching/sessions', {
    params,
  });
  return res?.items ?? [];
}

export function getSessionDetail(id: number | string) {
  return apiReq<MatchingSession>(`/matching/sessions/${id}`);
}

export function getSessionRecommendations(id: number | string) {
  return apiReq<MatchingRec[]>(`/matching/sessions/${id}/recommendations`);
}

export function deleteSession(id: number | string) {
  return apiReq<unknown>(`/matching/sessions/${id}`, { method: 'DELETE' });
}

export function parseIntent(text: string, extra?: Record<string, unknown>) {
  return apiReq<Record<string, unknown>>('/matching/ai/parse-intent', {
    method: 'POST',
    body: { message: text, ...(extra ?? {}) },
  });
}

export function saveProduct(payload: Record<string, unknown>) {
  return apiReq<unknown>('/matching/saved-products', {
    method: 'POST',
    body: payload,
  });
}
