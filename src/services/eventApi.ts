import type { EventItem, NotifItem, NotifSettings } from '@/types';
import { apiReq, buildQuery, type QueryParams } from './http';

export function getEvents(params?: QueryParams): Promise<EventItem[]> {
  return apiReq<EventItem[]>(`/events${buildQuery(params)}`);
}

export function getUpcomingEvents(): Promise<EventItem[]> {
  return apiReq<EventItem[]>('/events/upcoming');
}

export function getEvent(id: number | string): Promise<EventItem> {
  return apiReq<EventItem>(`/events/${id}`);
}

export function createEvent(
  payload: Record<string, unknown>,
): Promise<EventItem> {
  return apiReq<EventItem>('/events', {
    method: 'POST',
    body: payload,
  });
}

export function updateEvent(
  id: number | string,
  payload: Record<string, unknown>,
): Promise<EventItem> {
  return apiReq<EventItem>(`/events/${id}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteEvent(id: number | string): Promise<void> {
  return apiReq<void>(`/events/${id}`, {
    method: 'DELETE',
  });
}

export function getHolidays(): Promise<Record<string, unknown>[]> {
  return apiReq<Record<string, unknown>[]>('/notifications/holidays', {
    auth: false,
  });
}

export function getNotifs(): Promise<NotifItem[]> {
  return apiReq<NotifItem[]>('/notifications');
}

export function markNotifRead(id: number | string): Promise<void> {
  return apiReq<void>(`/notifications/${id}/read`, {
    method: 'PATCH',
  });
}

export function getNotifSettings(): Promise<NotifSettings> {
  return apiReq<NotifSettings>('/notifications/settings');
}

export function updateNotifSettings(
  payload: Partial<NotifSettings> | Record<string, unknown>,
): Promise<NotifSettings> {
  return apiReq<NotifSettings>('/notifications/settings', {
    method: 'PUT',
    body: payload,
  });
}
