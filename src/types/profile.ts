export interface ReportPayload {
  targetType: 'WISHLIST' | 'GIGI_AI';
  targetId: string;
  reason:
    | 'INAPPROPRIATE'
    | 'SPAM_SCAM'
    | 'AI_MISLEADING'
    | 'HARASSMENT'
    | 'OTHER';
  description?: string;
}
