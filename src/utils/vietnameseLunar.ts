export interface LunarDateParts {
  day: number;
  month: number;
  year: number;
  isLeap: boolean;
}

export interface SolarDateParts {
  day: number;
  month: number;
  year: number;
}

const TIMEZONE = 7.0;

const CAN = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
] as const;

const CHI = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
] as const;

export function jdn(day: number, month: number, year: number): number {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  let jd =
    day +
    Math.floor((153 * m + 2) / 5) +
    365 * y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) -
    32045;
  if (jd < 2299161) {
    jd =
      day +
      Math.floor((153 * m + 2) / 5) +
      365 * y +
      Math.floor(y / 4) -
      32083;
  }
  return jd;
}

export function jdToDate(jd: number): SolarDateParts {
  const a = jd + 32044;
  const b = Math.floor((4 * a + 3) / 146097);
  const c = a - Math.floor((146097 * b) / 4);
  const d = Math.floor((4 * c + 3) / 1461);
  const e = c - Math.floor((1461 * d) / 4);
  const m = Math.floor((5 * e + 2) / 153);
  const day = e - Math.floor((153 * m + 2) / 5) + 1;
  const month = m + 3 - 12 * Math.floor(m / 10);
  const year = 100 * b + d - 4800 + Math.floor(m / 10);
  return { day, month, year };
}

function getNewMoonDay(k: number, tz: number): number {
  const T = k / 1236.85;
  const T2 = T * T;
  const T3 = T2 * T;
  const dr = Math.PI / 180;
  let Jd1 = 2415020.75933 + 29.53058868 * k + 0.0001178 * T2 - 0.000000155 * T3;
  Jd1 += 0.00033 * Math.sin((166.56 + 132.87 * T - 0.009173 * T2) * dr);
  const M = 359.2242 + 29.10535608 * k - 0.0000333 * T2 - 0.00000347 * T3;
  const Mpr = 306.0253 + 385.81691806 * k + 0.0107306 * T2 + 0.00001236 * T3;
  const F = 21.2964 + 390.67050646 * k - 0.0016528 * T2 - 0.00000239 * T3;
  let C1 =
    (0.1734 - 0.000393 * T) * Math.sin(M * dr) + 0.0021 * Math.sin(2 * dr * M);
  C1 -= 0.4068 * Math.sin(Mpr * dr) + 0.0161 * Math.sin(2 * dr * Mpr);
  C1 -= 0.0004 * Math.sin(3 * dr * Mpr);
  C1 += 0.0104 * Math.sin(2 * dr * F) - 0.0051 * Math.sin((M + Mpr) * dr);
  C1 -= 0.0074 * Math.sin((M - Mpr) * dr) + 0.0004 * Math.sin((2 * F + M) * dr);
  C1 -=
    0.0004 * Math.sin((2 * F - M) * dr) - 0.0006 * Math.sin((2 * F + Mpr) * dr);
  C1 +=
    0.001 * Math.sin((2 * F - Mpr) * dr) +
    0.0005 * Math.sin((2 * Mpr + M) * dr);
  const deltat =
    T < -4
      ? (102.0 + 102.0 * T + 25.3 * T2) / 86400
      : -0.000075 + 0.0000297 * T + 0.000024 * T2 - 0.0000002 * T3;
  const Jd = Jd1 + C1 - deltat;
  return Math.floor(Jd + 0.5 + tz / 24);
}

function getSunLongitude(jdnDay: number, tz: number): number {
  const T = (jdnDay - 0.5 - tz / 24 - 2451545.0) / 36525;
  const T2 = T * T;
  const dr = Math.PI / 180;
  const L0 = 280.46645 + 36000.76983 * T + 0.0003032 * T2;
  const M = 357.5291 + 35999.0503 * T - 0.0001559 * T2 - 0.00000048 * T * T2;
  const C =
    (1.9146 - 0.004817 * T - 0.000014 * T2) * Math.sin(dr * M) +
    (0.019993 - 0.000101 * T) * Math.sin(dr * 2 * M) +
    0.00029 * Math.sin(dr * 3 * M);
  let theta = (L0 + C) * dr;
  theta -= Math.PI * 2 * Math.floor(theta / (Math.PI * 2));
  return Math.floor((theta / Math.PI) * 6);
}

function getLunarMonth11(year: number, tz: number): number {
  const off = jdn(31, 12, year) - 2415021;
  const k = Math.floor(off / 29.530588853);
  let nm = getNewMoonDay(k, tz);
  const sunLong = getSunLongitude(nm, tz);
  if (sunLong >= 9) {
    nm = getNewMoonDay(k - 1, tz);
  }
  return nm;
}

function getLeapMonthOffset(a11: number, tz: number): number {
  const k = Math.floor((a11 - 2415021.076998695) / 29.530588853 + 0.5);
  let last = 0;
  let i = 1;
  let arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  do {
    last = arc;
    i += 1;
    arc = getSunLongitude(getNewMoonDay(k + i, tz), tz);
  } while (arc !== last && i < 14);
  return i - 1;
}

export function convertSolarToLunar(
  solarDay: number,
  solarMonth: number,
  solarYear: number,
): LunarDateParts {
  const dayNumber = jdn(solarDay, solarMonth, solarYear);
  const k = Math.floor((dayNumber - 2415021.076998695) / 29.530588853);
  let monthStart = getNewMoonDay(k + 1, TIMEZONE);
  if (monthStart > dayNumber) {
    monthStart = getNewMoonDay(k, TIMEZONE);
  }
  let a11 = getLunarMonth11(solarYear, TIMEZONE);
  let b11 = a11;
  let lunarYear = solarYear;
  if (a11 >= monthStart) {
    lunarYear = solarYear;
    a11 = getLunarMonth11(solarYear - 1, TIMEZONE);
  } else {
    lunarYear = solarYear + 1;
    b11 = getLunarMonth11(solarYear + 1, TIMEZONE);
  }
  const lunarDay = dayNumber - monthStart + 1;
  const diff = Math.floor((monthStart - a11) / 29);
  let lunarLeap = false;
  let lunarMonth = diff + 11;
  if (b11 - a11 > 365) {
    const leapMonthDiff = getLeapMonthOffset(a11, TIMEZONE);
    if (diff >= leapMonthDiff) {
      lunarMonth = diff + 10;
      if (diff === leapMonthDiff) {
        lunarLeap = true;
      }
    }
  }
  if (lunarMonth > 12) {
    lunarMonth -= 12;
  }
  if (lunarMonth >= 11 && diff < 4) {
    lunarYear -= 1;
  }
  return {
    day: lunarDay,
    month: lunarMonth,
    year: lunarYear,
    isLeap: lunarLeap,
  };
}

export function convertLunarToSolar(
  lunarDay: number,
  lunarMonth: number,
  lunarYear: number,
  isLeap = false,
): SolarDateParts {
  const a11 =
    lunarMonth < 11
      ? getLunarMonth11(lunarYear - 1, TIMEZONE)
      : getLunarMonth11(lunarYear, TIMEZONE);
  const b11 =
    lunarMonth < 11
      ? getLunarMonth11(lunarYear, TIMEZONE)
      : getLunarMonth11(lunarYear + 1, TIMEZONE);
  const k = Math.floor(0.5 + (a11 - 2415021.076998695) / 29.530588853);
  let off = lunarMonth - 11;
  if (off < 0) {
    off += 12;
  }
  if (b11 - a11 > 365) {
    const leapOff = getLeapMonthOffset(a11, TIMEZONE);
    let leapMonth = leapOff - 2;
    if (leapMonth <= 0) {
      leapMonth += 12;
    }
    if (isLeap && lunarMonth === leapMonth) {
      off = leapOff;
    } else if (off >= leapOff) {
      off += 1;
    }
  }
  const monthStart = getNewMoonDay(k + off, TIMEZONE);
  return jdToDate(monthStart + lunarDay - 1);
}

export function getSolarMonthDays(month: number, year: number): number {
  return new Date(year, month, 0).getDate();
}

export function getLunarMonthDays(
  lunarMonth: number,
  lunarYear: number,
  isLeap = false,
): number {
  const day30 = convertLunarToSolar(30, lunarMonth, lunarYear, isLeap);
  const back = convertSolarToLunar(day30.day, day30.month, day30.year);
  return back.day === 30 && back.month === lunarMonth && back.isLeap === isLeap
    ? 30
    : 29;
}

export function getCanChiYear(year: number): string {
  const can = CAN[((year + 6) % 10 + 10) % 10];
  const chi = CHI[((year + 8) % 12 + 12) % 12];
  return `${can} ${chi}`;
}

export function getLunarMonthLabel(month: number): string {
  if (month === 1) {
    return 'Tháng Giêng';
  }
  if (month === 12) {
    return 'Tháng Chạp';
  }
  return `Tháng ${month}`;
}

export function getLunarShortMonth(month: number): string {
  if (month === 1) {
    return 'Giêng';
  }
  if (month === 12) {
    return 'Chạp';
  }
  return `T${month}`;
}
