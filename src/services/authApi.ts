import type { LoginRes, User } from '@/types';
import { apiReq } from './http';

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

export function registerEmail(payload: EmailRegisterPayload): Promise<unknown> {
  return apiReq<unknown>('/auth/email/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function verifyOtp(payload: VerifyOtpPayload): Promise<unknown> {
  return apiReq<unknown>('/auth/email/verify-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resendOtp(payload: ResendOtpPayload): Promise<unknown> {
  return apiReq<unknown>('/auth/email/resend-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function forgotPassword(
  payload: ForgotPasswordPayload,
): Promise<unknown> {
  return apiReq<unknown>('/auth/forgot/password', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resetPassword(
  payload: ResetPasswordPayload,
): Promise<unknown> {
  return apiReq<unknown>('/auth/reset/password', {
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

export function loginApple(payload: AppleLoginPayload): Promise<LoginRes> {
  return apiReq<LoginRes>('/auth/apple/login', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function getMe(): Promise<User> {
  return apiReq<User>('/auth/me');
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
