import type { MatchingRec, MatchingSession } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

type RawRec = Partial<Omit<MatchingRec, 'scoreBreakdown'>> & {
  scoreBreakdown?:
    | Record<string, number>
    | Array<{ label: string; score: number }>;
};

type RawSession = Partial<Omit<MatchingSession, 'recommendations'>> & {
  recommendations?: RawRec[];
};

function mapRec(raw: RawRec): MatchingRec {
  const score = Number(raw.totalScore ?? raw.matchScore ?? 0);
  const reasons = Array.isArray(raw.matchReasons) ? raw.matchReasons : [];
  let breakdown: Array<{ label: string; score: number }> | undefined;
  if (Array.isArray(raw.scoreBreakdown)) {
    breakdown = raw.scoreBreakdown;
  } else if (raw.scoreBreakdown && typeof raw.scoreBreakdown === 'object') {
    breakdown = Object.entries(raw.scoreBreakdown).map(([label, val]) => ({
      label,
      score: Number(val ?? 0),
    }));
  }
  return {
    productId: Number(raw.productId ?? 0),
    productName: String(raw.productName ?? ''),
    price: Number(raw.price ?? 0),
    thumbnailUrl: raw.thumbnailUrl ?? null,
    affiliateUrl: raw.affiliateUrl ?? null,
    merchantSource: raw.merchantSource ?? null,
    totalScore: score,
    matchScore: raw.matchScore ?? score,
    reasonSummary:
      raw.reasonSummary ?? raw.meaningStatement ?? reasons[0] ?? null,
    matchReasons: reasons,
    meaningStatement: raw.meaningStatement ?? null,
    tierMatched: raw.tierMatched ?? null,
    rankOrder: raw.rankOrder,
    ...(breakdown ? { scoreBreakdown: breakdown } : {}),
  };
}

function mapSession(raw: RawSession): MatchingSession {
  return {
    id: raw.id ?? '',
    status: String(raw.status ?? 'PENDING'),
    recipientId: raw.recipientId ?? null,
    occasion: raw.occasion ?? raw.occasionSlug ?? null,
    occasionSlug: raw.occasionSlug ?? raw.occasion ?? null,
    budgetMin: raw.budgetMin ?? null,
    budgetMax: raw.budgetMax ?? null,
    prompt: raw.prompt ?? null,
    recommendations: Array.isArray(raw.recommendations)
      ? raw.recommendations.map(mapRec)
      : [],
    createdAt: String(raw.createdAt ?? ''),
  };
}

export interface MatchingSessionsQuery extends QueryParams {
  userId?: number;
  status?: 'PENDING' | 'COMPLETED' | 'FAILED_COMPENSATED';
  page?: number;
  limit?: number;
}

export async function createSession(
  payload: Record<string, unknown>,
): Promise<MatchingSession> {
  const res = await apiReq<RawSession>('/matching/sessions', {
    method: 'POST',
    body: payload,
  });
  return mapSession(res);
}

export async function getSessions(
  params?: MatchingSessionsQuery,
): Promise<MatchingSession[]> {
  const res = await apiReq<RawSession[] | { items?: RawSession[] }>(
    `/matching/sessions${buildQuery(params)}`,
  );
  const list = Array.isArray(res) ? res : res?.items ?? [];
  return list.map(mapSession);
}

export async function getSessionDetail(
  id: number | string,
): Promise<MatchingSession> {
  const res = await apiReq<RawSession>(`/matching/sessions/${id}`);
  return mapSession(res);
}

export async function getSessionRecommendations(
  id: number | string,
  params?: QueryParams,
): Promise<MatchingRec[]> {
  const res = await apiReq<RawRec[]>(
    `/matching/sessions/${id}/recommendations${buildQuery(params)}`,
  );
  return Array.isArray(res) ? res.map(mapRec) : [];
}

export function deleteSession(id: number | string): Promise<unknown> {
  return apiReq<unknown>(`/matching/sessions/${id}`, { method: 'DELETE' });
}

export function parseIntent(
  text: string,
  extra?: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  return apiReq<Record<string, unknown>>('/matching/ai/parse-intent', {
    method: 'POST',
    body: { message: text, ...(extra ?? {}) },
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
