import type { EventItem, NotifItem, NotifSettings } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

type RawEvent = Partial<EventItem> & {
  eventDay?: number;
  eventMonth?: number;
  eventYear?: number | null;
  nextOccurrenceSolar?: string;
  daysLeft?: number;
  remindDaysBefore?: number[];
  isActive?: boolean;
  recipientNameSnapshot?: string | null;
};

type RawSettings = Partial<NotifSettings> & {
  channelWebPush?: boolean;
  channelEmail?: boolean;
  remindEvent7Days?: boolean;
  remindEvent3Days?: boolean;
  remindEvent1Day?: boolean;
  remindEventSameDay?: boolean;
};

function mapEvent(raw: RawEvent): EventItem {
  return {
    id: Number(raw.id ?? 0),
    userId: raw.userId,
    recipientId: raw.recipientId ?? null,
    recipientName: raw.recipientName ?? raw.recipientNameSnapshot ?? null,
    title: String(raw.title ?? ''),
    eventType: raw.eventType ?? 'OTHER',
    calendarType: raw.calendarType === 'LUNAR' ? 'LUNAR' : 'SOLAR',
    day: Number(raw.day ?? raw.eventDay ?? 1),
    month: Number(raw.month ?? raw.eventMonth ?? 1),
    year: raw.year ?? raw.eventYear ?? null,
    nextSolarDate: raw.nextSolarDate ?? raw.nextOccurrenceSolar,
    daysRemaining: raw.daysRemaining ?? raw.daysLeft,
    remindOffsets: raw.remindOffsets ?? raw.remindDaysBefore ?? [7, 3, 1],
    isEnabled: raw.isEnabled ?? raw.isActive ?? true,
  };
}

function mapSettings(raw?: RawSettings | null): NotifSettings {
  if (!raw) {
    return { pushEnabled: false, emailEnabled: false, remindDaysBefore: [7, 3, 1] };
  }
  const days = Array.isArray(raw.remindDaysBefore) ? [...raw.remindDaysBefore] : [];
  if (days.length === 0) {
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

export async function getEvents(params?: QueryParams): Promise<EventItem[]> {
  const res = await apiReq<RawEvent[] | { items?: RawEvent[] }>(
    `/events${buildQuery(params)}`,
  );
  const list = Array.isArray(res) ? res : res?.items ?? [];
  return list.map(mapEvent);
}

export async function getUpcomingEvents(
  params?: QueryParams,
): Promise<EventItem[]> {
  const res = await apiReq<RawEvent[] | { items?: RawEvent[] }>(
    `/events/upcoming${buildQuery(params)}`,
  );
  const list = Array.isArray(res) ? res : res?.items ?? [];
  return list.map(mapEvent);
}

export async function getEvent(
  id: number | string,
  params?: QueryParams,
): Promise<EventItem> {
  const res = await apiReq<RawEvent>(`/events/${id}${buildQuery(params)}`);
  return mapEvent(res);
}

export async function createEvent(
  payload: Record<string, unknown>,
): Promise<EventItem> {
  const res = await apiReq<RawEvent>('/events', {
    method: 'POST',
    body: payload,
  });
  return mapEvent(res);
}

export async function updateEvent(
  id: number | string,
  payload: Record<string, unknown>,
  params?: QueryParams,
): Promise<EventItem> {
  const res = await apiReq<RawEvent>(`/events/${id}${buildQuery(params)}`, {
    method: 'PATCH',
    body: payload,
  });
  return mapEvent(res);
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
  const res = await apiReq<
    Record<string, unknown>[] | { items?: Record<string, unknown>[] }
  >(`/notifications/holidays${buildQuery(params)}`, { auth: false });
  return Array.isArray(res) ? res : res?.items ?? [];
}

export async function getNotifs(params?: QueryParams): Promise<NotifItem[]> {
  const res = await apiReq<NotifItem[] | { items?: NotifItem[] }>(
    `/notifications${buildQuery(params)}`,
  );
  return Array.isArray(res) ? res : res?.items ?? [];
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
  const res = await apiReq<RawSettings>(
    `/notifications/settings${buildQuery(params)}`,
  );
  return mapSettings(res);
}

export async function updateNotifSettings(
  payload: Partial<NotifSettings> | Record<string, unknown>,
  params?: QueryParams,
): Promise<NotifSettings> {
  const body: Record<string, unknown> = { ...payload };
  const days = body.remindDaysBefore;
  if (typeof body.pushEnabled === 'boolean') {
    body.channelWebPush = body.pushEnabled;
    body.channelInApp = true;
    delete body.pushEnabled;
  }
  if (typeof body.emailEnabled === 'boolean') {
    body.channelEmail = body.emailEnabled;
    delete body.emailEnabled;
  }
  if (Array.isArray(days)) {
    body.remindEvent7Days = days.includes(7);
    body.remindEvent3Days = days.includes(3);
    body.remindEvent1Day = days.includes(1);
    body.remindEventSameDay = days.includes(0);
    delete body.remindDaysBefore;
  }
  const res = await apiReq<RawSettings>(
    `/notifications/settings${buildQuery(params)}`,
    { method: 'PUT', body },
  );
  return mapSettings(res);
}
