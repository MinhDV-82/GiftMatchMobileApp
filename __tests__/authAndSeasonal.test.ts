import {
  authError,
  emailIsValid,
  resetError,
  waitSeconds,
  waitText,
} from '@/screens/auth/authFlow';
import { getAutoThemeId } from '@/theme/seasonal';

describe('authFlow helpers', () => {
  it('kiểm tra định dạng email và trích xuất lỗi xác thực', () => {
    expect(emailIsValid('lan@giftmatch.io.vn')).toBe(true);
    expect(emailIsValid('  user+1@gmail.com  ')).toBe(true);
    expect(emailIsValid('invalid-email')).toBe(false);
    expect(emailIsValid('user@')).toBe(false);

    expect(
      authError({
        status: 422,
        errorCode: 'VALIDATION',
        message: 'Lỗi chung',
        errors: { email: 'Email đã tồn tại' },
      }),
    ).toBe('Email đã tồn tại');
  });

  it('tính thời gian chờ và thông báo lỗi đặt lại mật khẩu', () => {
    const rateErr = {
      status: 429,
      errorCode: 'PASSWORD_RESET_TOO_MANY_REQUESTS',
      message: 'Too many requests',
      details: { retryAfterSeconds: 120 },
    };
    expect(waitSeconds(rateErr, 60)).toBe(120);
    expect(waitText(rateErr, 60)).toBe('2 phút');
    expect(waitText({ status: 429, errorCode: 'X', message: '' }, 45)).toBe(
      '45 giây',
    );
    expect(resetError(rateErr, 'Fallback')).toContain('2 phút');
    expect(
      resetError(
        { status: 0, errorCode: 'NETWORK', message: '' },
        'Fallback',
      ),
    ).toContain('Không có kết nối mạng');
  });
});

describe('seasonal theme auto-detection', () => {
  it('tự động chọn đúng giao diện theo từng mùa lễ Việt Nam', () => {
    expect(getAutoThemeId(new Date(2026, 11, 24))).toBe('christmas');
    expect(getAutoThemeId(new Date(2026, 1, 17))).toBe('tet');
    expect(getAutoThemeId(new Date(2026, 8, 25))).toBe('mid_autumn');
    expect(getAutoThemeId(new Date(2026, 10, 20))).toBe('teachers_day');
    expect(getAutoThemeId(new Date(2026, 2, 8))).toBe('womens_day');
    expect(getAutoThemeId(new Date(2026, 9, 20))).toBe('womens_day');
    expect(getAutoThemeId(new Date(2026, 5, 15))).toBe('default');
  });
});
