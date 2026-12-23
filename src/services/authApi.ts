import { Platform } from 'react-native';
import {
  GoogleSignin,
  isCancelledResponse,
  isErrorWithCode,
  isSuccessResponse,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '@/config';
import type { LoginRes, User } from '@/types';
import { parseApiErr } from '@/utils';
import { apiReq } from './http';

export interface DeleteAccountPayload {
  password?: string;
  confirmation?: string;
  reason?: string;
}

let googleReady = false;

function initGoogle() {
  if (googleReady) {
    return;
  }
  GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
  googleReady = true;
}

export function loginEmail(payload: { email: string; password: string }) {
  return apiReq<LoginRes>('/auth/email/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function registerEmail(payload: {
  email: string;
  password: string;
  fullName: string;
}) {
  return apiReq<{ email: string }>('/auth/email/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function verifyOtp(payload: { email: string; otp: string }) {
  return apiReq<void>('/auth/email/verify-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resendOtp(payload: { email: string }) {
  return apiReq<void>('/auth/email/resend-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function forgotPassword(payload: { email: string }) {
  return apiReq<void>('/auth/forgot/password', {
    method: 'POST',
    body: { email: payload.email, method: 'otp' },
    auth: false,
  });
}

export async function verifyResetOtp(payload: { email: string; otp: string }) {
  const res = await apiReq<{ hash?: unknown } | null>(
    '/auth/forgot/password/verify-otp',
    { method: 'POST', body: payload, auth: false },
  );
  const hash = typeof res?.hash === 'string' ? res.hash : '';
  if (!hash) {
    throw parseApiErr({ errorCode: 'INVALID_PASSWORD_RESET_HASH' }, 200);
  }
  return hash;
}

export function resetPassword(payload: { hash: string; password: string }) {
  return apiReq<void>('/auth/reset/password', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function loginGoogle(payload: { idToken?: string; code?: string }) {
  return apiReq<LoginRes>('/auth/google/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export async function signInWithGoogle(): Promise<LoginRes | null> {
  initGoogle();
  let idToken: string | null = null;
  let code: string | null = null;
  try {
    if (Platform.OS === 'android') {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
    }
    const res = await GoogleSignin.signIn();
    if (isCancelledResponse(res) || !isSuccessResponse(res)) {
      return null;
    }
    idToken = res.data.idToken;
    code = res.data.serverAuthCode;
    if (!idToken && !code) {
      const tok = await GoogleSignin.getTokens();
      idToken = tok.idToken || null;
    }
  } catch (err) {
    if (isErrorWithCode(err)) {
      if (
        err.code === statusCodes.SIGN_IN_CANCELLED ||
        err.code === statusCodes.IN_PROGRESS
      ) {
        return null;
      }
      if (err.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error(
          'Thiết bị cần Google Play Services để đăng nhập bằng Google.',
        );
      }
      if (err.code === 'DEVELOPER_ERROR' || err.code === '10') {
        throw new Error(
          'Cấu hình Google Sign-In chưa khớp SHA-1 hoặc package name trên Google Cloud.',
        );
      }
    }
    throw err;
  }
  if (!idToken && !code) {
    throw new Error('Không lấy được mã xác thực Google. Vui lòng thử lại.');
  }
  return loginGoogle(idToken ? { idToken } : { code: code ?? undefined });
}

export async function signOutGoogle(): Promise<void> {
  try {
    initGoogle();
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch {
    return;
  }
}

export function getMe() {
  return apiReq<User | null>('/auth/me');
}

export function updateMe(payload: Record<string, unknown>) {
  return apiReq<User>('/auth/me', { method: 'PATCH', body: payload });
}

export function logout() {
  return apiReq<void>('/auth/logout', { method: 'POST' });
}

export function deleteAccountPermanent(payload?: DeleteAccountPayload) {
  return apiReq<void>('/auth/account', {
    method: 'DELETE',
    body: payload ?? {},
  });
}
