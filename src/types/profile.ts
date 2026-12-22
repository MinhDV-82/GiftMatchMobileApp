export interface ReportPayload {
  targetType: 'WISHLIST' | 'GIGI_AI' | 'USER';
  targetId: string;
  reason:
    | 'INAPPROPRIATE'
    | 'SPAM_SCAM'
    | 'AI_MISLEADING'
    | 'HARASSMENT'
    | 'OTHER';
  description?: string;
}

export interface BlockedUser {
  id: number;
  blockedUserId: number;
  blockedUserName: string;
  reason?: string | null;
  createdAt: string;
}
