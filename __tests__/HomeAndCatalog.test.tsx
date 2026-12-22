import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {
  AxiosError,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from 'axios';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AppText, Button } from '@/components';
import { AuthProvider, UiProvider } from '@/context';
import { CatalogScreen } from '@/screens/catalog/CatalogScreen';
import { ProductDetailScreen } from '@/screens/catalog/ProductDetailScreen';
import { HomeScreen } from '@/screens/home/HomeScreen';
import { apiClient, clearTokens, saveTokens } from '@/services';
import { makeStore } from '@/store';
import type { GiftProduct, User } from '@/types';

const defaultAdapter = apiClient.defaults.adapter;

const SAFE_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

const SAMPLE_PRODS: GiftProduct[] = [
  {
    id: 101,
    sku: 'GM-TEA-101',
    name: 'Bộ Trà Hoa Thảo Mộc Hữu Cơ 6 Vị',
    price: 460000,
    originalPrice: 580000,
    thumbnailUrl: 'https://example.com/tea.jpg',
    images: ['https://example.com/tea.jpg', 'https://example.com/tea2.jpg'],
    affiliateUrl: 'https://shopee.vn/giftmatch-tea-101',
    merchantSource: 'SHOPEE',
    customMeaningText: 'Món quà nhỏ trao đúng lúc luôn ấm áp.',
    description: 'Hương hoa cúc và táo đỏ dịu nhẹ giúp thư giãn.',
    rating: 4.9,
    reviewCount: 128,
    tagSlugs: ['tra-thao-moc', 'mother', 'sinh-nhat'],
    meaningSlugs: ['suc-khoe', 'biet-on'],
    meanings: [
      { id: 1, name: 'Biết ơn', slug: 'biet-on' },
      { id: 2, name: 'Sức khỏe', slug: 'suc-khoe' },
    ],
  },
  {
    id: 102,
    sku: 'GM-SILK-102',
    name: 'Khăn Lụa Tơ Tằm Hộp Quà',
    price: 480000,
    originalPrice: 560000,
    thumbnailUrl: 'https://example.com/silk.jpg',
    affiliateUrl: 'https://shopee.vn/giftmatch-silk-102',
    merchantSource: 'SHOPEE',
    rating: 4.8,
    reviewCount: 94,
    tagSlugs: ['khan-lua', 'mother'],
    meaningSlugs: ['biet-on'],
  },
  {
    id: 103,
    sku: 'GM-CANDLE-103',
    name: 'Nến Thơm Gốm Bát Tràng',
    price: 340000,
    originalPrice: 380000,
    thumbnailUrl: 'https://example.com/candle.jpg',
    affiliateUrl: 'https://tiktok.com/giftmatch-candle-103',
    merchantSource: 'TIKTOK',
    rating: 4.9,
    reviewCount: 210,
    tagSlugs: ['nen-thom', 'partner'],
    meaningSlugs: ['binh-an'],
  },
];

const MOCK_USER: User = {
  id: 7,
  email: 'minh@example.com',
  fullName: 'Minh Anh',
  provider: 'email',
  isOnboarded: true,
  subscriptionTier: 'FREE',
  maxRecipientsQuota: 3,
};

function makeJsonRes(data: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify({ data }),
  } as unknown as Response;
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

function findByA11y(
  tree: ReactTestRenderer.ReactTestRenderer,
  label: string,
) {
  return tree.root.findAll(
    n =>
      n.props?.accessibilityLabel === label &&
      typeof n.props?.onPress === 'function',
  )[0];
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

function mockBackendFetch() {
  const fn = jest.fn(async (input: string | URL | Request) => {
    const url = typeof input === 'string' ? input : String(input);
    if (url.includes('/discovery/home')) {
      return makeJsonRes({
        todaysMeaning: {
          slug: 'biet-on',
          title: 'Quà ý nghĩa hôm nay',
          description: 'Trao thành ý',
          quote: 'Món quà nhỏ trao đúng lúc luôn ấm áp.',
          featuredProducts: [SAMPLE_PRODS[0]],
        },
        featuredDeals: SAMPLE_PRODS,
        trendingProducts: SAMPLE_PRODS,
      });
    }
    if (url.includes('/products/101/affiliate-click')) {
      return makeJsonRes({
        productId: 101,
        redirectUrl: 'https://shopee.vn/giftmatch-tea-101',
      });
    }
    if (url.includes('/products/101')) {
      return makeJsonRes(SAMPLE_PRODS[0]);
    }
    if (url.includes('/products')) {
      if (url.includes('maxPrice=150000')) {
        return makeJsonRes([]);
      }
      return makeJsonRes(SAMPLE_PRODS);
    }
    if (url.includes('/auth/me')) {
      return makeJsonRes(MOCK_USER);
    }
    if (url.includes('/wallet')) {
      return makeJsonRes({
        availableCoin: 85,
        lockedCoin: 0,
        totalCoin: 85,
        currentStreak: 4,
        checkedInToday: false,
      });
    }
    if (url.includes('/recipients/gifts/saved-status')) {
      return makeJsonRes({
        productId: 101,
        savedGiftIdByRecipient: {},
        lastGiftedDateByRecipient: {},
      });
    }
    if (url.includes('/recipients/1/gifts/saved')) {
      return makeJsonRes({
        id: 55,
        recipientId: 1,
        productId: 101,
        productName: SAMPLE_PRODS[0].name,
        productThumbnail: SAMPLE_PRODS[0].thumbnailUrl,
        price: 460000,
        status: 'SAVED',
      });
    }
    if (url.includes('/recipients')) {
      return makeJsonRes([
        { id: 1, name: 'Mẹ Lan', relationship: 'Mẹ', birthDate: '15/08' },
      ]);
    }
    if (url.includes('/events/upcoming')) {
      return makeJsonRes([
        {
          id: 9,
          title: 'Sinh nhật Mẹ',
          calendarType: 'LUNAR',
          day: 15,
          month: 8,
          daysRemaining: 3,
        },
      ]);
    }
    if (url.includes('/wishlists/me')) {
      return makeJsonRes({
        items: [],
        share: {
          isActive: false,
          shareToken: null,
          shareUrl: null,
          publicTitle: null,
          viewCount: 0,
        },
      });
    }
    if (url.includes('/wishlists/items')) {
      return makeJsonRes({
        id: 77,
        productId: 101,
        productName: SAMPLE_PRODS[0].name,
        thumbnailUrl: SAMPLE_PRODS[0].thumbnailUrl,
        affiliateUrl: SAMPLE_PRODS[0].affiliateUrl,
        merchantSource: 'SHOPEE',
        savedPrice: 460000,
        currentPrice: 460000,
        priceDrop: 0,
        priceSource: 'LIVE_CATALOG',
        createdAt: '2026-12-21T00:00:00.000Z',
      });
    }
    return makeJsonRes({});
  });
  apiClient.defaults.adapter = async (
    cfg: InternalAxiosRequestConfig,
  ): Promise<AxiosResponse> => {
    const res = await fn(cfg.url ?? '');
    const rawTxt = await res.text();
    const parsed = rawTxt ? JSON.parse(rawTxt) : undefined;
    const reply: AxiosResponse = {
      data: parsed,
      status: res.status,
      statusText: String(res.status),
      headers: {},
      config: cfg,
    };
    if (res.status >= 400) {
      throw new AxiosError(
        `Request failed with status code ${res.status}`,
        AxiosError.ERR_BAD_REQUEST,
        cfg,
        undefined,
        reply,
      );
    }
    return reply;
  };
  return fn;
}

function makeNav() {
  return {
    navigate: jest.fn(),
    goBack: jest.fn(),
    canGoBack: jest.fn(() => true),
  };
}

let logSpy: jest.SpyInstance;

beforeEach(async () => {
  await clearTokens();
  mockBackendFetch();
  logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(() => {
  apiClient.defaults.adapter = defaultAdapter;
  logSpy.mockRestore();
});

test('HomeScreen Guest (S1-08) renders hero, gates heart and guards GiGi AI', async () => {
  const s = makeStore();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HomeScreen />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const texts = getAllTexts(tree);
  expect(texts).toContain('Chào bạn');
  expect(texts).toContain('Hôm nay chọn quà tặng ai?');
  expect(texts).toContain('Nhắc ngày quan trọng');
  expect(texts).toContain('DỊP LỄ SẮP TỚI');
  expect(texts).toContain('Gợi ý quà →');
  expect(texts).toContain('Bộ Trà Hoa Thảo Mộc Hữu Cơ 6 Vị');

  const heartBtn = findByA11y(tree, 'Lưu quà');
  expect(heartBtn).toBeDefined();
  await ReactTestRenderer.act(async () => {
    heartBtn.props.onPress();
  });
  expect(getAllTexts(tree)).toContain('Cần đăng nhập');

  const gigiPill = findPressableByText(tree, 'Sinh nhật');
  expect(gigiPill).toBeDefined();
  await ReactTestRenderer.act(async () => {
    gigiPill.props.onPress();
  });
  expect(getAllTexts(tree)).toContain('Trước khi trò chuyện cùng GiGi AI');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('HomeScreen Returning (S1-08B) hydrates recipients, events and coin balance', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const s = makeStore();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <HomeScreen />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const texts = getAllTexts(tree);
  expect(texts).toContain('Chào Minh Anh');
  expect(texts).toContain('NGƯỜI THÂN');
  expect(texts).toContain('Chọn quà →');
  expect(texts).toContain('+ Thêm hồ sơ');
  expect(texts).toContain('1/3');
  expect(texts.some(t => t.includes('Xu'))).toBe(false);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('CatalogScreen renders grid, Sort/Filter sheets and S2-03 Empty State recovery', async () => {
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <CatalogScreen
                navigation={nav as never}
                route={{ key: 'Catalog-1', name: 'Catalog', params: undefined }}
              />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Kho quà');
  expect(texts).toContain('3 món quà');
  expect(texts).toContain('Bộ Trà Hoa Thảo Mộc Hữu Cơ 6 Vị');

  const sortBtn = findByA11y(tree, 'Chọn kiểu sắp xếp');
  expect(sortBtn).toBeDefined();
  await ReactTestRenderer.act(async () => {
    sortBtn.props.onPress();
  });
  expect(getAllTexts(tree)).toContain('Sắp xếp theo');

  const priceAscRow = findPressableByText(tree, 'Giá thấp đến cao');
  expect(priceAscRow).toBeDefined();
  await ReactTestRenderer.act(async () => {
    priceAscRow.props.onPress();
  });
  expect(getAllTexts(tree).some(t => t.includes('Giá thấp → cao'))).toBe(true);

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <CatalogScreen
                navigation={nav as never}
                route={{
                  key: 'Catalog-2',
                  name: 'Catalog',
                  params: { maxPrice: 150000 },
                }}
              />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('Chưa có món nào dưới 150k');

  const relaxBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Xem quà nới ngân sách');
  await ReactTestRenderer.act(async () => {
    relaxBtn?.props.onPress();
  });
  expect(getAllTexts(tree)).toContain('3 món quà');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});

test('ProductDetailScreen shows disclaimer, ScoreSheet (S2-05) and SaveGiftSheet (S2-06)', async () => {
  await saveTokens('tok_demo', 'ref_demo');
  const s = makeStore();
  const nav = makeNav();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <ProductDetailScreen
                navigation={nav as never}
                route={{
                  key: 'Detail-1',
                  name: 'ProductDetail',
                  params: {
                    productId: 101,
                    matchScore: 9.6,
                    recipientName: 'Mẹ',
                  },
                }}
              />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  let texts = getAllTexts(tree);
  expect(texts).toContain('Chi tiết món quà');
  expect(texts).toContain('Bộ Trà Hoa Thảo Mộc Hữu Cơ 6 Vị');
  expect(texts).toContain(
    'ⓘ Mở sàn đối tác ngoài app. GiftMatch chỉ gợi ý, không trực tiếp bán hàng.',
  );

  const scorePill = findPressableByText(tree, 'Xem lý do');
  await ReactTestRenderer.act(async () => {
    scorePill?.props.onPress();
  });
  texts = getAllTexts(tree);
  expect(texts).toContain('Độ phù hợp');
  expect(texts).toContain('Đúng sở thích');

  const closeScoreBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Đóng');
  await ReactTestRenderer.act(async () => {
    closeScoreBtn?.props.onPress();
  });

  const saveFooterBtn = findPressableByText(tree, 'Lưu quà');
  await ReactTestRenderer.act(async () => {
    saveFooterBtn?.props.onPress();
  });
  expect(getAllTexts(tree)).toContain('Lưu món quà này');

  const wlOption = findPressableByText(tree, 'Wishlist của tôi');
  expect(wlOption).toBeDefined();
  await ReactTestRenderer.act(async () => {
    wlOption.props.onPress();
  });

  const confirmSaveBtn = tree.root
    .findAllByType(Button)
    .find(b => b.props.label === 'Lưu lại');
  await ReactTestRenderer.act(async () => {
    await confirmSaveBtn?.props.onPress();
  });

  texts = getAllTexts(tree);
  expect(texts).toContain('✓ Đã lưu vào Wishlist của tôi');
  expect(texts).toContain('Hoàn tác');

  await ReactTestRenderer.act(async () => {
    tree.unmount();
  });
});
