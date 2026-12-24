import type { EventItem, NotifSettings } from '@/types';
import { apiReq } from './http';

export function getEvents(userId: number) {
  return apiReq<EventItem[]>('/events', { params: { userId } });
}

export function getUpcomingEvents(userId: number) {
  return apiReq<EventItem[]>('/events/upcoming', { params: { userId } });
}

export function createEvent(payload: Record<string, unknown>) {
  return apiReq<EventItem>('/events', { method: 'POST', body: payload });
}

export function updateEvent(
  id: number | string,
  payload: Record<string, unknown>,
  userId: number,
) {
  return apiReq<EventItem>(`/events/${id}`, {
    method: 'PATCH',
    body: payload,
    params: { userId },
  });
}

export async function getHolidays(userId?: number) {
  const res = await apiReq<{ items?: Record<string, unknown>[] }>(
    '/notifications/holidays',
    { optionalAuth: true, params: userId ? { userId } : undefined },
  );
  return res?.items ?? [];
}

export function getNotifSettings(userId: number) {
  return apiReq<NotifSettings>('/notifications/settings', {
    params: { userId },
  });
}

export function updateNotifSettings(
  payload: Partial<NotifSettings>,
  userId: number,
) {
  return apiReq<NotifSettings>('/notifications/settings', {
    method: 'PUT',
    body: payload,
    params: { userId },
  });
}
