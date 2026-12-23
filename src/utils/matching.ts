import type { CreateSessionPayload } from '@/types';
import { fmtDateVi, parseApiErr } from './format';

export interface MatchingPayloadInput {
  userId: number;
  recipientId?: number | null;
  recipientName?: string | null;
  relationship: string;
  occasionSlug?: string | null;
  meaningSlugs?: string[];
  interestSlugs?: string[];
  avoidSlugs?: string[];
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

export function isFailedSessionStatus(status?: string | null): boolean {
  const up = (status ?? '').trim().toUpperCase();
  return (
    up === 'FAILED' ||
    up === 'FAILED_COMPENSATED' ||
    up === 'PENDING_COMPENSATION'
  );
}

export function formatGenderLabel(val?: string | null): string {
  const low = (val ?? '').trim().toLowerCase();
  if (low === 'male') {
    return 'Nam';
  }
  if (low === 'female') {
    return 'Nữ';
  }
  return '';
}

function fmtMoneyShort(val: number): string {
  if (val >= 1000000) {
    const tr = val / 1000000;
    return `${Number.isInteger(tr) ? tr : tr.toFixed(1)}tr`;
  }
  if (val >= 1000) {
    return `${Math.round(val / 1000)}k`;
  }
  return `${val}đ`;
}

export function fmtBudgetShort(
  min?: number | null,
  max?: number | null,
): string {
  if (typeof max !== 'number' || !Number.isFinite(max) || max <= 0) {
    return '';
  }
  if (typeof min !== 'number' || min <= 50000) {
    return `< ${fmtMoneyShort(max)}`;
  }
  return `${fmtMoneyShort(min)}–${fmtMoneyShort(max)}`;
}

export function fmtRelativeDateVi(raw?: string | null): string {
  if (!raw) {
    return '';
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return '';
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  const diff = Math.round((today.getTime() - target.getTime()) / 86400000);
  if (diff === 0) {
    return 'Hôm nay';
  }
  if (diff === 1) {
    return 'Hôm qua';
  }
  return fmtDateVi(raw);
}

export function validateBudgetRange(
  minVal: number,
  maxVal: number,
): string | null {
  if (!Number.isFinite(minVal) || !Number.isFinite(maxVal)) {
    return 'Vui lòng nhập ngân sách hợp lệ.';
  }
  if (minVal < 0) {
    return 'Ngân sách tối thiểu không được âm.';
  }
  if (maxVal < 50000) {
    return 'Ngân sách tối đa cần từ 50.000₫ trở lên.';
  }
  if (minVal > maxVal) {
    return 'Ngân sách tối thiểu không được lớn hơn tối đa.';
  }
  return null;
}

export function buildSessionPayload(
  input: MatchingPayloadInput,
): CreateSessionPayload {
  const payload: CreateSessionPayload = {
    userId: input.userId,
    relationship: input.relationship || 'FRIEND',
    budgetMin: Math.max(0, Math.round(input.budgetMin)),
    budgetMax: Math.max(50000, Math.round(input.budgetMax)),
    useCoinBoost: false,
  };
  if (typeof input.recipientId === 'number' && input.recipientId > 0) {
    payload.recipientId = input.recipientId;
  }
  if (input.recipientName?.trim()) {
    payload.recipientName = input.recipientName.trim();
  }
  if (input.occasionSlug?.trim()) {
    payload.occasionSlug = input.occasionSlug.trim();
  }
  if (input.meaningSlugs?.length) {
    payload.meaningSlugs = input.meaningSlugs;
  }
  if (input.interestSlugs?.length) {
    payload.interestSlugs = input.interestSlugs;
  }
  if (input.avoidSlugs?.length) {
    payload.avoidSlugs = input.avoidSlugs;
  }
  if (input.avoidNotes?.trim()) {
    payload.avoidNotes = input.avoidNotes.trim();
  }
  if (input.notes?.trim()) {
    payload.notes = input.notes.trim();
  }
  if (input.gender?.trim()) {
    payload.gender = input.gender.trim().toUpperCase();
  }
  if (input.tone?.trim()) {
    payload.tone = input.tone.trim();
  }
  if (input.closeness?.trim()) {
    payload.closeness = input.closeness.trim();
  }
  if (input.giftStyle?.trim()) {
    payload.giftStyle = input.giftStyle.trim();
  }
  if (input.relationshipStage?.trim()) {
    payload.relationshipStage = input.relationshipStage.trim().toUpperCase();
  }
  if (input.conversationSummary?.trim()) {
    payload.conversationSummary = input.conversationSummary.trim();
  }
  return payload;
}

export function mapMatchingErrorMsg(err: unknown): string {
  const parsed = parseApiErr(err);
  if (parsed.status === 0) {
    return 'Không thể kết nối máy chủ GiftMatch. Vui lòng kiểm tra mạng.';
  }
  return parsed.message;
}
