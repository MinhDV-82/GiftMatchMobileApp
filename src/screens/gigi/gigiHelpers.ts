import type { CreateSessionPayload, ParsedIntentCriteria } from '@/types';
import { calcDaysLeft, fmtDateVi } from '@/utils';

export const DEFAULT_BUDGET_MIN = 50000;
export const DEFAULT_BUDGET_MAX = 800000;
export const DEFAULT_PLACEHOLDER = 'Nhắn GiGi (người nhận, dịp, ngân sách...)';

export interface GigiCriteriaState {
  recipientId: number | null;
  recipientName: string;
  recipientBirth: string;
  relationship: string | null;
  relationshipLabel: string;
  occasionSlug: string | null;
  occasionText: string;
  budgetMin: number | null;
  budgetMax: number | null;
  meaningSlugs: string[];
  interestSlugs: string[];
  avoidSlugs: string[];
  avoidNotes: string;
  notes: string;
  gender?: string;
  tone?: string;
  closeness?: string;
  giftStyle?: string;
  relationshipStage?: string;
  conversationSummary?: string;
}

export const EMPTY_CRITERIA: GigiCriteriaState = {
  recipientId: null,
  recipientName: '',
  recipientBirth: '',
  relationship: null,
  relationshipLabel: '',
  occasionSlug: null,
  occasionText: '',
  budgetMin: null,
  budgetMax: null,
  meaningSlugs: [],
  interestSlugs: [],
  avoidSlugs: [],
  avoidNotes: '',
  notes: '',
};

export interface SessionPayloadInput {
  userId: number;
  recipientId?: number | null;
  recipientName?: string | null;
  relationship?: string | null;
  occasionSlug?: string | null;
  meaningSlugs?: string[] | null;
  interestSlugs?: string[] | null;
  avoidSlugs?: string[] | null;
  avoidNotes?: string | null;
  notes?: string | null;
  gender?: string | null;
  tone?: string | null;
  closeness?: string | null;
  giftStyle?: string | null;
  relationshipStage?: string | null;
  conversationSummary?: string | null;
  budgetMin: number;
  budgetMax: number;
}

export function normalizeGender(
  val?: string | null,
): 'male' | 'female' | undefined {
  const low = (val ?? '').trim().toLowerCase();
  if (low === 'male') {
    return 'male';
  }
  if (low === 'female') {
    return 'female';
  }
  return undefined;
}

export function genderLabel(val?: string | null): string {
  const gender = normalizeGender(val);
  if (gender === 'male') {
    return 'Nam';
  }
  if (gender === 'female') {
    return 'Nữ';
  }
  return '';
}

function shortVnd(val: number): string {
  if (val >= 1000000) {
    const tr = val / 1000000;
    return `${Number.isInteger(tr) ? tr : tr.toFixed(1)}tr`;
  }
  if (val >= 1000) {
    return `${Math.round(val / 1000)}k`;
  }
  return `${val}đ`;
}

export function fmtBudget(min?: number | null, max?: number | null): string {
  const hasMin = typeof min === 'number' && Number.isFinite(min) && min > 0;
  const hasMax = typeof max === 'number' && Number.isFinite(max) && max > 0;
  if (!hasMax) {
    return hasMin ? `Từ ${shortVnd(min)}` : '';
  }
  if (!hasMin) {
    return `Dưới ${shortVnd(max)}`;
  }
  return `${shortVnd(min)}–${shortVnd(max)}`;
}

export function fmtSessionDate(raw?: string | null): string {
  const diff = calcDaysLeft(raw);
  if (diff === 0) {
    return 'Hôm nay';
  }
  if (diff === -1) {
    return 'Hôm qua';
  }
  return fmtDateVi(raw);
}

export function isFailedStatus(status?: string | null): boolean {
  const up = (status ?? '').trim().toUpperCase();
  return (
    up === 'FAILED' ||
    up === 'FAILED_COMPENSATED' ||
    up === 'PENDING_COMPENSATION'
  );
}

function cleanStr(val?: string | null): string | undefined {
  const trimmed = val?.trim();
  return trimmed ? trimmed : undefined;
}

function cleanList(val?: string[] | null): string[] | undefined {
  return val && val.length > 0 ? val : undefined;
}

export function buildSessionPayload(
  input: SessionPayloadInput,
): CreateSessionPayload {
  const gender = cleanStr(input.gender)?.toUpperCase();
  const relationshipStage = cleanStr(input.relationshipStage)?.toUpperCase();
  return {
    userId: input.userId,
    relationship: cleanStr(input.relationship) ?? 'FRIEND',
    budgetMin: Math.round(input.budgetMin),
    budgetMax: Math.round(input.budgetMax),
    recipientId:
      typeof input.recipientId === 'number' && input.recipientId > 0
        ? input.recipientId
        : undefined,
    recipientName: cleanStr(input.recipientName),
    occasionSlug: cleanStr(input.occasionSlug),
    meaningSlugs: cleanList(input.meaningSlugs),
    interestSlugs: cleanList(input.interestSlugs),
    avoidSlugs: cleanList(input.avoidSlugs),
    avoidNotes: cleanStr(input.avoidNotes),
    notes: cleanStr(input.notes),
    gender,
    tone: cleanStr(input.tone),
    closeness: cleanStr(input.closeness),
    giftStyle: cleanStr(input.giftStyle),
    relationshipStage,
    conversationSummary: cleanStr(input.conversationSummary),
  };
}

export function mergeCriteria(
  prev: GigiCriteriaState,
  c: ParsedIntentCriteria,
): GigiCriteriaState {
  const addedInt = c.interestSlugs ?? [];
  const removedInt = c.removeInterestSlugs ?? [];
  const nextInterests =
    addedInt.length > 0 || removedInt.length > 0
      ? (addedInt.length > 0 ? addedInt : prev.interestSlugs).filter(
          slug => !removedInt.includes(slug),
        )
      : prev.interestSlugs;
  return {
    ...prev,
    recipientId:
      typeof c.recipientId === 'number' ? c.recipientId : prev.recipientId,
    recipientName: c.recipientName || prev.recipientName,
    relationship: c.relationship
      ? c.relationship.toUpperCase()
      : prev.relationship,
    relationshipLabel: c.relationshipLabel || prev.relationshipLabel,
    occasionSlug: c.occasionSlug || prev.occasionSlug,
    occasionText: c.occasionLabel || c.occasion || prev.occasionText,
    budgetMin: typeof c.budgetMin === 'number' ? c.budgetMin : prev.budgetMin,
    budgetMax: typeof c.budgetMax === 'number' ? c.budgetMax : prev.budgetMax,
    meaningSlugs: c.meaningSlugs?.length ? c.meaningSlugs : prev.meaningSlugs,
    interestSlugs: nextInterests,
    avoidSlugs: c.avoidSlugs?.length ? c.avoidSlugs : prev.avoidSlugs,
    avoidNotes: c.avoidNotes || prev.avoidNotes,
    gender: normalizeGender(c.gender) ?? prev.gender,
    tone: c.tone ?? prev.tone,
    closeness: c.closeness ?? prev.closeness,
    giftStyle: c.giftStyle ?? prev.giftStyle,
    relationshipStage: c.relationshipStage ?? prev.relationshipStage,
    conversationSummary: c.contextSummary ?? prev.conversationSummary,
  };
}
