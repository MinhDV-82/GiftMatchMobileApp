import type { ApiErr, Recipient } from '@/types';

export function fmtVnd(val: number | null | undefined): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    return '0₫';
  }
  const rounded = Math.round(val);
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${rounded < 0 ? '-' : ''}${digits}₫`;
}

export function calcDaysLeft(raw?: string | null): number | null {
  if (!raw) {
    return null;
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return null;
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function fmtDateVi(raw?: string | null): string {
  if (!raw) {
    return '';
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return '';
  }
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${dt.getFullYear()}`;
}

export function calcCrmPct(item: Partial<Recipient>): number {
  const checks = [
    Boolean(item.name?.trim()),
    Boolean(item.relationship?.trim()),
    Boolean(item.gender?.trim()),
    Boolean(item.ageGroup?.trim()),
    Boolean(item.birthday?.trim()),
    item.budgetMin != null || item.budgetMax != null,
    Boolean(item.notes?.trim()),
    Boolean(item.avoidNotes?.trim()),
    Boolean(item.sizes),
    Array.isArray(item.interestSlugs) && item.interestSlugs.length > 0,
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}

export function checkPwRules(pw: string) {
  const minLen = pw.length >= 8;
  const hasLetter = /[A-Za-z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  return { minLen, hasLetter, hasDigit, ok: minLen && hasLetter && hasDigit };
}

export function parseApiErr(raw: unknown, status = 0): ApiErr {
  if (typeof raw === 'string' && raw.trim()) {
    return { status, errorCode: 'UNKNOWN_ERROR', message: raw.trim() };
  }
  const obj = (raw && typeof raw === 'object' ? raw : {}) as Record<
    string,
    unknown
  >;
  const nested = (
    obj.error && typeof obj.error === 'object' ? obj.error : undefined
  ) as Record<string, unknown> | undefined;
  const rawMsg = nested?.message ?? obj.message;
  const message = Array.isArray(rawMsg)
    ? rawMsg.join(', ')
    : typeof rawMsg === 'string' && rawMsg.trim()
    ? rawMsg.trim()
    : 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  const rawDetails = nested?.details ?? obj.details;
  const details =
    rawDetails && typeof rawDetails === 'object' && !Array.isArray(rawDetails)
      ? (rawDetails as Record<string, unknown>)
      : undefined;
  const rawErrors = nested?.errors ?? obj.errors;
  const errors =
    rawErrors && typeof rawErrors === 'object' && !Array.isArray(rawErrors)
      ? (rawErrors as Record<string, string>)
      : undefined;
  return {
    status:
      typeof obj.statusCode === 'number'
        ? obj.statusCode
        : typeof obj.status === 'number'
        ? obj.status
        : status,
    errorCode: String(
      nested?.errorCode ?? obj.errorCode ?? obj.code ?? 'UNKNOWN_ERROR',
    ),
    message,
    ...(details ? { details } : {}),
    ...(errors ? { errors } : {}),
  };
}
