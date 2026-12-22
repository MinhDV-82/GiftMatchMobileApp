import React from 'react';
import Renderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { API_BASE_URL, STORAGE_KEYS } from '@/config';
import { AuthProvider } from '@/context';
import { SplashScreen } from '@/screens';
import {
  apiClient,
  clearTokens,
  getTokens,
  saveTokens,
  setBoolFlag,
} from '@/services';

const request = jest.fn();
const replace = jest.fn();
const originalAdapter = apiClient.defaults.adapter;
let tree: Renderer.ReactTestRenderer;

function reply(status: number, data: unknown) {
  const response = { status, data: { data } };
  if (status >= 400) {
    request.mockRejectedValueOnce({ isAxiosError: true, response });
  } else {
    request.mockResolvedValueOnce(response);
  }
}

async function startApp() {
  const props = { navigation: { replace } } as unknown as React.ComponentProps<
    typeof SplashScreen
  >;
  await act(async () => {
    tree = Renderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, bottom: 0, right: 0 },
        }}
      >
        <AuthProvider>
          <SplashScreen {...props} />
        </AuthProvider>
      </SafeAreaProvider>,
    );
  });
  await act(async () => {
    jest.advanceTimersByTime(1400);
  });
}

beforeEach(async () => {
  jest.useFakeTimers();
  request.mockReset();
  replace.mockClear();
  apiClient.defaults.adapter = request;
  await setBoolFlag(STORAGE_KEYS.onboardingDone, false);
  await setBoolFlag(STORAGE_KEYS.guestMode, false);
});

afterEach(async () => {
  await act(async () => tree.unmount());
  apiClient.defaults.adapter = originalAdapter;
  jest.useRealTimers();
  await clearTokens();
});

test.each([false, true])(
  'startup without a session opens login even when onboardingDone is %s',
  async seen => {
    await setBoolFlag(STORAGE_KEYS.onboardingDone, seen);
    await setBoolFlag(STORAGE_KEYS.guestMode, seen);
    await startApp();
    expect(request).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith('Login');
  },
);

test('startup checks the saved session before entering home', async () => {
  await saveTokens('saved', 'refresh');
  reply(200, { id: 1 });
  await startApp();
  expect(request).toHaveBeenCalledWith(
    expect.objectContaining({
      baseURL: API_BASE_URL,
      url: '/auth/me',
      method: 'get',
      headers: expect.objectContaining({ Authorization: 'Bearer saved' }),
    }),
  );
  expect(replace).toHaveBeenCalledWith('MainTabs');
});

test('startup retries the profile request after refreshing the token', async () => {
  await saveTokens('expired', 'refresh');
  reply(401, null);
  reply(200, { token: 'renewed', refreshToken: 'next' });
  reply(200, { id: 1 });
  await startApp();
  expect(request.mock.calls.map(([cfg]) => apiClient.getUri(cfg))).toEqual([
    API_BASE_URL + '/auth/me',
    API_BASE_URL + '/auth/refresh',
    API_BASE_URL + '/auth/me',
  ]);
  expect(request.mock.calls[2][0].headers.Authorization).toBe('Bearer renewed');
  expect(replace).toHaveBeenCalledWith('MainTabs');
});

test('a rejected refresh returns to login and clears the session', async () => {
  await saveTokens('expired', 'expired');
  reply(401, null);
  reply(401, null);
  await startApp();
  expect(await getTokens()).toBeNull();
  expect(replace).toHaveBeenCalledWith('Login');
});

test('an empty profile cannot open home', async () => {
  await saveTokens('saved', 'refresh');
  reply(200, null);
  await startApp();
  expect(replace).toHaveBeenCalledWith('Login');
});
