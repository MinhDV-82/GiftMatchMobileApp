import {
  API_BASE_URL as ENV_API_BASE_URL,
  API_TIMEOUT_MS as ENV_API_TIMEOUT_MS,
  APP_SCHEME as ENV_APP_SCHEME,
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_IOS_CLIENT_ID,
  GOOGLE_WEB_CLIENT_ID as ENV_GOOGLE_WEB_CLIENT_ID,
  WEB_BASE_URL as ENV_WEB_BASE_URL,
} from '@env';
import { Platform } from 'react-native';

const DEV_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL =
  ENV_API_BASE_URL?.trim() ||
  (__DEV__ ? `http://${DEV_HOST}:8080/api/v1` : '');

export const API_TIMEOUT_MS = Number(ENV_API_TIMEOUT_MS) || 15000;
export const WEB_BASE_URL = ENV_WEB_BASE_URL?.trim() || '';
export const APP_SCHEME = ENV_APP_SCHEME?.trim() || 'giftmatch';

export const GOOGLE_CLIENT_IDS = {
  web: ENV_GOOGLE_WEB_CLIENT_ID?.trim() || '',
  android: GOOGLE_ANDROID_CLIENT_ID?.trim() || '',
  ios: GOOGLE_IOS_CLIENT_ID?.trim() || '',
} as const;

export const GOOGLE_WEB_CLIENT_ID = GOOGLE_CLIENT_IDS.web;

export const STORAGE_KEYS = {
  onboardingDone: 'gm_onb_done',
  aiConsentDone: 'gm_ai_consent',
  guestMode: 'gm_guest_mode',
  blockedIds: 'gm_blocked_ids',
} as const;
