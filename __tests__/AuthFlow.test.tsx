import React from 'react';
import { TextInput } from 'react-native';
import Renderer, { act } from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Keychain from 'react-native-keychain';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import {
  Badge,
  Button,
  Checkbox,
  ConfirmModal,
  IconButton,
  InlineAlert,
  Input,
  OtpInput,
  SocialAuthButton,
} from '@/components';
import {
  LoginScreen,
  RegisterScreen,
  OtpVerifyScreen,
  ResetPasswordScreen,
  ForgotPasswordScreen,
} from '@/screens';
import { apiClient, clearTokens, getTokens, saveTokens } from '@/services';
import { parseDeepLink } from '@/utils';
import { linkExpired } from '@/screens/auth/authFlow';

const email = 'flow@example.com';
const password = String(Date.now()) + 'a';
const mockAuth = {
  user: null,
  pendingLogin: {
    current: null as {
      email: string;
      password: string;
      remember: boolean;
    } | null,
  },
  setSession: jest.fn(),
};
const mockToast = jest.fn();
jest.mock('@/context', () => ({
  useAuth: () => mockAuth,
  useUi: () => ({ showToast: mockToast }),
}));

const navigation = {
  canGoBack: () => false,
  navigate: jest.fn(),
  replace: jest.fn(),
  reset: jest.fn(),
  isFocused: () => true,
};
const originalAdapter = apiClient.defaults.adapter;
const request = jest.fn();
let tree: Renderer.ReactTestRenderer | undefined;

function reply(status: number, data?: unknown) {
  const response = { status, data };
  if (status >= 400) {
    request.mockRejectedValueOnce({ isAxiosError: true, response });
  } else {
    request.mockResolvedValueOnce(response);
  }
}

async function render(element: React.ReactElement) {
  await act(async () => {
    tree = Renderer.create(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 390, height: 844 },
          insets: { top: 0, left: 0, bottom: 0, right: 0 },
        }}
      >
        {element}
      </SafeAreaProvider>,
    );
  });
  return tree!.root;
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  request.mockReset();
  apiClient.defaults.adapter = request;
});
afterEach(async () => {
  await act(async () => tree?.unmount());
  tree = undefined;
  mockAuth.pendingLogin.current = null;
  apiClient.defaults.adapter = originalAdapter;
  jest.useRealTimers();
  await clearTokens();
});

test('login sets email and current password autofill on the shared inputs', async () => {
  const props = {
    navigation,
    route: {},
  } as unknown as React.ComponentProps<typeof LoginScreen>;
  const root = await render(<LoginScreen {...props} />);
  const [address, current] = root.findAllByType(TextInput);
  expect(address.props).toMatchObject({
    autoComplete: 'email',
    keyboardType: 'email-address',
    autoCapitalize: 'none',
    autoCorrect: false,
  });
  expect(current.props).toMatchObject({
    autoComplete: 'current-password',
    secureTextEntry: true,
  });
});

test('registration toggles each password separately and updates the rule badges', async () => {
  const props = {
    navigation,
    route: {},
  } as unknown as React.ComponentProps<typeof RegisterScreen>;
  const root = await render(<RegisterScreen {...props} />);
  const [, , first, confirm] = root.findAllByType(Input);
  const toggle = first.findByType(IconButton);
  const tones = () => root.findAllByType(Badge).map(item => item.props.tone);
  expect(tones()).toEqual(['muted', 'muted', 'muted']);
  expect(first.findByType(TextInput).props).toMatchObject({
    autoComplete: 'new-password',
    secureTextEntry: true,
  });
  act(() => {
    toggle.props.onPress();
    first.props.onChangeText(password);
  });
  expect(first.findByType(TextInput).props.secureTextEntry).toBe(false);
  expect(confirm.findByType(TextInput).props.secureTextEntry).toBe(true);
  expect(tones()).toEqual(['success', 'success', 'success']);
  act(() => toggle.props.onPress());
  expect(first.findByType(TextInput).props.secureTextEntry).toBe(true);
});

test('unverified email goes to OTP without password in navigation state', async () => {
  const props = {
    navigation,
    route: { params: { email, productId: 12 } },
  } as unknown as React.ComponentProps<typeof LoginScreen>;
  const root = await render(<LoginScreen {...props} />);
  act(() => {
    root.findAllByType(Input)[1].props.onChangeText(password);
    root.findByType(Checkbox).props.onChange(false);
  });
  reply(403, {
    success: false,
    statusCode: 403,
    error: { errorCode: 'EMAIL_NOT_VERIFIED', details: { email } },
  });
  await act(async () => root.findByType(Button).props.onPress());
  expect(navigation.navigate).toHaveBeenCalledWith('OtpVerify', {
    email,
    productId: 12,
  });
  expect(mockAuth.pendingLogin.current).toEqual({
    email,
    password,
    remember: false,
  });
  expect(mockAuth.setSession).not.toHaveBeenCalled();
});

test('registration validates consent and sends only DTO fields', async () => {
  const props = {
    navigation,
    route: { params: { email } },
  } as unknown as React.ComponentProps<typeof RegisterScreen>;
  const root = await render(<RegisterScreen {...props} />);
  act(() => {
    const fields = root.findAllByType(Input);
    fields[0].props.onChangeText(' Test ');
    fields[2].props.onChangeText(password);
    fields[3].props.onChangeText(password);
    fields[4].props.onChangeText(' gm_2026 ');
  });
  await act(async () => root.findByType(Button).props.onPress());
  expect(request).not.toHaveBeenCalled();
  act(() => root.findByType(Checkbox).props.onChange(true));
  reply(200, { success: true, data: { email } });
  await act(async () => root.findByType(Button).props.onPress());
  expect(JSON.parse(request.mock.calls[0][0].data)).toEqual({
    fullName: 'Test',
    email,
    password,
    referralCode: 'GM_2026',
  });
  expect(navigation.navigate).toHaveBeenCalledWith(
    'OtpVerify',
    expect.objectContaining({ email, sentAt: Date.now() }),
  );
});

test('OTP rejection, retry and 204 login preserve the pending product', async () => {
  mockAuth.pendingLogin.current = { email, password, remember: false };
  const props = {
    navigation,
    route: { params: { email, productId: 12, sentAt: Date.now() } },
  } as unknown as React.ComponentProps<typeof OtpVerifyScreen>;
  const root = await render(<OtpVerifyScreen {...props} />);
  act(() => root.findByType(OtpInput).props.onChange('123456'));
  reply(422, {
    error: { errorCode: 'INVALID_OTP', details: { remainingAttempts: 3 } },
  });
  await act(async () => root.findByType(Button).props.onPress());
  expect(root.findByType(InlineAlert).props.title).toContain('3 lần thử');
  await act(async () => root.findByType(Button).props.onPress());
  expect(request).toHaveBeenCalledTimes(1);
  expect(root.findByType(OtpInput).props.value).toBe('');
  act(() => root.findByType(OtpInput).props.onChange('654321'));
  const session = { user: { email } };
  reply(204);
  reply(200, { data: session });
  await act(async () => root.findByType(Button).props.onPress());
  expect(request.mock.calls[2][0].url).toBe('/auth/email/login');
  expect(mockAuth.setSession).toHaveBeenCalledWith(session, false);
  expect(mockAuth.pendingLogin.current).toBeNull();
  const modal = root.findByType(ConfirmModal);
  expect(modal.props.visible).toBe(true);
  act(() => modal.props.onConfirm());
  expect(navigation.reset).toHaveBeenCalledWith({
    index: 1,
    routes: [
      { name: 'MainTabs' },
      { name: 'ProductDetail', params: { productId: 12 } },
    ],
  });
});

test('OTP respects the server lock and resend cooldown', async () => {
  const props = {
    navigation,
    route: { params: { email, sentAt: Date.now() } },
  } as unknown as React.ComponentProps<typeof OtpVerifyScreen>;
  const root = await render(<OtpVerifyScreen {...props} />);
  act(() => root.findByType(OtpInput).props.onChange('123456'));
  reply(429, {
    error: {
      errorCode: 'OTP_TOO_MANY_ATTEMPTS',
      details: { retryAfterSeconds: 7 },
    },
  });
  await act(async () => root.findByType(Button).props.onPress());
  expect(root.findByType(OtpInput).props.disabled).toBe(true);
  act(() => jest.advanceTimersByTime(7000));
  expect(root.findByType(OtpInput).props.disabled).toBe(false);
  expect(root.findAllByType(Button)).toHaveLength(1);
  act(() => jest.advanceTimersByTime(53000));
  expect(root.findAllByType(Button)).toHaveLength(2);
  reply(204);
  await act(async () => root.findAllByType(Button)[0].props.onPress());
  expect(request.mock.calls[1][0].url).toBe('/auth/email/resend-otp');
  expect(root.findAllByType(Button)).toHaveLength(1);
});

test('expired OTP requires a resend and a fresh code', async () => {
  const props = {
    navigation,
    route: { params: { email, sentAt: Date.now() } },
  } as unknown as React.ComponentProps<typeof OtpVerifyScreen>;
  const root = await render(<OtpVerifyScreen {...props} />);
  act(() => jest.advanceTimersByTime(300000));
  expect(root.findByType(OtpInput).props.disabled).toBe(true);
  expect(root.findByType(Button).props.label).toBe('Gửi lại mã mới');
  reply(204);
  await act(async () => root.findByType(Button).props.onPress());
  expect(request.mock.calls[0][0].url).toBe('/auth/email/resend-otp');
  expect(root.findByType(OtpInput).props.disabled).toBe(false);
  expect(root.findByType(Button).props.label).toBe('Xác nhận');
});

test('email login without a pending gift opens the home tabs', async () => {
  const props = {
    navigation,
    route: { params: { email } },
  } as unknown as React.ComponentProps<typeof LoginScreen>;
  const root = await render(<LoginScreen {...props} />);
  act(() => root.findAllByType(Input)[1].props.onChangeText(password));
  const session = { user: { email } };
  reply(200, { data: session });
  await act(async () => root.findByType(Button).props.onPress());
  expect(mockAuth.setSession).toHaveBeenCalledWith(session, true);
  expect(navigation.reset).toHaveBeenCalledWith({
    index: 0,
    routes: [{ name: 'MainTabs' }],
  });
});

test('forgot password honors retryAfterSeconds', async () => {
  const props = {
    navigation,
    route: { params: { email } },
  } as unknown as React.ComponentProps<typeof ForgotPasswordScreen>;
  const root = await render(<ForgotPasswordScreen {...props} />);
  reply(429, {
    error: {
      errorCode: 'PASSWORD_RESET_TOO_MANY_REQUESTS',
      details: { retryAfterSeconds: 75 },
    },
  });
  await act(async () => root.findByType(Button).props.onPress());
  expect(root.findByType(Button).props.label).toContain('01:15');
  act(() => jest.advanceTimersByTime(75000));
  expect(root.findByType(Button).props.disabled).toBe(false);
});

test('reset links support the mailer path and handle a used hash', async () => {
  const expires = String(Date.now() + 60000);
  expect(
    parseDeepLink('giftmatch://password-change?hash=sample&expires=' + expires),
  ).toEqual({ route: 'ResetPassword', params: { hash: 'sample', expires } });
  expect(linkExpired('sample', String(Date.now() - 1))).toBe(true);
  expect(linkExpired(undefined, expires)).toBe(true);
  const props = {
    navigation,
    route: { params: { email, hash: 'sample', expires } },
  } as unknown as React.ComponentProps<typeof ResetPasswordScreen>;
  const root = await render(<ResetPasswordScreen {...props} />);
  act(() =>
    root
      .findAllByType(Input)
      .forEach(field => field.props.onChangeText(password)),
  );
  reply(422, { error: { details: { hash: 'Liên kết đã hết hạn' } } });
  await act(async () => root.findByType(Button).props.onPress());
  expect(navigation.replace).toHaveBeenCalledWith('ResetExpired', { email });
});

test('session-only login stays out of Keychain through refresh', async () => {
  await saveTokens('first', 'second', false);
  await saveTokens('third', 'fourth');
  expect(Keychain.setGenericPassword).not.toHaveBeenCalled();
  expect(await getTokens()).toEqual({ token: 'third', refreshToken: 'fourth' });
  await clearTokens();
  expect(await getTokens()).toBeNull();
});

test('google login exchanges idToken with backend and opens pending product', async () => {
  const props = {
    navigation,
    route: { params: { productId: 12 } },
  } as unknown as React.ComponentProps<typeof LoginScreen>;
  const root = await render(<LoginScreen {...props} />);
  (GoogleSignin.signIn as jest.Mock).mockResolvedValueOnce({
    type: 'success',
    data: { idToken: 'google-jwt-token', serverAuthCode: null },
  });
  const session = { user: { id: 7, email } };
  reply(200, { data: session });
  await act(async () => root.findByType(SocialAuthButton).props.onPress());
  expect(request.mock.calls[0][0].url).toBe('/auth/google/login');
  expect(JSON.parse(request.mock.calls[0][0].data)).toEqual({
    idToken: 'google-jwt-token',
  });
  expect(mockAuth.setSession).toHaveBeenCalledWith(session, true);
  expect(navigation.reset).toHaveBeenCalledWith({
    index: 1,
    routes: [
      { name: 'MainTabs' },
      { name: 'ProductDetail', params: { productId: 12 } },
    ],
  });
});

test('cancelled google login does not call backend or show an error', async () => {
  const props = {
    navigation,
    route: {},
  } as unknown as React.ComponentProps<typeof RegisterScreen>;
  const root = await render(<RegisterScreen {...props} />);
  (GoogleSignin.signIn as jest.Mock).mockResolvedValueOnce({
    type: 'cancelled',
    data: null,
  });
  await act(async () => root.findByType(SocialAuthButton).props.onPress());
  expect(request).not.toHaveBeenCalled();
  expect(root.findAllByType(InlineAlert)).toHaveLength(0);
});
