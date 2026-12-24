import {
  buildFallbackHolidays,
  fmtEventDate,
  fmtRemindLabel,
  getEventSolarParts,
  normHoliday,
  pad2,
  sortEvents,
} from '@/screens/events/eventHelpers';
import type { EventItem } from '@/types';

describe('eventHelpers', () => {
  it('sắp xếp sự kiện theo daysLeft tăng dần và đặt item thiếu daysLeft xuống cuối', () => {
    const list: EventItem[] = [
      {
        id: 1,
        title: 'Sự kiện chưa tính ngày',
        calendarType: 'SOLAR',
        eventDay: 10,
        eventMonth: 5,
      },
      {
        id: 2,
        title: 'Sinh nhật Mẹ',
        calendarType: 'LUNAR',
        eventDay: 15,
        eventMonth: 8,
        daysLeft: 3,
      },
      {
        id: 3,
        title: 'Kỷ niệm',
        calendarType: 'SOLAR',
        eventDay: 24,
        eventMonth: 12,
        daysLeft: 0,
      },
    ];
    expect(sortEvents(list).map(i => i.id)).toEqual([3, 2, 1]);
  });

  it('tách ngày dương lịch chuẩn local từ YYYY-MM-DD và định dạng ngày sự kiện', () => {
    const lunarEv: EventItem = {
      id: 10,
      title: 'Giỗ ông',
      calendarType: 'LUNAR',
      eventDay: 15,
      eventMonth: 8,
      nextOccurrenceSolar: '2026-09-25',
      daysLeft: 0,
    };
    expect(getEventSolarParts(lunarEv)).toEqual({
      day: 25,
      month: 9,
      year: 2026,
    });
    expect(fmtEventDate(lunarEv)).toBe('15/08 Âm lịch (25/09) · Hôm nay');
    expect(fmtRemindLabel([7, 3, 1])).toBe('Nhắc trước 7 · 3 · 1 ngày');
    expect(fmtRemindLabel([])).toBe('Nhắc trước 7 · 3 · 1 ngày');
    expect(pad2(5)).toBe('05');
  });

  it('chuẩn hóa dữ liệu ngày lễ từ backend và tạo fallback đầy đủ', () => {
    const hol = normHoliday(
      {
        key: 'xmas',
        title: 'Giáng sinh',
        calendarType: 'SOLAR',
        nextOccurrenceSolar: '2026-12-24',
        daysRemaining: 0,
      },
      0,
    );
    expect(hol).toEqual({
      id: 'xmas',
      title: 'Giáng sinh',
      day: 24,
      month: 12,
      year: 2026,
      dateLabel: '24/12 Dương lịch',
      daysLeft: 0,
    });

    const fallback = buildFallbackHolidays();
    expect(fallback.length).toBe(6);
    expect(fallback.every(h => typeof h.daysLeft === 'number' && h.daysLeft >= 0)).toBe(
      true,
    );
  });
});
