import type { MatchingRec, MatchingSession } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

interface RawMatchingRec extends Partial<Omit<MatchingRec, 'scoreBreakdown'>> {
  scoreBreakdown?:
    | Record<string, number>
    | Array<{ label: string; score: number }>;
}

interface RawMatchingSession extends Partial<Omit<MatchingSession, 'recommendations'>> {
  recommendations?: RawMatchingRec[];
}

interface RawSessionListRes {
  items?: RawMatchingSession[];
  total?: number;
  page?: number;
  limit?: number;
}

function normBreakdown(
  raw: RawMatchingRec['scoreBreakdown'],
): Array<{ label: string; score: number }> | undefined {
  if (Array.isArray(raw)) {
    return raw;
  }
  if (raw && typeof raw === 'object') {
    return Object.entries(raw).map(([label, score]) => ({
      label,
      score: Number(score ?? 0),
    }));
  }
  return undefined;
}

function normRec(raw: RawMatchingRec): MatchingRec {
  const score = Number(raw.totalScore ?? raw.matchScore ?? 0);
  const reasons = Array.isArray(raw.matchReasons) ? raw.matchReasons : [];
  const breakdown = normBreakdown(raw.scoreBreakdown);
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

function normSession(raw: RawMatchingSession): MatchingSession {
  const recs = Array.isArray(raw.recommendations)
    ? raw.recommendations.map(normRec)
    : [];
  return {
    id: raw.id ?? '',
    status: String(raw.status ?? 'PENDING'),
    recipientId: raw.recipientId ?? null,
    occasion: raw.occasion ?? raw.occasionSlug ?? null,
    occasionSlug: raw.occasionSlug ?? raw.occasion ?? null,
    budgetMin: raw.budgetMin ?? null,
    budgetMax: raw.budgetMax ?? null,
    prompt: raw.prompt ?? null,
    recommendations: recs,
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
  const res = await apiReq<RawMatchingSession>('/matching/sessions', {
    method: 'POST',
    body: payload,
  });
  return normSession(res);
}

export async function getSessions(
  params?: MatchingSessionsQuery,
): Promise<MatchingSession[]> {
  const res = await apiReq<RawMatchingSession[] | RawSessionListRes>(
    `/matching/sessions${buildQuery(params)}`,
  );
  if (Array.isArray(res)) {
    return res.map(normSession);
  }
  return Array.isArray(res?.items) ? res.items.map(normSession) : [];
}

export async function getSessionDetail(
  id: number | string,
): Promise<MatchingSession> {
  const res = await apiReq<RawMatchingSession>(`/matching/sessions/${id}`);
  return normSession(res);
}

export async function getSessionRecommendations(
  id: number | string,
  params?: QueryParams,
): Promise<MatchingRec[]> {
  const res = await apiReq<RawMatchingRec[]>(
    `/matching/sessions/${id}/recommendations${buildQuery(params)}`,
  );
  return Array.isArray(res) ? res.map(normRec) : [];
}

export function deleteSession(id: number | string): Promise<unknown> {
  return apiReq<unknown>(`/matching/sessions/${id}`, {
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
