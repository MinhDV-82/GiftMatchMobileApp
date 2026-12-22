import { useEffect, useState } from 'react';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { ApiErr, RootStackParamList } from '@/types';

type AuthNavigation = NativeStackNavigationProp<RootStackParamList>;

export function emailIsValid(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function authError(err: ApiErr) {
  return Object.values(err.errors ?? {})[0] || err.message;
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
    return () => clearInterval(timer);
  }, [active, until]);
  const seconds = Math.max(0, Math.ceil((until - now) / 1000));
  return seconds
    ? [Math.floor(seconds / 60), seconds % 60]
        .map(n => String(n).padStart(2, '0'))
        .join(':')
    : '';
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

export function linkExpired(hash?: string, expires?: string) {
  return (
    typeof hash !== 'string' ||
    !hash.trim() ||
    (expires !== undefined &&
      (!Number.isFinite(Number(expires)) || Number(expires) <= Date.now()))
  );
}
