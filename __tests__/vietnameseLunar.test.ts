import {
  convertLunarToSolar,
  convertSolarToLunar,
  getCanChiYear,
  getLunarMonthDays,
  getLunarMonthLabel,
  getLunarShortMonth,
  getSolarMonthDays,
} from '@/utils/vietnameseLunar';

describe('vietnameseLunar', () => {
  it('quy đổi chính xác các mốc Tết và Trung Thu Việt Nam (UTC+7)', () => {
    expect(convertSolarToLunar(29, 1, 2025)).toEqual({
      day: 1,
      month: 1,
      year: 2025,
      isLeap: false,
    });
    expect(convertSolarToLunar(16, 2, 2026)).toEqual({
      day: 29,
      month: 12,
      year: 2025,
      isLeap: false,
    });
    expect(convertSolarToLunar(17, 2, 2026)).toEqual({
      day: 1,
      month: 1,
      year: 2026,
      isLeap: false,
    });
    expect(convertSolarToLunar(25, 9, 2026)).toEqual({
      day: 15,
      month: 8,
      year: 2026,
      isLeap: false,
    });
  });

  it('xử lý chính xác tháng nhuận năm 2025 Ất Tỵ và năm 2033 tháng 11 nhuận', () => {
    expect(convertSolarToLunar(25, 7, 2025)).toEqual({
      day: 1,
      month: 6,
      year: 2025,
      isLeap: true,
    });
    expect(convertLunarToSolar(1, 6, 2025, true)).toEqual({
      day: 25,
      month: 7,
      year: 2025,
    });
    expect(getLunarMonthDays(6, 2025, false)).toBe(30);
    expect(getLunarMonthDays(6, 2025, true)).toBe(29);

    const leap11 = convertLunarToSolar(1, 11, 2033, true);
    expect(convertSolarToLunar(leap11.day, leap11.month, leap11.year)).toEqual({
      day: 1,
      month: 11,
      year: 2033,
      isLeap: true,
    });
  });

  it('chuyển đổi hai chiều nhất quán cho toàn bộ 365 ngày năm 2025 và 2026', () => {
    for (const year of [2025, 2026]) {
      for (let month = 1; month <= 12; month++) {
        const days = getSolarMonthDays(month, year);
        for (let day = 1; day <= days; day++) {
          const lunar = convertSolarToLunar(day, month, year);
          const back = convertLunarToSolar(
            lunar.day,
            lunar.month,
            lunar.year,
            lunar.isLeap,
          );
          expect(back).toEqual({ day, month, year });
        }
      }
    }
  });

  it('tính đúng số ngày tháng Dương lịch và nhãn Can Chi', () => {
    expect(getSolarMonthDays(2, 2024)).toBe(29);
    expect(getSolarMonthDays(2, 2025)).toBe(28);
    expect(getCanChiYear(2025)).toBe('Ất Tỵ');
    expect(getCanChiYear(2026)).toBe('Bính Ngọ');
    expect(getLunarMonthLabel(1)).toBe('Tháng Giêng');
    expect(getLunarMonthLabel(12)).toBe('Tháng Chạp');
    expect(getLunarShortMonth(1)).toBe('Giêng');
    expect(getLunarShortMonth(12)).toBe('Chạp');
  });
});
