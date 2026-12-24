import type { ApiErr, Recipient } from '@/types';

const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseLocalDate(raw?: string | null): Date | null {
  if (!raw) {
    return null;
  }
  const clean = raw.trim();
  const ymd = DATE_ONLY_REGEX.exec(clean);
  if (ymd) {
    const dt = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(clean);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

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
  const dt = parseLocalDate(raw);
  if (!dt) {
    return null;
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const target = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function fmtDaysLeft(days: number): string {
  if (typeof days !== 'number' || !Number.isFinite(days)) {
    return 'Hôm nay';
  }
  const safe = Math.max(0, Math.round(days));
  return safe === 0 ? 'Hôm nay' : `Còn ${safe} ngày`;
}

export function fmtDateVi(raw?: string | null): string {
  const dt = parseLocalDate(raw);
  if (!dt) {
    return '';
  }
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${dt.getFullYear()}`;
}

export function calcCrmPct(item: Partial<Recipient>): number {
  return (
    (item.name?.trim() ? 20 : 0) +
    (item.relationship?.trim() ? 20 : 0) +
    (item.ageGroup ? 20 : 0) +
    (item.interestSlugs?.length ? 25 : 0) +
    (item.budgetMax ? 15 : 0)
  );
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
  const joined = Array.isArray(rawMsg)
    ? rawMsg
        .map(v => String(v ?? '').trim())
        .filter(Boolean)
        .join(', ')
    : typeof rawMsg === 'string'
    ? rawMsg.trim()
    : '';
  const message = joined || 'Đã có lỗi xảy ra. Vui lòng thử lại.';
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
  const rawCode = nested?.errorCode ?? obj.errorCode ?? obj.code;
  const errorCode =
    typeof rawCode === 'string' && rawCode.trim()
      ? rawCode.trim()
      : 'UNKNOWN_ERROR';
  return {
    status:
      typeof obj.statusCode === 'number'
        ? obj.statusCode
        : typeof obj.status === 'number'
        ? obj.status
        : status,
    errorCode,
    message,
    ...(details ? { details } : {}),
    ...(errors ? { errors } : {}),
  };
}
