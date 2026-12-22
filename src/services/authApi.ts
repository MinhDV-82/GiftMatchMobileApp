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
import { apiReq } from './http';

let googleConfigured = false;

function ensureGoogleConfigured() {
  if (googleConfigured) {
    return;
  }
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
  });
  googleConfigured = true;
}

export interface EmailLoginPayload {
  email: string;
  password: string;
  referralCode?: string;
}

export interface EmailRegisterPayload {
  email: string;
  password: string;
  fullName: string;
  referralCode?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface ResetPasswordPayload {
  hash: string;
  password: string;
}

export interface GoogleLoginPayload {
  idToken?: string;
  code?: string;
  redirectUri?: string;
  codeVerifier?: string;
  referralCode?: string;
}

export interface AppleLoginPayload {
  identityToken: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  referralCode?: string;
}

export interface DeleteAccountRes {
  deleted?: boolean;
  userId?: number;
  deletedAt?: string;
}

export interface DeleteAccountPayload {
  password?: string;
  confirmation?: string;
  reason?: string;
}

export function loginEmail(payload: EmailLoginPayload): Promise<LoginRes> {
  return apiReq<LoginRes>('/auth/email/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function registerEmail(
  payload: EmailRegisterPayload,
): Promise<{ email: string }> {
  return apiReq<{ email: string }>('/auth/email/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function verifyOtp(payload: VerifyOtpPayload): Promise<void> {
  return apiReq<void>('/auth/email/verify-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resendOtp(payload: ResendOtpPayload): Promise<void> {
  return apiReq<void>('/auth/email/resend-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function forgotPassword(payload: ForgotPasswordPayload): Promise<void> {
  return apiReq<void>('/auth/forgot/password', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resetPassword(payload: ResetPasswordPayload): Promise<void> {
  return apiReq<void>('/auth/reset/password', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function loginGoogle(payload: GoogleLoginPayload): Promise<LoginRes> {
  return apiReq<LoginRes>('/auth/google/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export async function signInWithGoogle(): Promise<LoginRes | null> {
  ensureGoogleConfigured();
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
      const tokens = await GoogleSignin.getTokens();
      idToken = tokens.idToken || null;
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
    ensureGoogleConfigured();
    if (GoogleSignin.hasPreviousSignIn()) {
      await GoogleSignin.signOut();
    }
  } catch {
    return;
  }
}

export function loginApple(payload: AppleLoginPayload): Promise<LoginRes> {
  return apiReq<LoginRes>('/auth/apple/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function getMe(): Promise<User | null> {
  return apiReq<User | null>('/auth/me');
}

export function updateMe(payload: Record<string, unknown>): Promise<User> {
  return apiReq<User>('/auth/me', {
    method: 'PATCH',
    body: payload,
  });
}

export function logout(): Promise<void> {
  return apiReq<void>('/auth/logout', {
    method: 'POST',
  });
}

export function deleteAccountPermanent(
  payload?: DeleteAccountPayload,
): Promise<DeleteAccountRes | void> {
  return apiReq<DeleteAccountRes | void>('/auth/account', {
    method: 'DELETE',
    body: payload ?? {},
  });
}
