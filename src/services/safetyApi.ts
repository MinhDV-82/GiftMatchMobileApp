import type { BlockedUser, ReportPayload } from '@/types';
import { apiReq } from './http';

export interface ReportResult {
  id: number;
  targetType: string;
  targetId: string;
  reason: string;
  status: string;
  slaHours?: number;
  createdAt: string;
}

interface BlockedListRes {
  items?: BlockedUser[];
  total?: number;
}

export function submitReport(payload: ReportPayload): Promise<ReportResult> {
  return apiReq<ReportResult>('/reports', {
    method: 'POST',
    body: payload,
    optionalAuth: true,
  });
}

export async function getBlockedUsers(): Promise<BlockedUser[]> {
  const res = await apiReq<BlockedUser[] | BlockedListRes>('/blocks');
  if (Array.isArray(res)) {
    return res;
  }
  return Array.isArray(res?.items) ? res.items : [];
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
