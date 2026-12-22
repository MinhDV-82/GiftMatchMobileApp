import { NativeModules, Platform } from 'react-native';

export const DEV_API_HOST = 'localhost';

export function resolveApiBaseUrl(
  scriptUrl?: string,
  customHost = DEV_API_HOST,
  os = Platform.OS,
  isDev = __DEV__,
): string {
  if (!isDev) {
    return 'https://api.giftmatch.vn/api/v1';
  }
  const hostOverride = customHost.trim();
  if (hostOverride) {
    return `http://${hostOverride}:8080/api/v1`;
  }
  if (typeof scriptUrl === 'string') {
    const match = /^https?:\/\/([^:/]+)/i.exec(scriptUrl);
    const host = match?.[1];
    if (
      host &&
      host !== 'localhost' &&
      host !== '127.0.0.1' &&
      host !== '10.0.2.2'
    ) {
      return `http://${host}:8080/api/v1`;
    }
  }
  return os === 'android'
    ? 'http://10.0.2.2:8080/api/v1'
    : 'http://localhost:8080/api/v1';
}

const metroScriptUrl = (
  NativeModules as { SourceCode?: { scriptURL?: string } }
).SourceCode?.scriptURL;

export const API_BASE_URL = resolveApiBaseUrl(metroScriptUrl);

export const WEB_BASE_URL = 'https://giftmatch.vn';

export const APP_SCHEME = 'giftmatch';

export const STORAGE_KEYS = {
  onboardingDone: 'gm_onb_done',
  aiConsentDone: 'gm_ai_consent',
  guestMode: 'gm_guest_mode',
  guestDraft: 'gm_guest_draft',
  blockedIds: 'gm_blocked_ids',
} as const;
