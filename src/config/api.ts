import { NativeModules, Platform } from 'react-native';

function readEnv(key: string): string {
  const proc = (
    globalThis as { process?: { env?: Record<string, string | undefined> } }
  ).process;
  const val = proc?.env?.[key];
  return typeof val === 'string' ? val.trim() : '';
}

export const DEV_API_HOST = readEnv('DEV_API_HOST');

export const API_PORT = readEnv('API_PORT') || '8080';

export const API_TIMEOUT_MS = Number(readEnv('API_TIMEOUT_MS')) || 15000;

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
    return `http://${hostOverride}:${API_PORT}/api/v1`;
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
      return `http://${host}:${API_PORT}/api/v1`;
    }
  }
  return os === 'android'
    ? `http://10.0.2.2:${API_PORT}/api/v1`
    : `http://localhost:${API_PORT}/api/v1`;
}

const metroScriptUrl = (
  NativeModules as { SourceCode?: { scriptURL?: string } }
).SourceCode?.scriptURL;

const envApiBaseUrl = readEnv('API_BASE_URL').replace(/\/+$/, '');

export const API_BASE_URL =
  envApiBaseUrl || resolveApiBaseUrl(metroScriptUrl);

export const WEB_BASE_URL = readEnv('WEB_BASE_URL') || 'https://giftmatch.vn';

export const APP_SCHEME = readEnv('APP_SCHEME') || 'giftmatch';

export const GOOGLE_AUTH_CONFIG = {
  webClientId: readEnv('GOOGLE_WEB_CLIENT_ID'),
  iosClientId: readEnv('GOOGLE_IOS_CLIENT_ID'),
  androidClientId: readEnv('GOOGLE_ANDROID_CLIENT_ID'),
  iosUrlScheme: readEnv('GOOGLE_IOS_URL_SCHEME'),
  redirectUri: readEnv('GOOGLE_REDIRECT_URI'),
} as const;

export const STORAGE_KEYS = {
  onboardingDone: 'gm_onb_done',
  aiConsentDone: 'gm_ai_consent',
  guestMode: 'gm_guest_mode',
  guestDraft: 'gm_guest_draft',
  blockedIds: 'gm_blocked_ids',
} as const;
