import type { EventItem, NotifItem, NotifSettings } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

interface RawEventItem extends Partial<EventItem> {
  eventDay?: number;
  eventMonth?: number;
  eventYear?: number | null;
  nextOccurrenceSolar?: string;
  daysLeft?: number;
  remindDaysBefore?: number[];
  isActive?: boolean;
  recipientNameSnapshot?: string | null;
}

interface RawNotifSettings extends Partial<NotifSettings> {
  channelWebPush?: boolean;
  channelEmail?: boolean;
  channelInApp?: boolean;
  remindEvent7Days?: boolean;
  remindEvent3Days?: boolean;
  remindEvent1Day?: boolean;
  remindEventSameDay?: boolean;
}

interface RawHolidayRes {
  items?: Record<string, unknown>[];
}

interface RawNotifRes {
  items?: NotifItem[];
}

function normEvent(raw: RawEventItem): EventItem {
  const cal = raw.calendarType === 'LUNAR' ? 'LUNAR' : 'SOLAR';
  return {
    id: Number(raw.id ?? 0),
    userId: raw.userId,
    recipientId: raw.recipientId ?? null,
    recipientName: raw.recipientName ?? raw.recipientNameSnapshot ?? null,
    title: String(raw.title ?? ''),
    eventType: raw.eventType ?? 'OTHER',
    calendarType: cal,
    day: Number(raw.day ?? raw.eventDay ?? 1),
    month: Number(raw.month ?? raw.eventMonth ?? 1),
    year: raw.year ?? raw.eventYear ?? null,
    nextSolarDate: raw.nextSolarDate ?? raw.nextOccurrenceSolar,
    daysRemaining: raw.daysRemaining ?? raw.daysLeft,
    remindOffsets: raw.remindOffsets ?? raw.remindDaysBefore ?? [7, 3, 1],
    isEnabled: raw.isEnabled ?? raw.isActive ?? true,
  };
}

function normEventList(raw: unknown): EventItem[] {
  if (Array.isArray(raw)) {
    return raw.map(it => normEvent(it as RawEventItem));
  }
  const obj = raw as { items?: RawEventItem[] } | null;
  if (obj && Array.isArray(obj.items)) {
    return obj.items.map(it => normEvent(it));
  }
  return [];
}

function normNotifSettings(raw: RawNotifSettings | null | undefined): NotifSettings {
  if (!raw) {
    return { pushEnabled: false, emailEnabled: false, remindDaysBefore: [7, 3, 1] };
  }
  const days: number[] = [];
  if (Array.isArray(raw.remindDaysBefore)) {
    days.push(...raw.remindDaysBefore);
  } else {
    if (raw.remindEvent7Days) {
      days.push(7);
    }
    if (raw.remindEvent3Days) {
      days.push(3);
    }
    if (raw.remindEvent1Day) {
      days.push(1);
    }
    if (raw.remindEventSameDay) {
      days.push(0);
    }
  }
  return {
    pushEnabled: Boolean(raw.pushEnabled ?? raw.channelWebPush ?? false),
    emailEnabled: Boolean(raw.emailEnabled ?? raw.channelEmail ?? false),
    remindDaysBefore: days.length > 0 ? days : [7, 3, 1],
  };
}

function toBackendNotifPayload(
  payload: Partial<NotifSettings> | Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const src = payload as Partial<NotifSettings> & Record<string, unknown>;
  if (typeof src.pushEnabled === 'boolean') {
    out.channelWebPush = src.pushEnabled;
    out.channelInApp = true;
  }
  if (typeof src.emailEnabled === 'boolean') {
    out.channelEmail = src.emailEnabled;
  }
  if (Array.isArray(src.remindDaysBefore)) {
    out.remindEvent7Days = src.remindDaysBefore.includes(7);
    out.remindEvent3Days = src.remindDaysBefore.includes(3);
    out.remindEvent1Day = src.remindDaysBefore.includes(1);
    out.remindEventSameDay = src.remindDaysBefore.includes(0);
  }
  for (const [k, v] of Object.entries(src)) {
    if (k !== 'pushEnabled' && k !== 'emailEnabled' && k !== 'remindDaysBefore') {
      out[k] = v;
    }
  }
  return out;
}

export async function getEvents(params?: QueryParams): Promise<EventItem[]> {
  const res = await apiReq<unknown>(`/events${buildQuery(params)}`);
  return normEventList(res);
}

export async function getUpcomingEvents(
  params?: QueryParams,
): Promise<EventItem[]> {
  const res = await apiReq<unknown>(`/events/upcoming${buildQuery(params)}`);
  return normEventList(res);
}

export async function getEvent(
  id: number | string,
  params?: QueryParams,
): Promise<EventItem> {
  const res = await apiReq<RawEventItem>(`/events/${id}${buildQuery(params)}`);
  return normEvent(res);
}

export async function createEvent(
  payload: Record<string, unknown>,
): Promise<EventItem> {
  const res = await apiReq<RawEventItem>('/events', {
    method: 'POST',
    body: payload,
  });
  return normEvent(res);
}

export async function updateEvent(
  id: number | string,
  payload: Record<string, unknown>,
  params?: QueryParams,
): Promise<EventItem> {
  const res = await apiReq<RawEventItem>(
    `/events/${id}${buildQuery(params)}`,
    {
      method: 'PATCH',
      body: payload,
    },
  );
  return normEvent(res);
}

export function deleteEvent(
  id: number | string,
  params?: QueryParams,
): Promise<void> {
  return apiReq<void>(`/events/${id}${buildQuery(params)}`, {
    method: 'DELETE',
  });
}

export async function getHolidays(
  params?: QueryParams,
): Promise<Record<string, unknown>[]> {
  const res = await apiReq<Record<string, unknown>[] | RawHolidayRes>(
    `/notifications/holidays${buildQuery(params)}`,
    {
      auth: false,
    },
  );
  if (Array.isArray(res)) {
    return res;
  }
  return Array.isArray(res?.items) ? res.items : [];
}

export async function getNotifs(params?: QueryParams): Promise<NotifItem[]> {
  const res = await apiReq<NotifItem[] | RawNotifRes>(
    `/notifications${buildQuery(params)}`,
  );
  if (Array.isArray(res)) {
    return res;
  }
  return Array.isArray(res?.items) ? res.items : [];
}

export function markNotifRead(
  id: number | string,
  params?: QueryParams,
): Promise<void> {
  return apiReq<void>(`/notifications/${id}/read${buildQuery(params)}`, {
    method: 'PATCH',
  });
}

export async function getNotifSettings(
  params?: QueryParams,
): Promise<NotifSettings> {
  const res = await apiReq<RawNotifSettings>(
    `/notifications/settings${buildQuery(params)}`,
  );
  return normNotifSettings(res);
}

export async function updateNotifSettings(
  payload: Partial<NotifSettings> | Record<string, unknown>,
  params?: QueryParams,
): Promise<NotifSettings> {
  const res = await apiReq<RawNotifSettings>(
    `/notifications/settings${buildQuery(params)}`,
    {
      method: 'PUT',
      body: toBackendNotifPayload(payload),
    },
  );
  return normNotifSettings(res);
}
