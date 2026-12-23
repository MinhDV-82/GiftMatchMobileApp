import type {
  CreateSessionPayload,
  MatchingOptionsRes,
  MatchingSession,
  ParsedIntentRes,
  ParseIntentPayload,
  SaveProductPayload,
} from '@/types';
import { apiReq } from './http';

const AI_TIMEOUT_MS = 30000;

export function getMatchingOptions(): Promise<MatchingOptionsRes> {
  return apiReq<MatchingOptionsRes>('/matching/options');
}

export function createSession(
  payload: CreateSessionPayload,
): Promise<MatchingSession> {
  return apiReq<MatchingSession>('/matching/sessions', {
    method: 'POST',
    body: { ...payload, useCoinBoost: false },
    timeoutMs: AI_TIMEOUT_MS,
  });
}

export async function getSessions(params?: {
  userId?: number;
  page?: number;
  limit?: number;
}): Promise<MatchingSession[]> {
  const res = await apiReq<MatchingSession[] | { items?: MatchingSession[] }>(
    '/matching/sessions',
    { params },
  );
  return Array.isArray(res) ? res : res?.items ?? [];
}

export function getSessionDetail(
  id: number | string,
): Promise<MatchingSession> {
  return apiReq<MatchingSession>(`/matching/sessions/${id}`);
}

export function deleteSession(id: number | string) {
  return apiReq<unknown>(`/matching/sessions/${id}`, { method: 'DELETE' });
}

export function parseIntent(
  text: string,
  extra?: ParseIntentPayload,
): Promise<ParsedIntentRes> {
  return apiReq<ParsedIntentRes>('/matching/ai/parse-intent', {
    method: 'POST',
    body: {
      message: text,
      autoCreateRecipient: false,
      ...(extra ?? {}),
    },
    timeoutMs: AI_TIMEOUT_MS,
  });
}

export function saveProduct(payload: SaveProductPayload) {
  return apiReq<unknown>('/matching/saved-products', {
    method: 'POST',
    body: payload,
  });
}
