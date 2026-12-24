import {
  API_BASE_URL as ENV_API_BASE_URL,
  API_TIMEOUT_MS as ENV_API_TIMEOUT_MS,
  APP_SCHEME as ENV_APP_SCHEME,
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
export const GOOGLE_WEB_CLIENT_ID = ENV_GOOGLE_WEB_CLIENT_ID?.trim() || '';

export const STORAGE_KEYS = {
  onboardingDone: 'gm_onb_done',
  aiConsentPrefix: 'gm_ai_consent:',
  notifOptInPrefix: 'gm_notif_optin:',
  themePref: 'giftmatch.seasonalThemePref',
  themeFx: 'giftmatch.seasonalThemeFx',
} as const;
