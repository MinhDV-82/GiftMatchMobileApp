import type { MatchingSession } from '@/types';
import { apiReq } from './http';

export function createSession(
  payload: Record<string, unknown>,
): Promise<MatchingSession> {
  return apiReq<MatchingSession>('/matching/sessions', {
    method: 'POST',
    body: payload,
  });
}

export function getSessions(): Promise<MatchingSession[]> {
  return apiReq<MatchingSession[]>('/matching/sessions');
}

export function getSessionDetail(
  id: number | string,
): Promise<MatchingSession> {
  return apiReq<MatchingSession>(`/matching/sessions/${id}`);
}

export function deleteSession(id: number | string): Promise<void> {
  return apiReq<void>(`/matching/sessions/${id}`, {
    method: 'DELETE',
  });
}

export function parseIntent(
  text: string,
  extra?: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  return apiReq<Record<string, unknown>>('/matching/ai/parse-intent', {
    method: 'POST',
    body: {
      message: text,
      ...(extra ?? {}),
    },
  });
}

export function saveProduct(
  payload: Record<string, unknown>,
): Promise<unknown> {
  return apiReq<unknown>('/matching/saved-products', {
    method: 'POST',
    body: payload,
  });
}
