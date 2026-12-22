export interface User {
  id: number;
  email: string | null;
  fullName: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  birthDate?: string | null;
  gender?: string | null;
  avatarUrl?: string | null;
  provider: 'email' | 'google' | string;
  isOnboarded: boolean;
  subscriptionTier: string;
  maxRecipientsQuota: number;
}

export interface LoginRes {
  token: string;
  refreshToken: string;
  tokenExpires: number;
  user: User;
}

export interface RefreshRes {
  token: string;
  refreshToken: string;
  tokenExpires: number;
}
