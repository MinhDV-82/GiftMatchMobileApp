import type { MatchingSession } from './gigi';

export type OtpPurpose = 'REGISTER' | 'FORGOT_PASSWORD';

export type MainTabName = 'Home' | 'Recipients' | 'Events' | 'Discover';

export type RootStackParamList = {
  Splash: undefined;
  MainTabs: { tab?: MainTabName } | undefined;
  Onboarding: undefined;
  Login:
    | { redirectNote?: string; email?: string; productId?: number }
    | undefined;
  Register: { email?: string; productId?: number } | undefined;
  ForgotPassword: { email?: string } | undefined;
  ResetPassword: { hash: string; email: string; expiresAt: number };
  ResetExpired: { email?: string } | undefined;
  OtpVerify: {
    email: string;
    productId?: number;
    sentAt?: number;
    purpose?: OtpPurpose;
  };
  GigiChat:
    | { recipientId?: number; initialPrompt?: string; resetKey?: number }
    | undefined;
  GigiResults: { sessionId: string | number; initialSession?: MatchingSession };
  GigiHistory: undefined;
  Catalog:
    | {
        keyword?: string;
        tag?: string;
        recipient?: string;
        recipientLabel?: string;
        occasion?: string;
        meaning?: string;
        merchantSource?: string;
        minPrice?: number;
        maxPrice?: number;
        openFilter?: boolean;
      }
    | undefined;
  ProductDetail: {
    productId: number;
    matchScore?: number;
    recipientId?: number;
    recipientName?: string;
    occasion?: string;
  };
  RecipientDetail: { recipientId: number };
  RecipientForm: { recipientId?: number } | undefined;
  WishlistManage: undefined;
  WishlistPublic: { token: string };
  Profile: undefined;
  ProfileEdit: undefined;
  ChangePassword: undefined;
  PrivacyTerms: { tab?: 'privacy' | 'terms' } | undefined;
  BlockedUsers: undefined;
  DeleteAccount: undefined;
  DeleteAccountSuccess: undefined;
};
