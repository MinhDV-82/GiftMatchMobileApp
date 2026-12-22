import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { appImages } from '@/assets/images';
import { avatarSvgs, brandLogoMarkSvg } from '@/assets/icons/brandSvgs';
import { icon2dSvgs, uiIcons } from '@/assets/icons/iconSvgs';
import { gigiExpressions, luckySpinWheelSvg } from '@/assets/icons/mascotSvgs';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import {
  API_BASE_URL,
  API_TIMEOUT_MS,
  APP_SCHEME,
  GOOGLE_AUTH_CONFIG,
  resolveApiBaseUrl,
  STORAGE_KEYS,
  WEB_BASE_URL,
} from '@/config';
import { AuthProvider, useAuth } from '@/context';
import * as Screens from '@/screens';
import { apiClient, apiReq } from '@/services';
import {
  calcCrmPct,
  checkPwRules,
  fmtDateVi,
  fmtVnd,
  parseApiErr,
  parseDeepLink,
} from '@/utils';
import { AppText } from '@/components';

test('assets and config exports are complete', () => {
  expect(Object.keys(appImages).length).toBe(17);
  expect(Object.keys(avatarSvgs).length).toBe(5);
  expect(brandLogoMarkSvg.startsWith('<svg')).toBe(true);
  expect(Object.keys(uiIcons).length).toBe(43);
  expect(Object.keys(icon2dSvgs).length).toBe(19);
  expect(Object.keys(gigiExpressions).length).toBe(7);
  expect(luckySpinWheelSvg.startsWith('<svg')).toBe(true);
  expect(API_BASE_URL).toContain('/api/v1');
  expect(API_TIMEOUT_MS).toBeGreaterThan(0);
  expect(APP_SCHEME).toBe('giftmatch');
  expect(WEB_BASE_URL).toBe('https://giftmatch.vn');
  expect(typeof GOOGLE_AUTH_CONFIG.webClientId).toBe('string');
  expect(STORAGE_KEYS.aiConsentDone).toBe('gm_ai_consent');
});

test('utility formatters and deep link parser work', () => {
  expect(fmtVnd(460000)).toBe('460.000₫');
  expect(fmtDateVi('2026-12-24')).toBe('24/12/2026');
  expect(checkPwRules('Abc12345').ok).toBe(true);
  expect(checkPwRules('short1').ok).toBe(false);
  expect(
    calcCrmPct({
      name: 'Mẹ Lan',
      relationship: 'Mẹ',
      tags: ['Trà hoa'],
      budgetMin: 300000,
      preferences: 'Trà thảo mộc',
    }),
  ).toBe(50);

  expect(parseDeepLink('giftmatch://w/q7Xn0cV2')).toEqual({
    route: 'WishlistPublic',
    params: { token: 'q7Xn0cV2' },
  });
  expect(
    parseDeepLink('https://giftmatch.vn/reset-password?hash=abc123'),
  ).toEqual({
    route: 'ResetPassword',
    params: { hash: 'abc123' },
  });
  expect(parseDeepLink('https://evil.example/w/abc')).toBeNull();

  const err = parseApiErr(
    {
      errorCode: 'FORBIDDEN_FREE_PLAN_LIMIT',
      message: 'Đạt giới hạn 3 hồ sơ',
    },
    403,
  );
  expect(err.status).toBe(403);
  expect(err.errorCode).toBe('FORBIDDEN_FREE_PLAN_LIMIT');
});

test('axios http client unwraps envelope and throws structured ApiErr', async () => {
  const prevAdapter = apiClient.defaults.adapter;

  apiClient.defaults.adapter = async (cfg: InternalAxiosRequestConfig) => ({
    data: { data: { availableCoin: 120 } },
    status: 200,
    statusText: 'OK',
    headers: {},
    config: cfg,
  });

  const okRes = await apiReq<{ availableCoin: number }>('/wallet', {
    auth: false,
  });
  expect(okRes.availableCoin).toBe(120);

  apiClient.defaults.adapter = async (cfg: InternalAxiosRequestConfig) => {
    const res = {
      data: {
        errorCode: 'ALREADY_CHECKED_IN_TODAY',
        message: 'Hôm nay bạn đã điểm danh rồi',
      },
      status: 409,
      statusText: 'Conflict',
      headers: {},
      config: cfg,
    };
    throw new AxiosError(
      'Request failed with status code 409',
      AxiosError.ERR_BAD_REQUEST,
      cfg,
      undefined,
      res,
    );
  };

  await expect(
    apiReq('/wallet/checkin', { method: 'POST', auth: false }),
  ).rejects.toMatchObject({
    status: 409,
    errorCode: 'ALREADY_CHECKED_IN_TODAY',
  });

  apiClient.defaults.adapter = prevAdapter;
});

function AuthProbe() {
  const { isGuest, hasAcceptedAiConsent } = useAuth();
  return (
    <AppText>
      {isGuest ? 'guest' : 'user'}-{hasAcceptedAiConsent ? 'yes' : 'no'}
    </AppText>
  );
}

test('resolveApiBaseUrl handles LAN, emulator, override, and prod', () => {
  expect(
    resolveApiBaseUrl(
      'http://192.168.1.25:8081/index.bundle?platform=ios',
      '',
      'ios',
      true,
    ),
  ).toBe('http://192.168.1.25:8080/api/v1');
  expect(
    resolveApiBaseUrl('http://localhost:8081/index.bundle', '', 'android', true),
  ).toBe('http://10.0.2.2:8080/api/v1');
  expect(resolveApiBaseUrl(undefined, '192.168.1.88', 'ios', true)).toBe(
    'http://192.168.1.88:8080/api/v1',
  );
  expect(resolveApiBaseUrl(undefined, '', 'ios', false)).toBe(
    'https://api.giftmatch.vn/api/v1',
  );
});

test('all 31 screens including Splash export cleanly from feature folders', () => {
  const list = Object.values(Screens);
  expect(list).toHaveLength(31);
  expect(Screens.SplashScreen).toBeDefined();
  list.forEach(comp => {
    expect(typeof comp).toBe('function');
  });
});

test('AuthProvider hydrates cleanly in guest mode', async () => {
  await ReactTestRenderer.act(async () => {
    ReactTestRenderer.create(
      <AuthProvider>
        <AuthProbe />
      </AuthProvider>,
    );
  });
});
