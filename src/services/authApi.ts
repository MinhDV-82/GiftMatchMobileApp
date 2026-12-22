import type { LoginRes, User } from '@/types';
import { apiReq } from './http';

export interface DeleteAccountPayload {
  password?: string;
  confirmation?: string;
  reason?: string;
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
  return apiReq<unknown>('/auth/email/register', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function verifyOtp(payload: { email: string; otp: string }) {
  return apiReq<unknown>('/auth/email/verify-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resendOtp(payload: { email: string }) {
  return apiReq<unknown>('/auth/email/resend-otp', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function forgotPassword(payload: { email: string }) {
  return apiReq<unknown>('/auth/forgot/password', {
    method: 'POST',
    body: payload,
    auth: false,
  });
}

export function resetPassword(payload: { hash: string; password: string }) {
  return apiReq<unknown>('/auth/reset/password', {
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

export function getMe() {
  return apiReq<User>('/auth/me');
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
