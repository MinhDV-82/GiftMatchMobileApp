import type { BlockedUser, ReportPayload } from '@/types';
import { apiReq } from './http';

export function submitReport(payload: ReportPayload) {
  return apiReq<{ id: number; status: string }>('/reports', {
    method: 'POST',
    body: payload,
  });
}

export async function getBlockedUsers() {
  const res = await apiReq<{ items?: BlockedUser[] }>('/blocks');
  return res?.items ?? [];
}

export function blockUser(blockedUserId: number | string, reason?: string) {
  return apiReq<BlockedUser>('/blocks', {
    method: 'POST',
    body: { blockedUserId, ...(reason ? { reason } : {}) },
  });
}

export function unblockUser(blockedUserId: number | string) {
  return apiReq<void>(`/blocks/${blockedUserId}`, { method: 'DELETE' });
}
