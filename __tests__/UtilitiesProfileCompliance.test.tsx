import React from 'react';
import { TextInput } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import {
  AppText,
  Badge,
  BlockUserModal,
  Button,
  Checkbox,
  GiGiConsentModal,
  Input,
  ReportSheet,
  TextArea,
  ToggleSwitch,
} from '@/components';
import { STORAGE_KEYS } from '@/config';
import { AuthProvider, UiProvider, useAuth } from '@/context';
import { EventsScreen } from '@/screens/events/EventsScreen';
import { BlockedUsersScreen } from '@/screens/profile/BlockedUsersScreen';
import { ChangePasswordScreen } from '@/screens/profile/ChangePasswordScreen';
import { DeleteAccountScreen } from '@/screens/profile/DeleteAccountScreen';
import { DeleteAccountSuccessScreen } from '@/screens/profile/DeleteAccountSuccessScreen';
import { PrivacyTermsScreen } from '@/screens/profile/PrivacyTermsScreen';
import { ProfileEditScreen } from '@/screens/profile/ProfileEditScreen';
import { ProfileScreen } from '@/screens/profile/ProfileScreen';
import { DiscoverScreen } from '@/screens/wallet/DiscoverScreen';
import {
  apiClient,
  clearTokens,
  getTokens,
  saveTokens,
  setJsonItem,
} from '@/services';
import {
  makeStore,
  setRecipients,
  setWalletInfo,
  setWishlistItems,
} from '@/store';
import type { BlockedUser, EventItem, User } from '@/types';

const defaultAdapter = apiClient.defaults.adapter;

const SAFE_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const BASE_USER: User = {
  id: 7,
  email: 'minh@example.com',
  fullName: 'Minh Anh',
  phone: null,
  birthDate: '1998-05-20',
  gender: 'female',
  avatarUrl: null,
  provider: 'email',
  isOnboarded: true,
  subscriptionTier: 'FREE',
  maxRecipientsQuota: 3,
};

const SAMPLE_BLOCKED: BlockedUser[] = [
  {
    id: 1,
    blockedUserId: 42,
    blockedUserName: 'Tài khoản Spam',
    reason: 'Spam quảng cáo',
    createdAt: '2026-12-19T10:00:00.000Z',
  },
];

const SAMPLE_EVENTS: EventItem[] = [
  {
    id: 15,
    userId: 7,
    recipientId: 1,
    recipientName: 'Mẹ Lan',
    title: 'Sinh nhật Mẹ',
    eventType: 'BIRTHDAY',
    calendarType: 'LUNAR',
    day: 15,
    month: 8,
    daysRemaining: 5,
    remindOffsets: [7, 3, 1],
    isEnabled: true,
  },
];

interface FetchMockConfig {
  user?: User;
  patchMeStatus?: number;
  patchMeBody?: unknown;
  blockedUsers?: BlockedUser[];
  events?: EventItem[];
  pushEnabled?: boolean;
}

function makeJsonRes(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify({ data }),
  } as unknown as Response;
}

function makeRawJsonRes(body: unknown, status: number): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function mockBackendFetch(cfg: FetchMockConfig = {}) {
  const userObj = cfg.user ?? BASE_USER;
  const blockedList = cfg.blockedUsers ?? SAMPLE_BLOCKED;
  const eventList = cfg.events ?? SAMPLE_EVENTS;
  const pushOn = cfg.pushEnabled ?? false;

  const fn = jest.fn(
    async (input: string | URL | Request, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : String(input);
      const method = (init?.method ?? 'GET').toUpperCase();

      if (url.includes('/auth/me') && method === 'PATCH') {
        if (cfg.patchMeStatus && cfg.patchMeStatus >= 400) {
          return makeRawJsonRes(
            cfg.patchMeBody ?? { status: cfg.patchMeStatus },
            cfg.patchMeStatus,
          );
        }
        const parsed = init?.body
          ? (JSON.parse(String(init.body)) as Partial<User>)
          : {};
        return makeJsonRes({ ...userObj, ...parsed });
      }

      if (url.includes('/auth/me')) {
        return makeJsonRes(userObj);
      }

      if (url.includes('/auth/logout') && method === 'POST') {
        return makeJsonRes({ ok: true });
      }

      if (url.includes('/auth/account') && method === 'DELETE') {
        return makeJsonRes({ deleted: true });
      }

      if (url.includes('/wallet')) {
        return makeJsonRes({
          availableCoin: 120,
          lockedCoin: 0,
          totalCoin: 120,
          currentStreak: 4,
          checkedInToday: false,
          freeSpinsRemaining: 2,
        });
      }

      if (url.includes('/recipients')) {
        return makeJsonRes([
          { id: 1, name: 'Mẹ Lan', relationship: 'Mẹ', birthDate: '15/08' },
        ]);
      }

      if (url.includes('/wishlists/me')) {
        return makeJsonRes({
          items: [
            {
              id: 71,
              productId: 101,
              productName: 'Trà hoa',
              thumbnailUrl: null,
              affiliateUrl: null,
              merchantSource: 'SHOPEE',
              savedPrice: 460000,
              currentPrice: 460000,
              priceDrop: 0,
              priceSource: 'LIVE_CATALOG',
              createdAt: '2026-12-20T00:00:00.000Z',
            },
            {
              id: 72,
              productId: 102,
              productName: 'Khăn lụa',
              thumbnailUrl: null,
              affiliateUrl: null,
              merchantSource: 'SHOPEE',
              savedPrice: 480000,
              currentPrice: 480000,
              priceDrop: 0,
              priceSource: 'LIVE_CATALOG',
              createdAt: '2026-12-20T00:00:00.000Z',
            },
          ],
          share: {
            isActive: true,
            shareToken: 'abc',
            shareUrl: 'https://giftmatch.vn/w/abc',
            publicTitle: 'Wishlist Minh Anh',
            viewCount: 5,
          },
        });
      }

      if (url.includes('/matching/sessions')) {
        return makeJsonRes([{ id: 301, title: 'Quà sinh nhật Mẹ' }]);
      }

      if (url.includes('/blocks/42') && method === 'DELETE') {
        return makeJsonRes({ ok: true });
      }

      if (url.includes('/blocks')) {
        return makeJsonRes(blockedList);
      }

      if (url.includes('/notifications/holidays')) {
        return makeJsonRes([
          {
            id: 'tet',
            title: 'Tết Nguyên Đán',
            day: 1,
            month: 1,
            calendarType: 'LUNAR',
            daysRemaining: 30,
          },
        ]);
      }

      if (url.includes('/notifications/settings') && method === 'PUT') {
        return makeJsonRes({
          pushEnabled: true,
          emailEnabled: false,
          remindDaysBefore: [7, 3, 1],
        });
      }

      if (url.includes('/notifications/settings')) {
        return makeJsonRes({
          pushEnabled: pushOn,
          emailEnabled: false,
          remindDaysBefore: [7, 3, 1],
        });
      }

      if (url.includes('/events/15') && method === 'PATCH') {
        const parsed = init?.body
          ? (JSON.parse(String(init.body)) as { isActive?: boolean })
          : {};
        return makeJsonRes({
          ...eventList[0],
          isActive: Boolean(parsed.isActive),
        });
      }

      if (url.includes('/events')) {
        return makeJsonRes(eventList);
      }

      return makeJsonRes({});
    },
  );

  apiClient.defaults.adapter = async (
    reqCfg: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    const bodyStr =
      reqCfg.data === undefined
        ? undefined
        : typeof reqCfg.data === 'string'
        ? reqCfg.data
        : JSON.stringify(reqCfg.data);
    const res = await fn(reqCfg.url ?? '', {
      method: (reqCfg.method ?? 'get').toUpperCase(),
      body: bodyStr,
    });
    const rawTxt = await res.text();
    const parsed = rawTxt ? JSON.parse(rawTxt) : undefined;
    const reply: AxiosResponse = {
      data: parsed,
      status: res.status,
      statusText: String(res.status),
      headers: {},
      config: reqCfg,
    };
    if (res.status >= 400) {
      throw new AxiosError(
        `Request failed with status code ${res.status}`,
        AxiosError.ERR_BAD_REQUEST,
        reqCfg,
        undefined,
        reply,
      );
    }
    return reply;
  };
  return fn;
}

function getAllTexts(tree: ReactTestRenderer.ReactTestRenderer): string[] {
  return tree.root.findAllByType(AppText).map(n => {
    const ch = n.props.children;
    if (Array.isArray(ch)) {
      return ch.map(part => (part == null ? '' : String(part))).join('');
    }
    return ch == null ? '' : String(ch);
  });
}

function findPressableByText(
  tree: ReactTestRenderer.ReactTestRenderer,
  needle: string,
) {
  const matches = tree.root.findAll(n => {
    if (typeof n.props?.onPress !== 'function') {
      return false;
    }
    const labels = n.findAllByType(AppText).map(t => {
      const ch = t.props.children;
      return Array.isArray(ch) ? ch.join('') : String(ch ?? '');
    });
    return labels.some(t => t.includes(needle));
  });
  return matches[matches.length - 1];
}

function findInputByLabel(
  tree: ReactTestRenderer.ReactTestRenderer,
  label: string,
) {
  const found = tree.root
    .findAllByType(Input)
    .find(n => n.props.label === label);
  return found ? found.findByType(TextInput) : undefined;
}

function makeNav() {
  return {
    navigate: jest.fn(),
    goBack: jest.fn(),
    reset: jest.fn(),
    canGoBack: jest.fn(() => true),
  };
}

function HydratedGate({ children }: { children: React.ReactNode }) {
  const { loading } = useAuth();
  if (loading) {
    return null;
  }
  return <>{children}</>;
}

function AuthStateProbe({
  onRead,
}: {
  onRead: (state: { isGuest: boolean; blockedIds: number[] }) => void;
}) {
  const { isGuest, blockedIds } = useAuth();
  onRead({ isGuest, blockedIds });
  return null;
}

let logSpy: jest.SpyInstance;

beforeEach(async () => {
  await AsyncStorage.clear();
  await clearTokens();
  mockBackendFetch();
  logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  apiClient.defaults.adapter = defaultAdapter;
  logSpy.mockRestore();
});

test('DiscoverScreen (S3-070) renders Utilities Hub for Guest and Signed-in user', async () => {
  const guestStore = makeStore();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={guestStore}>
          <AuthProvider>
            <UiProvider>
              <NavigationContainer>
                <HydratedGate>
                  <DiscoverScreen />
                </HydratedGate>
              </NavigationContainer>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Tiện ích');
  expect(texts).toContain('Chế độ Khách');
  expect(texts).toContain('Đăng nhập ›');
  expect(texts).toContain('Chính sách bảo mật & An toàn');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  await saveTokens('tok_demo', 'ref_demo');
  const authStore = makeStore();

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={authStore}>
          <AuthProvider>
            <UiProvider>
              <NavigationContainer>
                <HydratedGate>
                  <DiscoverScreen />
                </HydratedGate>
              </NavigationContainer>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('Minh Anh');
  expect(texts).toContain('TIỆN ÍCH & DANH MỤC');
  expect(texts).toContain('Wishlist của tôi');
  expect(texts).toContain('2 món đã lưu');
  expect(texts).toContain('Người thân & Quà tặng');
  expect(texts).toContain('Lịch sử trò chuyện GiGi');
  expect(texts).toContain('Kho quà tặng');
  expect(texts).toContain('Đăng xuất');
  expect(texts.some(t => t.includes('Gift Coin'))).toBe(false);
  expect(texts.some(t => t.includes('Vòng quay'))).toBe(false);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('ProfileScreen (S3-13) and Logout Modal (S3-16) render profile and sign out', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const fetchMock = mockBackendFetch();
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <ProfileScreen
                  navigation={nav as never}
                  route={{ key: 'Profile-1', name: 'Profile', params: undefined }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Hồ sơ cá nhân');
  expect(texts).toContain('Minh Anh');
  expect(texts).toContain('1/3');
  expect(texts).toContain('2 món');
  expect(texts).toContain('Wishlist');
  expect(texts).toContain('Chỉnh sửa thông tin');
  expect(texts).toContain('Đổi mật khẩu');
  expect(texts).toContain('Người dùng đã chặn');
  expect(texts).toContain('Xóa tài khoản vĩnh viễn');
  expect(texts.some(t => t.includes('Gift Coin'))).toBe(false);

  const logoutBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Đăng xuất');
  expect(logoutBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    logoutBtn?.props.onPress();
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('Đăng xuất khỏi GiftMatch?');

  const confirmLogoutBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Xác nhận đăng xuất');
  expect(confirmLogoutBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    await confirmLogoutBtn?.props.onPress();
  });

  const logoutCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/auth/logout') &&
      (init as RequestInit | undefined)?.method === 'POST',
  );
  expect(logoutCall).toBeDefined();
  expect(await getTokens()).toBeNull();
  expect(nav.navigate).toHaveBeenCalledWith('MainTabs', { tab: 'Home' });

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('ProfileEditScreen (S3-14) prefills form, locks Email, and sends sanitized updateMe payload', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const fetchMock = mockBackendFetch();
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <ProfileEditScreen
                  navigation={nav as never}
                  route={{
                    key: 'ProfileEdit-1',
                    name: 'ProfileEdit',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const texts = getAllTexts(tree);
  expect(texts).toContain('Chỉnh sửa hồ sơ');
  expect(texts).toContain('✓ Đã xác thực');

  const emailInput = tree.root
    .findAllByType(Input)
    .find(n => n.props.label === 'Email');
  expect(emailInput?.props.readOnly).toBe(true);
  expect(emailInput?.props.value).toBe('minh@example.com');

  const nameTi = findInputByLabel(tree, 'Họ và tên *');
  const phoneTi = findInputByLabel(tree, 'Số điện thoại');
  const birthTi = findInputByLabel(tree, 'Ngày sinh');
  expect(nameTi?.props.value).toBe('Minh Anh');
  expect(birthTi?.props.value).toBe('20/05/1998');

  await ReactTestRenderer.act(async () => {
    nameTi?.props.onChangeText('  Minh Anh Nguyễn  ');
    phoneTi?.props.onChangeText('   ');
    birthTi?.props.onChangeText('15/08/1995');
  });

  const saveBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Lưu thay đổi');
  expect(saveBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    await saveBtn?.props.onPress();
  });

  const patchCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/auth/me') &&
      (init as RequestInit | undefined)?.method === 'PATCH',
  );
  expect(patchCall).toBeDefined();
  const sentBody = JSON.parse(
    String((patchCall?.[1] as RequestInit).body),
  ) as Record<string, unknown>;
  expect(sentBody).toEqual({
    fullName: 'Minh Anh Nguyễn',
    birthDate: '1995-08-15',
    gender: 'female',
  });
  expect(Object.values(sentBody).includes('')).toBe(false);
  expect(nav.goBack).toHaveBeenCalled();

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('ChangePasswordScreen (S3-15) validates strength badges, handles 422 oldPassword error, and guards social accounts', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  mockBackendFetch({
    patchMeStatus: 422,
    patchMeBody: {
      status: 422,
      errors: { oldPassword: 'incorrectOldPassword' },
    },
  });
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <ChangePasswordScreen
                  navigation={nav as never}
                  route={{
                    key: 'ChangePw-1',
                    name: 'ChangePassword',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const oldTi = findInputByLabel(tree, 'Mật khẩu hiện tại *');
  const newTi = findInputByLabel(tree, 'Mật khẩu mới *');
  const confirmTi = findInputByLabel(tree, 'Xác nhận mật khẩu mới *');
  expect(oldTi).toBeDefined();
  expect(newTi).toBeDefined();
  expect(confirmTi).toBeDefined();

  const initialBadges = tree.root.findAllByType(Badge);
  expect(
    initialBadges.find(b => b.props.label === '✓ ≥8 ký tự')?.props.tone,
  ).toBe('muted');

  await ReactTestRenderer.act(async () => {
    oldTi?.props.onChangeText('WrongPass1');
    newTi?.props.onChangeText('StrongPass2');
    confirmTi?.props.onChangeText('StrongPass2');
  });

  const updatedBadges = tree.root.findAllByType(Badge);
  expect(
    updatedBadges.find(b => b.props.label === '✓ ≥8 ký tự')?.props.tone,
  ).toBe('success');
  expect(
    updatedBadges.find(b => b.props.label === '✓ Chữ & số')?.props.tone,
  ).toBe('success');
  expect(
    updatedBadges.find(b => b.props.label === '✓ Khác MK cũ')?.props.tone,
  ).toBe('success');
  expect(
    updatedBadges.find(b => b.props.label === '✓ Khớp mật khẩu')?.props.tone,
  ).toBe('success');

  const submitBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Cập nhật mật khẩu');
  await ReactTestRenderer.act(async () => {
    await submitBtn?.props.onPress();
  });

  expect(getAllTexts(tree)).toContain('Mật khẩu hiện tại không đúng.');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  mockBackendFetch({
    user: { ...BASE_USER, provider: 'google' },
  });
  const socialStore = makeStore();

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={socialStore}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <ChangePasswordScreen
                  navigation={nav as never}
                  route={{
                    key: 'ChangePw-2',
                    name: 'ChangePassword',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const socialTexts = getAllTexts(tree);
  expect(socialTexts).toContain('Tài khoản đăng nhập bằng mạng xã hội');
  const socialBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Cập nhật mật khẩu');
  expect(socialBtn?.props.disabled).toBe(true);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('PrivacyTermsScreen (S4-01) shows Gemini AI privacy disclosure and switches to EULA 24h SLA tab', async () => {
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <PrivacyTermsScreen
                navigation={nav as never}
                route={{
                  key: 'Privacy-1',
                  name: 'PrivacyTerms',
                  params: { tab: 'privacy' },
                }}
              />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Chính sách & Điều khoản');
  expect(texts.some(t => t.includes('Google Gemini AI'))).toBe(true);

  const eulaTab = findPressableByText(tree, 'Điều khoản (EULA)');
  expect(eulaTab).toBeDefined();
  await ReactTestRenderer.act(async () => {
    eulaTab.props.onPress();
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('1. Không dung thứ nội dung vi phạm');
  expect(texts).toContain('2. Báo cáo & Xử lý trong 24 giờ');
  expect(texts.some(t => t.includes('trong vòng 24 giờ'))).toBe(true);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('SafetyOverlays (S4-02, S4-03, S4-04) render consent, report sheet, and block modal callbacks', async () => {
  const onAgree = jest.fn();
  const onDecline = jest.fn();
  const onOpenPrivacy = jest.fn();

  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <GiGiConsentModal
        visible={false}
        onAgree={onAgree}
        onDecline={onDecline}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );
  });
  expect(tree.toJSON()).toBeNull();

  await ReactTestRenderer.act(async () => {
    tree.update(
      <GiGiConsentModal
        visible
        onAgree={onAgree}
        onDecline={onDecline}
        onOpenPrivacy={onOpenPrivacy}
      />,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Trước khi trò chuyện cùng GiGi AI');
  expect(texts.some(t => t.includes('Google Gemini AI'))).toBe(true);

  const agreeBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Đồng ý & Bắt đầu hỏi GiGi');
  const declineBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Để sau, tự xem Kho quà');
  const privacyLink = findPressableByText(
    tree,
    'Đọc chi tiết Chính sách bảo mật dữ liệu AI ›',
  );

  await ReactTestRenderer.act(async () => {
    agreeBtn?.props.onPress();
    declineBtn?.props.onPress();
    privacyLink?.props.onPress();
  });
  expect(onAgree).toHaveBeenCalledTimes(1);
  expect(onDecline).toHaveBeenCalledTimes(1);
  expect(onOpenPrivacy).toHaveBeenCalledTimes(1);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  const onSubmitReport = jest.fn();
  const onCloseReport = jest.fn();

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <ReportSheet
        visible
        targetLabel="Phản hồi từ GiGi AI"
        onSubmit={onSubmitReport}
        onClose={onCloseReport}
      />,
    );
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('Báo cáo nội dung vi phạm');
  expect(texts).toContain('Gợi ý từ AI sai lệch hoặc gây hiểu nhầm');
  expect(texts.some(t => t.includes('24 giờ'))).toBe(true);

  const aiReasonBtn = findPressableByText(
    tree,
    'Gợi ý từ AI sai lệch hoặc gây hiểu nhầm',
  );
  const descInput = tree.root.findByType(TextArea).findByType(TextInput);
  await ReactTestRenderer.act(async () => {
    aiReasonBtn?.props.onPress();
    descInput.props.onChangeText('Thông tin giá chưa chính xác');
  });

  const sendReportBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Gửi báo cáo vi phạm');
  await ReactTestRenderer.act(async () => {
    sendReportBtn?.props.onPress();
  });
  expect(onSubmitReport).toHaveBeenCalledWith(
    'AI_MISLEADING',
    'Thông tin giá chưa chính xác',
  );

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  const onConfirmBlock = jest.fn();
  const onCancelBlock = jest.fn();

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <BlockUserModal
        visible
        userName="Nguyễn Văn X"
        onConfirm={onConfirmBlock}
        onCancel={onCancelBlock}
      />,
    );
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('Chặn người dùng này?');
  expect(texts).toContain('Tài khoản: Nguyễn Văn X');
  const bullets = texts.filter(t => t.startsWith('• '));
  expect(bullets.length).toBe(3);

  const confirmBlockBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Chặn người dùng ngay');
  const cancelBlockBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Hủy bỏ');

  await ReactTestRenderer.act(async () => {
    confirmBlockBtn?.props.onPress();
    cancelBlockBtn?.props.onPress();
  });
  expect(onConfirmBlock).toHaveBeenCalledTimes(1);
  expect(onCancelBlock).toHaveBeenCalledTimes(1);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('BlockedUsersScreen (S4-05) lists blocked users and unblocks via confirmation modal', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  await setJsonItem(STORAGE_KEYS.blockedIds, [42]);
  const fetchMock = mockBackendFetch();
  const s = makeStore();
  const nav = makeNav();
  let authSnap = { isGuest: false, blockedIds: [42] };
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <AuthStateProbe
                  onRead={next => {
                    authSnap = next;
                  }}
                />
                <BlockedUsersScreen
                  navigation={nav as never}
                  route={{
                    key: 'Blocked-1',
                    name: 'BlockedUsers',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  expect(getAllTexts(tree)).toContain('Tài khoản Spam');
  expect(authSnap.blockedIds).toContain(42);

  const unblockBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Bỏ chặn');
  expect(unblockBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    unblockBtn?.props.onPress();
  });

  expect(getAllTexts(tree)).toContain('Bỏ chặn người dùng?');

  const modalUnblockBtns = tree.root
    .findAllByType(Button)
    .filter(b => b.props.label === 'Bỏ chặn');
  const confirmBtn = modalUnblockBtns[modalUnblockBtns.length - 1];

  await ReactTestRenderer.act(async () => {
    await confirmBtn?.props.onPress();
  });

  const delCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/blocks/42') &&
      (init as RequestInit | undefined)?.method === 'DELETE',
  );
  expect(delCall).toBeDefined();
  expect(authSnap.blockedIds).not.toContain(42);
  expect(getAllTexts(tree)).toContain('Chưa chặn người dùng nào');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('DeleteAccountScreen (S4-06) and DeleteAccountSuccessScreen (S4-07) enforce confirmation, normalize XOA, delete, and enter guest', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const fetchMock = mockBackendFetch({
    user: { ...BASE_USER, provider: 'google' },
  });
  const s = makeStore();
  s.dispatch(
    setRecipients([
      { id: 1, name: 'Mẹ Lan', relationship: 'Mẹ' },
      { id: 2, name: 'Bố Hùng', relationship: 'Bố' },
    ]),
  );
  s.dispatch(
    setWishlistItems([
      {
        id: 1,
        productId: 101,
        productName: 'Trà',
        thumbnailUrl: null,
        affiliateUrl: null,
        merchantSource: 'SHOPEE',
        savedPrice: 100000,
        currentPrice: 100000,
        priceDrop: 0,
        priceSource: 'LIVE_CATALOG',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
      {
        id: 2,
        productId: 102,
        productName: 'Khăn',
        thumbnailUrl: null,
        affiliateUrl: null,
        merchantSource: 'SHOPEE',
        savedPrice: 200000,
        currentPrice: 200000,
        priceDrop: 0,
        priceSource: 'LIVE_CATALOG',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
      {
        id: 3,
        productId: 103,
        productName: 'Nến',
        thumbnailUrl: null,
        affiliateUrl: null,
        merchantSource: 'SHOPEE',
        savedPrice: 300000,
        currentPrice: 300000,
        priceDrop: 0,
        priceSource: 'LIVE_CATALOG',
        createdAt: '2026-12-20T00:00:00.000Z',
      },
    ]),
  );
  s.dispatch(
    setWalletInfo({
      availableCoin: 250,
      lockedCoin: 0,
      totalCoin: 250,
      currentStreak: 3,
      checkedInToday: false,
    }),
  );

  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <DeleteAccountScreen
                  navigation={nav as never}
                  route={{
                    key: 'DeleteAcc-1',
                    name: 'DeleteAccount',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const texts = getAllTexts(tree);
  expect(texts.some(t => t.includes('Xóa 2 hồ sơ người thân'))).toBe(true);
  expect(texts.some(t => t.includes('3 món'))).toBe(true);
  expect(texts.some(t => t.includes('Gift Coin'))).toBe(false);

  const getDelBtn = () =>
    tree.root
      .findAllByType(Button)
      .find(b => b.props.label === 'Xóa vĩnh viễn tài khoản');
  expect(getDelBtn()?.props.disabled).toBe(true);

  const confirmTi = findInputByLabel(tree, 'Nhập "XOA" để xác nhận *');
  expect(confirmTi).toBeDefined();

  await ReactTestRenderer.act(async () => {
    confirmTi?.props.onChangeText('XÓA');
  });
  expect(getDelBtn()?.props.disabled).toBe(true);

  const checkbox = tree.root.findByType(Checkbox);
  await ReactTestRenderer.act(async () => {
    checkbox.props.onChange(true);
  });
  expect(getDelBtn()?.props.disabled).toBe(false);

  await ReactTestRenderer.act(async () => {
    await getDelBtn()?.props.onPress();
  });

  const delAccCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/auth/account') &&
      (init as RequestInit | undefined)?.method === 'DELETE',
  );
  expect(delAccCall).toBeDefined();
  const delBody = JSON.parse(
    String((delAccCall?.[1] as RequestInit).body),
  ) as Record<string, unknown>;
  expect(delBody).toEqual({ confirmation: 'XOA' });
  expect(nav.reset).toHaveBeenCalledWith({
    index: 0,
    routes: [{ name: 'DeleteAccountSuccess' }],
  });

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  const successNav = makeNav();
  const successStore = makeStore();
  let successAuth = { isGuest: false, blockedIds: [] as number[] };

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={successStore}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <AuthStateProbe
                  onRead={next => {
                    successAuth = next;
                  }}
                />
                <DeleteAccountSuccessScreen
                  navigation={successNav as never}
                  route={{
                    key: 'DeleteSuccess-1',
                    name: 'DeleteAccountSuccess',
                    params: undefined,
                  }}
                />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const successTexts = getAllTexts(tree);
  expect(successTexts).toContain('Tài khoản đã được xóa vĩnh viễn');
  expect(
    successTexts.some(t => t.includes('https://giftmatch.vn/delete-account')),
  ).toBe(true);

  const guestBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Về Trang chủ (Chế độ Khách)');
  expect(guestBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    await guestBtn?.props.onPress();
  });

  expect(successAuth.isGuest).toBe(true);
  expect(successNav.reset).toHaveBeenCalledWith({
    index: 0,
    routes: [{ name: 'MainTabs', params: { tab: 'Home' } }],
  });

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('EventsScreen (S4-08) enables notifications and toggles event reminders', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const fetchMock = mockBackendFetch({ pushEnabled: false });
  const s = makeStore();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HydratedGate>
                <EventsScreen />
              </HydratedGate>
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const texts = getAllTexts(tree);
  expect(texts).toContain('Bật nhắc ngày quan trọng');
  expect(texts).toContain('Sinh nhật Mẹ');

  const allowBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Bật thông báo');
  expect(allowBtn).toBeDefined();

  await ReactTestRenderer.act(async () => {
    await allowBtn?.props.onPress();
  });

  const notifCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/notifications/settings') &&
      (init as RequestInit | undefined)?.method === 'PUT',
  );
  expect(notifCall).toBeDefined();
  expect(getAllTexts(tree)).not.toContain('Bật nhắc ngày quan trọng');

  const toggle = tree.root.findByType(ToggleSwitch);
  expect(toggle.props.value).toBe(true);

  await ReactTestRenderer.act(async () => {
    await toggle.props.onChange(false);
  });

  const eventPatchCall = fetchMock.mock.calls.find(
    ([url, init]) =>
      String(url).includes('/events/15') &&
      (init as RequestInit | undefined)?.method === 'PATCH',
  );
  expect(eventPatchCall).toBeDefined();
  const patchBody = JSON.parse(
    String((eventPatchCall?.[1] as RequestInit).body),
  ) as Record<string, unknown>;
  expect(patchBody).toEqual({ isActive: false });

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});
