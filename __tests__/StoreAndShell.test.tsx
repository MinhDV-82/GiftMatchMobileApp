import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { AppErrorBoundary, AppText, Button } from '@/components';
import { AuthProvider, UiProvider, useUi } from '@/context';
import {
  makeStore,
  resetAppStore,
  setEvents,
  setRecipients,
  setUnreadCount,
  setWalletInfo,
  setWishlistItems,
} from '@/store';

const SAFE_METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

test('Redux Toolkit 4 starter slices update and reset cleanly', () => {
  const s = makeStore();

  s.dispatch(
    setWalletInfo({
      availableCoin: 120,
      lockedCoin: 0,
      totalCoin: 120,
      currentStreak: 3,
      checkedInToday: false,
    }),
  );
  expect(s.getState().wallet.info?.availableCoin).toBe(120);

  s.dispatch(setRecipients([{ id: 1, name: 'Mẹ Lan', relationship: 'Mẹ' }]));
  expect(s.getState().recipients.list.length).toBe(1);

  s.dispatch(
    setWishlistItems([
      {
        id: 10,
        productId: 99,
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
    ]),
  );
  expect(s.getState().wishlist.items.length).toBe(1);

  s.dispatch(
    setEvents([
      {
        id: 5,
        title: 'Sinh nhật Mẹ',
        calendarType: 'LUNAR',
        day: 15,
        month: 8,
      },
    ]),
  );
  s.dispatch(setUnreadCount(2));
  expect(s.getState().events.list.length).toBe(1);
  expect(s.getState().events.unreadCount).toBe(2);

  s.dispatch(resetAppStore());
  expect(s.getState().wallet.info).toBeNull();
  expect(s.getState().recipients.list).toEqual([]);
  expect(s.getState().wishlist.items).toEqual([]);
  expect(s.getState().events.list).toEqual([]);
  expect(s.getState().events.unreadCount).toBe(0);
});

function BrokenChild({ crash }: { crash: boolean }) {
  if (crash) {
    throw new Error('render boom');
  }
  return <AppText>OK_VIEW</AppText>;
}

test('AppErrorBoundary catches render errors and recovers', async () => {
  const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(() => {
    tree = ReactTestRenderer.create(
      <AppErrorBoundary>
        <BrokenChild crash />
      </AppErrorBoundary>,
    );
  });

  const texts = tree.root
    .findAllByType(AppText)
    .map(n => String(n.props.children));
  expect(texts).toContain('Đã xảy ra sự cố hiển thị');
  errSpy.mockRestore();
});

function UiProbe() {
  const { showToast, requireAuth, openGigi } = useUi();
  return (
    <>
      <Button label="TOAST_BTN" onPress={() => showToast('Đã lưu mẫu')} />
      <Button label="AUTH_BTN" onPress={() => requireAuth('Đăng nhập nhé')} />
      <Button label="GIGI_BTN" onPress={() => openGigi()} />
    </>
  );
}

test('UiProvider shows toast, auth gate, and AI consent modal', async () => {
  const s = makeStore();
  let tree!: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <SafeAreaProvider initialMetrics={SAFE_METRICS}>
        <Provider store={s}>
          <AuthProvider>
            <UiProvider>
              <UiProbe />
            </UiProvider>
          </AuthProvider>
        </Provider>
      </SafeAreaProvider>,
    );
  });

  const btns = tree.root.findAllByType(Button);
  const toastBtn = btns.find(b => b.props.label === 'TOAST_BTN');
  const authBtn = btns.find(b => b.props.label === 'AUTH_BTN');
  const gigiBtn = btns.find(b => b.props.label === 'GIGI_BTN');

  await ReactTestRenderer.act(() => {
    toastBtn?.props.onPress();
  });
  let allTxt = tree.root
    .findAllByType(AppText)
    .map(n => String(n.props.children));
  expect(allTxt).toContain('Đã lưu mẫu');

  await ReactTestRenderer.act(() => {
    authBtn?.props.onPress();
  });
  allTxt = tree.root
    .findAllByType(AppText)
    .map(n => String(n.props.children));
  expect(allTxt).toContain('Cần đăng nhập');

  await ReactTestRenderer.act(() => {
    gigiBtn?.props.onPress();
  });
  allTxt = tree.root
    .findAllByType(AppText)
    .map(n => String(n.props.children));
  expect(allTxt).toContain('Trước khi trò chuyện cùng GiGi AI');

  await ReactTestRenderer.act(() => {
    tree.unmount();
  });
});
