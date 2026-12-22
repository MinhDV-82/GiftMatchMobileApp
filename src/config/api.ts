export const API_BASE_URL = 'https://gateway.giftmatch.io.vn/api/v1';

export const WEB_BASE_URL = 'https://giftmatch.io.vn';

export const WEB_BASE_URL = readEnv('WEB_BASE_URL') || 'https://giftmatch.vn';

export const APP_SCHEME = readEnv('APP_SCHEME') || 'giftmatch';

export const GOOGLE_AUTH_CONFIG = {
  webClientId: readEnv('GOOGLE_WEB_CLIENT_ID'),
  iosClientId: readEnv('GOOGLE_IOS_CLIENT_ID'),
  androidClientId: readEnv('GOOGLE_ANDROID_CLIENT_ID'),
  iosUrlScheme: readEnv('GOOGLE_IOS_URL_SCHEME'),
  redirectUri: readEnv('GOOGLE_REDIRECT_URI'),
} as const;

export const GOOGLE_WEB_CLIENT_ID =
  '480541155563-u7bd0ko9dt4pijmst1o69fkmrg39kjjk.apps.googleusercontent.com';

export const STORAGE_KEYS = {
  onboardingDone: 'gm_onb_done',
  aiConsentDone: 'gm_ai_consent',
  guestMode: 'gm_guest_mode',
  guestDraft: 'gm_guest_draft',
  blockedIds: 'gm_blocked_ids',
} as const;
