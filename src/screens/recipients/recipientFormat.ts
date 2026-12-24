import type { EventItem, Recipient } from '@/types';
import { fmtVnd } from '@/utils';

export const relations = [
  { key: 'MOTHER', label: 'Mẹ', aliases: ['me'] },
  { key: 'FATHER', label: 'Bố', aliases: ['bo', 'cha'] },
  { key: 'PARTNER', label: 'Người yêu', aliases: ['nguoi-yeu', 'lover'] },
  { key: 'BOSS', label: 'Sếp', aliases: ['sep'] },
  {
    key: 'FRIEND',
    label: 'Bạn thân',
    aliases: ['ban-be', 'ban-than', 'best-friend'],
  },
];

export function slug(val: string) {
  return val
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function relationName(val: string) {
  const key = slug(val);
  if (['vo-chong', 'spouse'].includes(key)) return 'Vợ chồng';
  return (
    relations.find(r => r.key.toLowerCase() === key || r.aliases.includes(key))
      ?.label ?? val
  );
}

export function readRelation(raw: string) {
  const clean = raw.trim().replace(/\s+/g, ' ');
  const key = slug(clean);
  if (!clean || !key) return '';
  const preset = relations.find(
    r =>
      r.key.toLowerCase() === key ||
      r.aliases.includes(key) ||
      slug(r.label) === key,
  );
  if (preset) return preset.key;
  if (['vo-chong', 'spouse'].includes(key)) return 'Vợ chồng';
  return clean;
}

export function fullName(item: Recipient) {
  const rel = relationName(item.relationship);
  const name = slug(item.name);
  const key = slug(rel);
  return name === key || name.startsWith(key + '-') || name.endsWith('-' + key)
    ? item.name
    : rel + ' · ' + item.name;
}

const labels = [
  'Trà thảo mộc',
  'Khăn lụa',
  'Chăm sóc sức khỏe',
  'Nước hoa mùi nồng',
  'Nước hoa nhẹ',
  'Nến thơm',
  'Trà Ô Long',
  'Cây cảnh',
  'Rượu mạnh',
  'Đồ quá ngọt',
  'Mùi nồng',
  'Trà',
  'Cà phê',
  'Sách',
  'Du lịch',
  'Làm đẹp',
  'Công nghệ',
  'Thể thao',
  'Nước hoa',
  'Đồ ngọt',
];
const tags = new Map(labels.map(label => [slug(label), label]));
tags.set('nuoc-hoa-nong', 'Nước hoa mùi nồng');

export function tagName(val: string) {
  const label = val.replace(/[-_]/g, ' ');
  return tags.get(val) ?? label.charAt(0).toUpperCase() + label.slice(1);
}

export function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function todayIso() {
  return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
}

export function dateText(iso?: string | null) {
  return iso?.slice(0, 10).split('-').reverse().join('/') ?? '';
}

export function readDate(val: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(val.trim());
  if (!match) return null;
  const [, day, month, year] = match;
  const iso = year + '-' + pad(Number(month)) + '-' + pad(Number(day));
  const dt = new Date(iso + 'T00:00:00Z');
  if (
    !Number.isFinite(dt.getTime()) ||
    dt.toISOString().slice(0, 10) !== iso ||
    iso > todayIso() ||
    Number(year) < 1
  )
    return null;
  return iso;
}

export function ageGroup(birthday: string | null) {
  if (!birthday) return null;
  const today = todayIso();
  const age =
    Number(today.slice(0, 4)) -
    Number(birthday.slice(0, 4)) -
    (today.slice(5) < birthday.slice(5) ? 1 : 0);
  if (age < 18) return 'UNDER_18';
  if (age <= 25) return '18_25';
  if (age <= 35) return '26_35';
  if (age <= 45) return '36_45';
  return age <= 60 ? '46_60' : 'OVER_60';
}

export function birthdayText(item: Recipient) {
  if (!item.birthday) return '';
  return (
    dateText(item.birthday).slice(0, 5) +
    (item.isLunarBirthDate ? ' Âm lịch' : ' Dương lịch')
  );
}

export function upcoming(item: Recipient, events: EventItem[]) {
  const event = events.find(
    e => e.recipientId === item.id && (e.daysLeft ?? 0) >= 0,
  );
  if (event) {
    const date = pad(event.eventDay) + '/' + pad(event.eventMonth);
    const label =
      event.eventType === 'BIRTHDAY'
        ? date + (event.calendarType === 'LUNAR' ? ' Âm lịch' : ' Dương lịch')
        : event.title + ' ' + date;
    return (
      label +
      (event.daysLeft == null
        ? ''
        : event.daysLeft === 0
        ? ' · Hôm nay'
        : ' · Còn ' + event.daysLeft + ' ngày')
    );
  }
  return birthdayText(item);
}

export function readPrice(raw: string) {
  const val = raw.trim().toLowerCase().replace(/[₫đ]$/, '').trim();
  if (!/^(?:\d+|\d{1,3}(?:[., ]\d{3})+)k?$/.test(val)) return null;
  const price = Number(val.replace(/\D/g, '')) * (val.endsWith('k') ? 1000 : 1);
  return price <= 999999999999 ? price : null;
}

export function readBudget(raw: string) {
  if (!raw.trim()) return { budgetMin: null, budgetMax: null };
  const parts = raw.split(/[-–]/);
  const min = parts.length === 2 ? readPrice(parts[0]) : null;
  const max = readPrice(parts[parts.length - 1]);
  if (
    parts.length > 2 ||
    max === null ||
    (parts.length === 2 && (min === null || min > max))
  )
    return null;
  return { budgetMin: min, budgetMax: max };
}

export function budgetText(item: Recipient) {
  const { budgetMin: min, budgetMax: max } = item;
  const compact = (val: number) =>
    val >= 1000 && val % 1000 === 0
      ? fmtVnd(val / 1000).replace('₫', 'k')
      : fmtVnd(val);
  if (max == null) return min == null ? '' : 'Từ ' + compact(min);
  return min == null ? compact(max) : compact(min) + '–' + compact(max);
}

export function sizeText(sizes: Recipient['sizes']) {
  if (typeof sizes === 'string') return sizes;
  const names: Record<string, string> = {
    shirt: 'Áo',
    shoe: 'Giày',
    ring: 'Nhẫn',
    pants: 'Quần',
  };
  return Object.entries(sizes ?? {})
    .map(([k, v]) => (names[k] ?? k) + ' ' + v)
    .join(' · ');
}
