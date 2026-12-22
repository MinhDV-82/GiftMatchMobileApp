import AsyncStorage from '@react-native-async-storage/async-storage';
import Clipboard from '@react-native-clipboard/clipboard';
import * as Keychain from 'react-native-keychain';

const TOKEN_SERVICE = 'vn.giftmatch.auth.tokens';

export interface AuthTokens {
  token: string;
  refreshToken: string;
}

let sessionTokens: AuthTokens | null = null;

export async function saveTokens(
  token: string,
  refreshToken: string,
  remember = sessionTokens === null,
): Promise<void> {
  if (!remember) {
    await Keychain.resetGenericPassword({ service: TOKEN_SERVICE });
    sessionTokens = { token, refreshToken };
    return;
  }
  const payload = JSON.stringify({ token, refreshToken });
  await Keychain.setGenericPassword('auth', payload, {
    service: TOKEN_SERVICE,
  });
  sessionTokens = null;
}

export async function getTokens(): Promise<AuthTokens | null> {
  if (sessionTokens) {
    return sessionTokens;
  }
  try {
    const creds = await Keychain.getGenericPassword({
      service: TOKEN_SERVICE,
    });
    if (!creds || !creds.password) {
      return null;
    }
    const parsed = JSON.parse(creds.password) as Partial<AuthTokens>;
    if (typeof parsed.token === 'string' && parsed.token.length > 0) {
      return {
        token: parsed.token,
        refreshToken:
          typeof parsed.refreshToken === 'string' ? parsed.refreshToken : '',
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function clearTokens(): Promise<void> {
  sessionTokens = null;
  try {
    await Keychain.resetGenericPassword({ service: TOKEN_SERVICE });
  } catch {
    return;
  }
}

export async function getBoolFlag(key: string): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw === 'true' || raw === '1';
  } catch {
    return false;
  }
}

export async function setBoolFlag(key: string, val: boolean): Promise<void> {
  await AsyncStorage.setItem(key, val ? 'true' : 'false');
}

export async function getJsonItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (!raw) {
      return null;
    }
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setJsonItem(key: string, val: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(val));
}

export async function removeItem(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

export function copyText(val: string): void {
  Clipboard.setString(val);
}
