import {
  calcDaysLeft,
  checkPwRules,
  fmtDateVi,
  fmtDaysLeft,
  fmtVnd,
  parseApiErr,
} from '@/utils/format';

describe('format utils', () => {
  it('định dạng tiền Việt chính xác với số hợp lệ và biên', () => {
    expect(fmtVnd(350000)).toBe('350.000₫');
    expect(fmtVnd(0)).toBe('0₫');
    expect(fmtVnd(-50000)).toBe('-50.000₫');
    expect(fmtVnd(null)).toBe('0₫');
    expect(fmtVnd(Number.NaN)).toBe('0₫');
  });

  it('hiển thị số ngày còn lại không còn chuỗi Còn 0 ngày', () => {
    expect(fmtDaysLeft(0)).toBe('Hôm nay');
    expect(fmtDaysLeft(-3)).toBe('Hôm nay');
    expect(fmtDaysLeft(Number.NaN)).toBe('Hôm nay');
    expect(fmtDaysLeft(5)).toBe('Còn 5 ngày');
  });

  it('parse ngày ISO date-only theo local timezone không bị lệch ngày', () => {
    expect(fmtDateVi('2026-12-24')).toBe('24/12/2026');
    expect(fmtDateVi('2026-01-05')).toBe('05/01/2026');
    expect(fmtDateVi('')).toBe('');

    const now = new Date();
    const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0',
    )}-${String(now.getDate()).padStart(2, '0')}`;
    expect(calcDaysLeft(todayIso)).toBe(0);
  });

  it('kiểm tra quy tắc mật khẩu', () => {
    expect(checkPwRules('abc12345').ok).toBe(true);
    expect(checkPwRules('short1').ok).toBe(false);
    expect(checkPwRules('onlyletters').ok).toBe(false);
    expect(checkPwRules('12345678').ok).toBe(false);
  });

  it('parseApiErr xử lý envelope NestJS, mảng rỗng và errorCode rỗng', () => {
    expect(parseApiErr({ message: [], errorCode: '   ' })).toEqual({
      status: 0,
      errorCode: 'UNKNOWN_ERROR',
      message: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
    });
    expect(
      parseApiErr({
        statusCode: 422,
        error: {
          errorCode: 'VALIDATION_ERROR',
          message: ['Email không hợp lệ', 'Thiếu mật khẩu'],
          details: { oldPassword: 'incorrectOldPassword' },
        },
      }),
    ).toEqual({
      status: 422,
      errorCode: 'VALIDATION_ERROR',
      message: 'Email không hợp lệ, Thiếu mật khẩu',
      details: { oldPassword: 'incorrectOldPassword' },
    });
  });
});
