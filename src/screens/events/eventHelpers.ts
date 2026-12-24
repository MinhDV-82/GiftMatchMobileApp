import { PermissionsAndroid, Platform } from 'react-native';
import type { OsNotifStatus } from '@/screens/events/NotifSettingsSheet';
import type { EventItem } from '@/types';
import { calcDaysLeft, fmtDateVi, fmtDaysLeft } from '@/utils';

export function getInitialOsNotifStatus(): OsNotifStatus {
  return Platform.OS === 'android' && Number(Platform.Version) < 33
    ? 'granted'
    : 'denied';
}

export async function checkOsNotifGranted(): Promise<boolean | null> {
  if (Platform.OS !== 'android') {
    return null;
  }
  if (Number(Platform.Version) < 33) {
    return true;
  }
  const perm = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
  if (!perm) {
    return null;
  }
  try {
    return await PermissionsAndroid.check(perm);
  } catch {
    return null;
  }
}

export async function requestOsNotifPermission(): Promise<OsNotifStatus> {
  if (Platform.OS !== 'android') {
    return 'denied';
  }
  if (Number(Platform.Version) < 33) {
    return 'granted';
  }
  const perm = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
  if (!perm) {
    return 'denied';
  }
  try {
    const res = await PermissionsAndroid.request(perm, {
      title: 'Cho phép GiftMatch gửi thông báo',
      message:
        'Bật thông báo để nhận nhắc sinh nhật, ngày kỷ niệm Âm & Dương lịch trước 7, 3 và 1 ngày.',
      buttonPositive: 'Cho phép',
      buttonNegative: 'Để sau',
    });
    if (res === PermissionsAndroid.RESULTS.GRANTED) {
      return 'granted';
    }
    if (res === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
      return 'blocked';
    }
    return 'denied';
  } catch {
    return 'denied';
  }
}

export interface HolidayItem {
  id: string;
  title: string;
  day: number | null;
  month: number | null;
  year: number | null;
  dateLabel: string;
  daysLeft: number | null;
}

export const BASE_HOLIDAYS = [
  { key: 'tet-duong', title: 'Tết Dương lịch', shortTitle: 'Tết Dương lịch', day: 1, month: 1, kw: 'lễ' },
  { key: 'valentine', title: 'Lễ Tình nhân Valentine', shortTitle: 'Valentine', day: 14, month: 2, kw: 'nến' },
  { key: 'quoc-te-phu-nu', title: 'Quốc tế Phụ nữ', shortTitle: 'Quốc tế Phụ nữ', day: 8, month: 3, kw: 'lụa' },
  { key: 'phu-nu-vn', title: 'Ngày Phụ nữ Việt Nam', shortTitle: 'Phụ nữ VN', day: 20, month: 10, kw: 'mẹ' },
  { key: 'nha-giao-vn', title: 'Ngày Nhà giáo Việt Nam', shortTitle: 'Nhà giáo VN', day: 20, month: 11, kw: 'bút' },
  { key: 'giang-sinh', title: 'Giáng sinh', shortTitle: 'Giáng sinh', day: 24, month: 12, kw: 'nến' },
] as const;

export function pad2(val: number): string {
  return String(val).padStart(2, '0');
}

function parseIsoParts(raw?: string | null): {
  day: number;
  month: number;
  year: number;
} | null {
  if (!raw) {
    return null;
  }
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (m) {
    return { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) };
  }
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) {
    return null;
  }
  return {
    day: dt.getDate(),
    month: dt.getMonth() + 1,
    year: dt.getFullYear(),
  };
}

export function sortEvents(list: EventItem[]): EventItem[] {
  return [...list].sort(
    (a, b) =>
      (a.daysLeft ?? Number.MAX_SAFE_INTEGER) -
      (b.daysLeft ?? Number.MAX_SAFE_INTEGER),
  );
}

export function getEventSolarParts(item: EventItem): {
  day: number;
  month: number;
  year: number | null;
} {
  const parsed = parseIsoParts(item.nextOccurrenceSolar);
  if (parsed) {
    return parsed;
  }
  return {
    day: item.eventDay,
    month: item.eventMonth,
    year: item.eventYear ?? null,
  };
}

export function fmtEventDate(item: EventItem): string {
  const parts = getEventSolarParts(item);
  const base =
    item.calendarType === 'LUNAR'
      ? `${pad2(item.eventDay)}/${pad2(item.eventMonth)} Âm lịch (${pad2(parts.day)}/${pad2(parts.month)})`
      : `${pad2(item.eventDay)}/${pad2(item.eventMonth)} Dương lịch`;
  const days = item.daysLeft ?? calcDaysLeft(item.nextOccurrenceSolar);
  if (days !== null && days !== undefined) {
    return `${base} · ${fmtDaysLeft(days)}`;
  }
  return base;
}

export function fmtRemindLabel(offsets?: number[]): string {
  const nums =
    Array.isArray(offsets) && offsets.length > 0 ? offsets : [7, 3, 1];
  return `Nhắc trước ${nums.join(' · ')} ngày`;
}

export function calcRecurringDaysLeft(day: number, month: number): number {
  const now = new Date();
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  let target = new Date(y, month - 1, day);
  if (target.getTime() < today.getTime()) {
    target = new Date(y + 1, month - 1, day);
  }
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

export function normHoliday(
  raw: Record<string, unknown>,
  idx: number,
): HolidayItem {
  const id = String(raw.key ?? raw.id ?? raw.code ?? raw.slug ?? idx);
  const title = String(
    raw.title ?? raw.name ?? raw.holidayName ?? 'Ngày lễ nổi bật',
  );
  const cal = raw.calendarType === 'LUNAR' ? 'Âm lịch' : 'Dương lịch';
  const rawDate =
    typeof raw.nextOccurrenceSolar === 'string'
      ? raw.nextOccurrenceSolar
      : typeof raw.solarDate === 'string'
      ? raw.solarDate
      : typeof raw.date === 'string'
      ? raw.date
      : null;

  let day =
    typeof raw.day === 'number'
      ? raw.day
      : typeof raw.eventDay === 'number'
      ? raw.eventDay
      : null;
  let month =
    typeof raw.month === 'number'
      ? raw.month
      : typeof raw.eventMonth === 'number'
      ? raw.eventMonth
      : null;
  let year: number | null = null;

  const parsed = parseIsoParts(rawDate);
  if (parsed) {
    day = parsed.day;
    month = parsed.month;
    year = parsed.year;
  }

  let dateLabel = '';
  if (day !== null && month !== null) {
    dateLabel = `${pad2(day)}/${pad2(month)} ${cal}`;
  } else if (rawDate) {
    dateLabel = fmtDateVi(rawDate) || rawDate;
  }

  const daysLeft =
    typeof raw.daysRemaining === 'number'
      ? raw.daysRemaining
      : typeof raw.daysLeft === 'number'
      ? raw.daysLeft
      : calcDaysLeft(rawDate);

  return { id, title, day, month, year, dateLabel, daysLeft };
}

export function buildFallbackHolidays(): HolidayItem[] {
  return BASE_HOLIDAYS.map(h => {
    const daysLeft = calcRecurringDaysLeft(h.day, h.month);
    return {
      id: h.key,
      title: h.title,
      day: h.day,
      month: h.month,
      year: null,
      dateLabel: `${pad2(h.day)}/${pad2(h.month)} Dương lịch`,
      daysLeft,
    };
  });
}
