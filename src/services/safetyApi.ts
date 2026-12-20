import type { BlockedUser, ReportPayload } from '@/types';
import { apiReq } from './http';

export function submitReport(payload: ReportPayload): Promise<unknown> {
  return apiReq<unknown>('/reports', {
    method: 'POST',
    body: payload,
  });
}

export function getBlockedUsers(): Promise<BlockedUser[]> {
  return apiReq<BlockedUser[]>('/blocks');
}

export function blockUser(
  blockedUserId: number | string,
  reason?: string,
): Promise<BlockedUser> {
  return apiReq<BlockedUser>('/blocks', {
    method: 'POST',
    body: {
      blockedUserId,
      ...(reason ? { reason } : {}),
    },
  });
}

export function unblockUser(blockedUserId: number | string): Promise<void> {
  return apiReq<void>(`/blocks/${blockedUserId}`, {
    method: 'DELETE',
  });
}
