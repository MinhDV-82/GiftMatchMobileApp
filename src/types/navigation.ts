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
  ResetPassword: { hash: string; email?: string; expires?: string };
  ResetExpired: { email?: string } | undefined;
  OtpVerify: { email: string; productId?: number; sentAt?: number };
  GigiChat: { recipientId?: number; initialPrompt?: string } | undefined;
  GigiResults: { sessionId: number };
  GigiHistory: undefined;
  Catalog: { keyword?: string; tag?: string } | undefined;
  ProductDetail: { productId: number; matchScore?: number };
  RecipientDetail: { recipientId: number };
  RecipientForm: { recipientId?: number } | undefined;
  WishlistManage: undefined;
  WishlistPublic: { token: string };
  Wallet: undefined;
  DailyCheckin: undefined;
  LuckySpin: undefined;
  Profile: undefined;
  ProfileEdit: undefined;
  ChangePassword: undefined;
  PrivacyTerms: { tab?: 'privacy' | 'terms' } | undefined;
  BlockedUsers: undefined;
  DeleteAccount: undefined;
  DeleteAccountSuccess: undefined;
};
