import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth, useUi } from '@/context';
import type { ApiErr, LoginRes, RootStackParamList } from '@/types';

type AuthNavigation = NativeStackNavigationProp<RootStackParamList>;

export function emailIsValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function authError(err: ApiErr) {
  return Object.values(err.errors ?? {})[0] || err.message;
}

export function waitText(err: ApiErr, fallback: number) {
  const sec = waitSeconds(err, fallback);
  return sec >= 60 ? Math.ceil(sec / 60) + ' phút' : sec + ' giây';
}

export function resetError(err: ApiErr, fallback: string) {
  switch (err.errorCode) {
    case 'INVALID_PASSWORD_RESET_OTP':
      return 'Mã OTP không đúng, đã hết hạn hoặc đã được sử dụng.';
    case 'PASSWORD_RESET_TOO_MANY_REQUESTS':
      return (
        'Bạn đã yêu cầu mã quá nhiều lần. Vui lòng thử lại sau ' +
        waitText(err, 60) +
        '.'
      );
    case 'PASSWORD_RESET_OTP_TOO_MANY_REQUESTS':
      return (
        'Bạn đã nhập sai quá nhiều lần. Vui lòng thử lại sau ' +
        waitText(err, 900) +
        '.'
      );
    case 'INVALID_PASSWORD_RESET_HASH':
      return 'Phiên đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu mã OTP mới.';
    case 'SOCIAL_ACCOUNT_NO_PASSWORD':
      return 'Tài khoản này đăng nhập bằng Google nên không có mật khẩu để đặt lại. Hãy chọn Tiếp tục với Google.';
  }
  if (!err.status)
    return 'Không có kết nối mạng. Vui lòng kiểm tra và thử lại.';
  if (err.status >= 500) return 'Hệ thống đang bận. Vui lòng thử lại sau.';
  return fallback;
}

export function waitSeconds(err: ApiErr, fallback: number) {
  const value = err.details?.retryAfterSeconds;
  return typeof value === 'number' && value > 0 ? value : fallback;
}

export function useCountdown(until: number) {
  const [now, setNow] = useState(Date.now);
  const active = until > now;
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') setNow(Date.now());
    });
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, [active, until]);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return seconds
    ? [Math.floor(seconds / 60), seconds % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(':')
    : '';
}

export function useCompleteLogin(navigation: AuthNavigation, productId?: number) {
  const { setSession } = useAuth();
  const { showToast } = useUi();

  return async (res: LoginRes, remember: boolean) => {
    await setSession(res, remember);
    openAfterLogin(navigation, productId);
    showToast('Đăng nhập thành công!');
  };
}

export function openAfterLogin(navigation: AuthNavigation, productId?: number) {
  if (productId) {
    navigation.reset({
      index: 1,
      routes: [
        { name: 'MainTabs' },
        { name: 'ProductDetail', params: { productId } },
      ],
    });
  } else {
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  }
}

export function backToLogin(navigation: AuthNavigation, email?: string) {
  if (navigation.getState().routes.some(route => route.name === 'Login')) {
    navigation.popTo('Login', email ? { email } : undefined, { merge: true });
  } else {
    navigation.replace('Login', email ? { email } : undefined);
  }
}
