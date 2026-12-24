import { calcSheetKbPad } from '@/components/organisms/Overlays';

const kb = (screenY: number, height: number) => ({
  screenX: 0,
  screenY,
  width: 390,
  height,
});

it('trả về 0 khi bàn phím không hiển thị', () => {
  expect(
    calcSheetKbPad({
      kb: null,
      layout: { y: 0, height: 844 },
      screenH: 844,
      bottomInset: 24,
    }),
  ).toBe(0);
});

it('đẩy BottomSheet lên đúng phía trên bàn phím trên Android edge-to-edge và statusBarTranslucent', () => {
  expect(
    calcSheetKbPad({
      kb: kb(544, 276),
      layout: { y: 0, height: 844 },
      screenH: 844,
      bottomInset: 24,
    }),
  ).toBe(300);

  expect(
    calcSheetKbPad({
      kb: kb(844, 276),
      layout: { y: 0, height: 844 },
      screenH: 844,
      bottomInset: 24,
    }),
  ).toBe(300);

  expect(
    calcSheetKbPad({
      kb: kb(544, 252),
      layout: { y: 0, height: 796 },
      screenH: 844,
      bottomInset: 48,
    }),
  ).toBe(252);
});

it('không cộng trùng khoảng trống nếu hệ điều hành đã tự thu nhỏ cửa sổ Modal', () => {
  expect(
    calcSheetKbPad({
      kb: kb(544, 252),
      layout: { y: 0, height: 544 },
      screenH: 844,
      bottomInset: 48,
    }),
  ).toBe(0);
});

it('tính đúng khoảng đệm trên iOS và khi layout chưa kịp đo', () => {
  expect(
    calcSheetKbPad({
      kb: kb(516, 336),
      layout: { y: 0, height: 852 },
      screenH: 852,
      bottomInset: 0,
    }),
  ).toBe(336);

  expect(
    calcSheetKbPad({
      kb: kb(544, 276),
      layout: null,
      screenH: 844,
      bottomInset: 24,
    }),
  ).toBe(300);
});
