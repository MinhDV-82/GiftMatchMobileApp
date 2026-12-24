import type { ReportPayload } from '@/types';
import { apiReq } from './http';

export function submitReport(payload: ReportPayload) {
  return apiReq<{ id: number; status: string }>('/reports', {
    method: 'POST',
    body: payload,
    optionalAuth: true,
  });
}
