import type { ImageSourcePropType } from 'react-native';
import { appImages } from '@/assets/images';
import { colors } from '@/theme/colors';

export type SeasonalThemeId =
  | 'default'
  | 'christmas'
  | 'tet'
  | 'mid_autumn'
  | 'teachers_day'
  | 'womens_day';

export type SeasonalThemePref = 'auto' | SeasonalThemeId;

export type ParticleKind = 'none' | 'snow' | 'petal' | 'star' | 'leaf' | 'rose';

export interface SeasonalChipItem {
  label: string;
  prompt: string;
}

export interface SeasonalTheme {
  id: SeasonalThemeId;
  name: string;
  desc: string;
  autoLabel: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  heroBg: string;
  heroBorder: string;
  scrimColor: string;
  badgeText: string;
  headline: string;
  searchPlaceholder: string;
  chips: readonly SeasonalChipItem[];
  banner: ImageSourcePropType | null;
  particleKind: ParticleKind;
  garlandSvg: string;
  quickIconSvg: string;
}

const TET_SOLAR_DATES: Record<number, [number, number]> = {
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
};

const MID_AUTUMN_SOLAR_DATES: Record<number, [number, number]> = {
  2026: [9, 25],
  2027: [9, 15],
  2028: [10, 3],
  2029: [9, 22],
  2030: [9, 12],
};

const GARLAND_SVGS: Record<SeasonalThemeId, string> = {
  default: '',
  christmas:
    '<svg viewBox="0 0 390 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 4 Q32 13 65 5 Q97 13 130 5 Q162 13 195 5 Q227 13 260 5 Q292 13 325 5 Q357 13 390 4" stroke="#1F4D36" stroke-width="1.8"/><circle cx="24" cy="11" r="3.6" fill="#EF4444"/><circle cx="54" cy="10" r="3.6" fill="#F59E0B"/><circle cx="84" cy="10" r="3.6" fill="#10B981"/><circle cx="114" cy="11" r="3.6" fill="#3B82F6"/><circle cx="146" cy="10" r="3.6" fill="#EF4444"/><circle cx="176" cy="11" r="3.6" fill="#FBBF24"/><circle cx="208" cy="10" r="3.6" fill="#10B981"/><circle cx="240" cy="11" r="3.6" fill="#F97316"/><circle cx="272" cy="10" r="3.6" fill="#EF4444"/><circle cx="304" cy="11" r="3.6" fill="#FBBF24"/><circle cx="336" cy="10" r="3.6" fill="#10B981"/><circle cx="368" cy="11" r="3.6" fill="#3B82F6"/></svg>',
  tet:
    '<svg viewBox="0 0 390 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 4 Q48 11 97 5 Q146 11 195 5 Q244 11 292 5 Q341 11 390 4" stroke="#B91C1C" stroke-width="1.6"/><ellipse cx="36" cy="14" rx="5.5" ry="6.8" fill="#DC2626" stroke="#FBBF24" stroke-width="1.2"/><circle cx="96" cy="10" r="4" fill="#FBBF24"/><circle cx="150" cy="11" r="3.6" fill="#F59E0B"/><ellipse cx="195" cy="14" rx="5.5" ry="6.8" fill="#DC2626" stroke="#FBBF24" stroke-width="1.2"/><circle cx="244" cy="11" r="4" fill="#FBBF24"/><circle cx="298" cy="10" r="3.6" fill="#F59E0B"/><ellipse cx="354" cy="14" rx="5.5" ry="6.8" fill="#DC2626" stroke="#FBBF24" stroke-width="1.2"/></svg>',
  mid_autumn:
    '<svg viewBox="0 0 390 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 4 Q65 12 130 5 Q195 12 260 5 Q325 12 390 4" stroke="#4338CA" stroke-width="1.6"/><ellipse cx="42" cy="14" rx="5" ry="6.5" fill="#EA580C" stroke="#FDE047" stroke-width="1.2"/><polygon points="112,7 114,12 119,12 115,15 116,20 112,17 108,20 109,15 105,12 110,12" fill="#FACC15"/><ellipse cx="195" cy="14" rx="5" ry="6.5" fill="#F59E0B" stroke="#FEF08A" stroke-width="1.2"/><polygon points="278,7 280,12 285,12 281,15 282,20 278,17 274,20 275,15 271,12 276,12" fill="#FACC15"/><ellipse cx="348" cy="14" rx="5" ry="6.5" fill="#EA580C" stroke="#FDE047" stroke-width="1.2"/></svg>',
  teachers_day:
    '<svg viewBox="0 0 390 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 4 Q65 12 130 5 Q195 12 260 5 Q325 12 390 4" stroke="#1E6348" stroke-width="1.6"/><circle cx="48" cy="12" r="4.5" fill="#F59E0B"/><circle cx="48" cy="12" r="2" fill="#78350F"/><circle cx="130" cy="10" r="3.6" fill="#FBBF24"/><circle cx="195" cy="12" r="4.5" fill="#F59E0B"/><circle cx="195" cy="12" r="2" fill="#78350F"/><circle cx="260" cy="10" r="3.6" fill="#FBBF24"/><circle cx="342" cy="12" r="4.5" fill="#F59E0B"/><circle cx="342" cy="12" r="2" fill="#78350F"/></svg>',
  womens_day:
    '<svg viewBox="0 0 390 22" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 4 Q65 12 130 5 Q195 12 260 5 Q325 12 390 4" stroke="#BE185D" stroke-width="1.5"/><circle cx="46" cy="12" r="4.2" fill="#F472B6"/><circle cx="122" cy="10" r="3.5" fill="#FB7185"/><circle cx="195" cy="12" r="4.4" fill="#EC4899"/><circle cx="268" cy="10" r="3.5" fill="#FB7185"/><circle cx="344" cy="12" r="4.2" fill="#F472B6"/></svg>',
};

const QUICK_ICON_SVGS: Record<SeasonalThemeId, string> = {
  default:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" stroke="#EF6B5B" stroke-width="1.8" stroke-linejoin="round"/><path d="M18.5 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2z" fill="#EF6B5B"/></svg>',
  christmas:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 3L6.5 11H9.5L5.5 17H18.5L14.5 11H17.5L12 3Z" fill="#15803D" stroke="#166534" stroke-width="1.4" stroke-linejoin="round"/><rect x="10.5" y="17" width="3" height="3.5" rx="0.8" fill="#92400E"/><circle cx="12" cy="3" r="1.6" fill="#F59E0B"/></svg>',
  tet:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="7" r="3" fill="#F59E0B"/><circle cx="16.5" cy="10.5" r="3" fill="#F59E0B"/><circle cx="15" cy="15.5" r="3" fill="#F59E0B"/><circle cx="9" cy="15.5" r="3" fill="#F59E0B"/><circle cx="7.5" cy="10.5" r="3" fill="#F59E0B"/><circle cx="12" cy="12" r="2.2" fill="#DC2626"/></svg>',
  mid_autumn:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16.5 14.5A6.5 6.5 0 0 1 9.5 7.5a6.5 6.5 0 1 0 7 7z" fill="#F59E0B" stroke="#B45309" stroke-width="1.3"/><circle cx="16.5" cy="7" r="1.5" fill="#4338CA"/></svg>',
  teachers_day:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="12" cy="12" r="4.5" fill="#F59E0B" stroke="#1E6348" stroke-width="1.5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" stroke="#1E6348" stroke-width="1.5" stroke-linecap="round"/></svg>',
  womens_day:
    '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 20s-6.5-4.3-6.5-9.2A3.8 3.8 0 0 1 12 8.2a3.8 3.8 0 0 1 6.5 2.6C18.5 15.7 12 20 12 20z" fill="#EC4899" stroke="#BE185D" stroke-width="1.4" stroke-linejoin="round"/></svg>',
};

export const SEASONAL_THEMES: readonly SeasonalTheme[] = [
  {
    id: 'default',
    name: 'Mặc định',
    desc: 'Giao diện chuẩn GiftMatch',
    autoLabel: 'Giao diện chuẩn',
    accent: colors.primary,
    accentSoft: colors.primarySoft,
    accentBorder: colors.borderBrandSoft,
    heroBg: colors.primarySoft,
    heroBorder: colors.borderBrandSoft,
    scrimColor: '#23272D',
    badgeText: '✦ Trợ lý quà tặng GiGi',
    headline: 'Hôm nay chọn quà tặng ai?',
    searchPlaceholder: 'Tìm quà trong Kho quà...',
    chips: [
      { label: 'Sinh nhật', prompt: 'Gợi ý quà sinh nhật tinh tế' },
      { label: 'Tặng Mẹ', prompt: 'Gợi ý quà tặng Mẹ ý nghĩa' },
      { label: 'Biếu Sếp', prompt: 'Gợi ý quà biếu Sếp lịch sự' },
    ],
    banner: null,
    particleKind: 'none',
    garlandSvg: GARLAND_SVGS.default,
    quickIconSvg: QUICK_ICON_SVGS.default,
  },
  {
    id: 'christmas',
    name: 'Giáng sinh',
    desc: 'Cây thông, dây đèn, tuyết rơi',
    autoLabel: 'Noel 24/12',
    accent: '#C62828',
    accentSoft: '#FEF2F2',
    accentBorder: '#FECACA',
    heroBg: '#991B1B',
    heroBorder: '#DC2626',
    scrimColor: '#5B0F14',
    badgeText: '✦ Giáng sinh an lành · 24/12',
    headline: 'Hôm nay chọn quà Noel tặng ai?',
    searchPlaceholder: 'Tìm quà Giáng sinh...',
    chips: [
      { label: 'Quà Noel', prompt: 'Gợi ý quà Giáng sinh ấm áp' },
      { label: 'Tặng Mẹ', prompt: 'Gợi ý quà Giáng sinh tặng Mẹ' },
      { label: 'Biếu Sếp', prompt: 'Gợi ý quà Giáng sinh biếu Sếp' },
    ],
    banner: appImages.themeChristmas,
    particleKind: 'snow',
    garlandSvg: GARLAND_SVGS.christmas,
    quickIconSvg: QUICK_ICON_SVGS.christmas,
  },
  {
    id: 'tet',
    name: 'Tết Nguyên Đán',
    desc: 'Hoa mai, đèn lồng, bao lì xì',
    autoLabel: 'Tết Nguyên Đán',
    accent: '#D32F2F',
    accentSoft: '#FEF2F2',
    accentBorder: '#FDE68A',
    heroBg: '#B91C1C',
    heroBorder: '#F59E0B',
    scrimColor: '#6B1111',
    badgeText: '✦ Chúc mừng năm mới · Tết Nguyên Đán',
    headline: 'Hôm nay chọn quà Tết biếu ai?',
    searchPlaceholder: 'Tìm giỏ quà Tết trong Kho quà...',
    chips: [
      { label: 'Biếu Bố Mẹ', prompt: 'Gợi ý giỏ quà Tết biếu Bố Mẹ' },
      { label: 'Biếu Sếp', prompt: 'Gợi ý hộp quà Tết biếu Sếp sang trọng' },
      { label: 'Hộp quà Tết', prompt: 'Gợi ý hộp quà Tết truyền thống' },
    ],
    banner: appImages.themeTet,
    particleKind: 'petal',
    garlandSvg: GARLAND_SVGS.tet,
    quickIconSvg: QUICK_ICON_SVGS.tet,
  },
  {
    id: 'mid_autumn',
    name: 'Trung thu',
    desc: 'Trăng rằm, đèn ông sao',
    autoLabel: 'Trung thu 15/08 Âm',
    accent: '#3730A3',
    accentSoft: '#EEF2FF',
    accentBorder: '#C7D2FE',
    heroBg: '#2D2A6E',
    heroBorder: '#6366F1',
    scrimColor: '#16133B',
    badgeText: '✦ Đêm hội Trăng rằm · 15/08 Âm lịch',
    headline: 'Hôm nay chọn quà Trung thu?',
    searchPlaceholder: 'Tìm quà Trung thu trong Kho quà...',
    chips: [
      { label: 'Tặng Gia đình', prompt: 'Gợi ý quà Trung thu cho gia đình' },
      { label: 'Trà & Bánh', prompt: 'Gợi ý hộp trà và bánh Trung thu' },
      { label: 'Biếu Đối tác', prompt: 'Gợi ý quà Trung thu biếu đối tác' },
    ],
    banner: appImages.themeMidAutumn,
    particleKind: 'star',
    garlandSvg: GARLAND_SVGS.mid_autumn,
    quickIconSvg: QUICK_ICON_SVGS.mid_autumn,
  },
  {
    id: 'teachers_day',
    name: 'Nhà giáo VN 20/11',
    desc: 'Hoa hướng dương & tri ân',
    autoLabel: 'Nhà giáo 20/11',
    accent: '#1E6348',
    accentSoft: '#ECFDF5',
    accentBorder: '#A7F3D0',
    heroBg: '#1E6348',
    heroBorder: '#34D399',
    scrimColor: '#0F3828',
    badgeText: '✦ Tri ân Ngày Nhà giáo VN · 20/11',
    headline: 'Chọn quà tri ân thầy cô hôm nay?',
    searchPlaceholder: 'Tìm quà 20/11 trong Kho quà...',
    chips: [
      { label: 'Tặng Cô giáo', prompt: 'Gợi ý quà 20/11 tặng cô giáo' },
      { label: 'Tặng Thầy', prompt: 'Gợi ý quà 20/11 tặng thầy giáo' },
      { label: 'Bút & Sổ', prompt: 'Gợi ý bộ bút ký và sổ da tặng thầy cô' },
    ],
    banner: appImages.themeTeachersDay,
    particleKind: 'leaf',
    garlandSvg: GARLAND_SVGS.teachers_day,
    quickIconSvg: QUICK_ICON_SVGS.teachers_day,
  },
  {
    id: 'womens_day',
    name: 'Phụ nữ 8/3 & 20/10',
    desc: 'Hoa hồng, tulip & sắc hồng',
    autoLabel: 'Phụ nữ 8/3 & 20/10',
    accent: '#BE185D',
    accentSoft: '#FDF2F8',
    accentBorder: '#FBCFE8',
    heroBg: '#9D174D',
    heroBorder: '#F472B6',
    scrimColor: '#70163A',
    badgeText: '✦ Yêu thương phái đẹp · 8/3 & 20/10',
    headline: 'Chọn quà tặng người phụ nữ thương yêu?',
    searchPlaceholder: 'Tìm quà 8/3, 20/10 trong Kho quà...',
    chips: [
      { label: 'Tặng Mẹ', prompt: 'Gợi ý quà 8/3 và 20/10 tặng Mẹ' },
      { label: 'Người yêu', prompt: 'Gợi ý quà lãng mạn tặng người yêu' },
      { label: 'Đồng nghiệp', prompt: 'Gợi ý quà tinh tế tặng đồng nghiệp nữ' },
    ],
    banner: appImages.themeWomensDay,
    particleKind: 'rose',
    garlandSvg: GARLAND_SVGS.womens_day,
    quickIconSvg: QUICK_ICON_SVGS.womens_day,
  },
];

function diffDays(a: Date, b: Date): number {
  const d1 = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime();
  const d2 = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime();
  return Math.round((d2 - d1) / 86400000);
}

export function getAutoThemeId(now = new Date()): SeasonalThemeId {
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const d = now.getDate();

  if (m === 12 && d >= 10 && d <= 26) {
    return 'christmas';
  }

  const tetYears = [y, y + 1];
  for (const ty of tetYears) {
    const pair = TET_SOLAR_DATES[ty];
    if (pair) {
      const tetDate = new Date(ty, pair[0] - 1, pair[1]);
      const left = diffDays(now, tetDate);
      if (left <= 20 && left >= -10) {
        return 'tet';
      }
    }
  }

  const maPair = MID_AUTUMN_SOLAR_DATES[y];
  if (maPair) {
    const maDate = new Date(y, maPair[0] - 1, maPair[1]);
    const left = diffDays(now, maDate);
    if (left <= 14 && left >= -2) {
      return 'mid_autumn';
    }
  }

  if (m === 11 && d >= 10 && d <= 21) {
    return 'teachers_day';
  }

  if ((m === 3 && d >= 1 && d <= 9) || (m === 10 && d >= 12 && d <= 21)) {
    return 'womens_day';
  }

  return 'default';
}

export function getSeasonalTheme(id: SeasonalThemeId): SeasonalTheme {
  return (
    SEASONAL_THEMES.find(item => item.id === id) ?? SEASONAL_THEMES[0]
  );
}
