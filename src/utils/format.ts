import { ApiErr, Recipient } from '@/types';

export function fmtVnd(val: number | null | undefined): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) {
    return '0₫';
  }
  const rounded = Math.round(val);
  const sign = rounded < 0 ? '-' : '';
  const digits = Math.abs(rounded)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${digits}₫`;
}

function parseDateParts(raw: string): Date | null {
  const clean = raw.trim();
  if (!clean) {
    return null;
  }
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (ymd) {
    const dt = new Date(
      Number(ymd[1]),
      Number(ymd[2]) - 1,
      Number(ymd[3]),
      0,
      0,
      0,
      0,
    );
    return Number.isNaN(dt.getTime()) ? null : dt;
  }
  const dt = new Date(clean);
  if (Number.isNaN(dt.getTime())) {
    return null;
  }
  return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0, 0);
}

export function calcDaysLeft(raw?: string | null): number | null {
  if (!raw) {
    return null;
  }
  const target = parseDateParts(raw);
  if (!target) {
    return null;
  }
  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0,
    0,
  );
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / 86400000);
}

export function fmtDateVi(raw?: string | null): string {
  if (!raw) {
    return '';
  }
  const dt = parseDateParts(raw);
  if (!dt) {
    return '';
  }
  const dd = String(dt.getDate()).padStart(2, '0');
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const yyyy = dt.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function calcCrmPct(item: Partial<Recipient>): number {
  const checks = [
    Boolean(item.name && item.name.trim()),
    Boolean(item.relationship && item.relationship.trim()),
    Boolean(item.gender && item.gender.trim()),
    Boolean(item.ageRange && item.ageRange.trim()),
    Boolean(item.birthDate && item.birthDate.trim()),
    item.budgetMin != null || item.budgetMax != null,
    Boolean(item.preferences && item.preferences.trim()),
    Boolean(item.dislikes && item.dislikes.trim()),
    Boolean(item.sizeNotes && item.sizeNotes.trim()),
    Array.isArray(item.tags) && item.tags.length > 0,
  ];
  const filled = checks.filter(Boolean).length;
  return Math.round((filled / checks.length) * 100);
}

export function checkPwRules(pw: string): {
  minLen: boolean;
  hasLetter: boolean;
  hasDigit: boolean;
  ok: boolean;
} {
  const minLen = pw.length >= 8;
  const hasLetter = /[A-Za-z]/.test(pw);
  const hasDigit = /\d/.test(pw);
  return {
    minLen,
    hasLetter,
    hasDigit,
    ok: minLen && hasLetter && hasDigit,
  };
}

function toStringRecord(val: unknown): Record<string, string> | undefined {
  if (!val || typeof val !== 'object' || Array.isArray(val)) {
    return undefined;
  }
  const out: Record<string, string> = {};
  let count = 0;
  for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
    if (typeof v === 'string') {
      out[k] = v;
      count += 1;
    } else if (v != null) {
      out[k] = String(v);
      count += 1;
    }
  }
  return count > 0 ? out : undefined;
}

export function parseApiErr(raw: unknown, fallbackStatus = 0): ApiErr {
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const nestedErr =
      obj.error && typeof obj.error === 'object' && !Array.isArray(obj.error)
        ? (obj.error as Record<string, unknown>)
        : undefined;
    const status =
      typeof obj.status === 'number'
        ? obj.status
        : typeof obj.statusCode === 'number'
        ? obj.statusCode
        : fallbackStatus;
    const errorCode =
      typeof nestedErr?.errorCode === 'string' && nestedErr.errorCode
        ? nestedErr.errorCode
        : typeof obj.errorCode === 'string' && obj.errorCode
        ? obj.errorCode
        : typeof obj.code === 'string' && obj.code
        ? obj.code
        : typeof obj.error === 'string' && obj.error
        ? obj.error
        : 'UNKNOWN_ERROR';
    let message = 'Đã có lỗi xảy ra. Vui lòng thử lại.';
    const rawMsg =
      nestedErr?.message !== undefined ? nestedErr.message : obj.message;
    if (typeof rawMsg === 'string' && rawMsg.trim()) {
      message = rawMsg.trim();
    } else if (Array.isArray(rawMsg) && rawMsg.length > 0) {
      message = rawMsg.map(item => String(item)).join(', ');
    }
    const rawDetails =
      nestedErr?.details !== undefined ? nestedErr.details : obj.details;
    const details =
      rawDetails && typeof rawDetails === 'object' && !Array.isArray(rawDetails)
        ? (rawDetails as Record<string, unknown>)
        : undefined;
    if (Array.isArray(rawDetails) && rawDetails.length > 0 && errorCode === 'VALIDATION_ERROR') {
      message = rawDetails.map(item => String(item)).join(', ');
    }
    const errors =
      toStringRecord(nestedErr?.errors) ??
      toStringRecord(obj.errors) ??
      toStringRecord(nestedErr?.details) ??
      toStringRecord(obj.details);
    return {
      status,
      errorCode,
      message,
      ...(details ? { details } : {}),
      ...(errors ? { errors } : {}),
    };
  }
  if (typeof raw === 'string' && raw.trim()) {
    return {
      status: fallbackStatus,
      errorCode: 'UNKNOWN_ERROR',
      message: raw.trim(),
    };
  }
  return {
    status: fallbackStatus,
    errorCode: 'UNKNOWN_ERROR',
    message: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
  };
}
