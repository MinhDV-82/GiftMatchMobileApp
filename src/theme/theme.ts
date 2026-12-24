import { Platform, StyleSheet, type TextStyle, type ViewStyle } from 'react-native';
import { colors } from './colors';

export const spacing = {
  2: 2,
  4: 4,
  6: 6,
  8: 8,
  10: 10,
  12: 12,
  14: 14,
  16: 16,
  20: 20,
  24: 24,
  32: 32,
  40: 40,
  48: 48,
  md: 12,
  screenMargin: 16,
  cardPad: 16,
  modalPad: 20,
} as const;

export const sizing = {
  controlSm: 36,
  controlMd: 46,
  controlLg: 52,
  touchTarget: 44,
  fabSize: 52,
  tabBarHeight: 62,
  tabBarNotchPaddingTop: 16,
  iconTab: 20,
  iconFab: 24,
} as const;

export const iconSize = {
  xs: 14,
  sm: 18,
  md: 20,
  lg: 24,
} as const;

export const icon2dSize = {
  sm: 34,
  md: 44,
  mdPlus: 52,
  lg: 56,
  hero: 108,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  buttonLg: 16,
  card: 20,
  modal: 24,
  sheet: 28,
  pill: 9999,
} as const;

export const borderWidth = {
  hairline: 1,
  active: 1.5,
  focus: 2,
} as const;

export const fontFamily = {
  regular: Platform.select({
    ios: 'BeVietnamPro-Regular',
    android: 'BeVietnamPro-Regular',
    default: 'Be Vietnam Pro',
  }),
  medium: Platform.select({
    ios: 'BeVietnamPro-Medium',
    android: 'BeVietnamPro-Medium',
    default: 'Be Vietnam Pro',
  }),
  semibold: Platform.select({
    ios: 'BeVietnamPro-SemiBold',
    android: 'BeVietnamPro-SemiBold',
    default: 'Be Vietnam Pro',
  }),
} as const;

export const typography = {
  displayHero: {
    fontFamily: fontFamily.semibold,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  h1Screen: {
    fontFamily: fontFamily.semibold,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  h2Section: {
    fontFamily: fontFamily.semibold,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  titleCard: {
    fontFamily: fontFamily.semibold,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600',
    letterSpacing: -0.1,
  },
  titleNav: {
    fontFamily: fontFamily.semibold,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  bodyMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  bodySemibold: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  bodyCompact: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
  },
  bodyCompactMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
  },
  caption: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
  },
  micro: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  tabLabel: {
    fontFamily: fontFamily.medium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500',
  },
  tabLabelActive: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
  },
} satisfies Record<string, TextStyle>;

export const tabularNums: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export const shadows = {
  splashBubble:
    Platform.OS === 'android' && Platform.Version < 28
      ? { elevation: 10 }
      : { boxShadow: `0px 12px 26px ${colors.primary}6B` },
  subtle: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  } satisfies ViewStyle,
  card: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  } satisfies ViewStyle,
  notchNav: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  } satisfies ViewStyle,
  modal: {
    shadowColor: colors.textPrimary,
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.24,
    shadowRadius: 48,
    elevation: 16,
  } satisfies ViewStyle,
  fabGlow: {
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.42,
    shadowRadius: 22,
    elevation: 10,
  } satisfies ViewStyle,
} as const;

export const componentTokens = {
  recipient: {
    avatar: 42,
    fieldHeight: 42,
    quotaSize: 54,
    avatarRadius: 13,
    cardRadius: 22,
    tagHeight: 22,
    chipHeight: 28,
    searchHeight: 38,
    inputRadius: 12,
    addSize: 30,
    addRadius: 18,
    toggleWidth: 34,
    noteHeight: 58,
    modalWidth: 324,
  },
  auth: {
    titleSize: 21,
    fieldHeight: 42,
    buttonHeight: 50,
    otpHeight: 54,
    modalWidth: 324,
    markRadius: 15,
    largeMarkRadius: 18,
    checkSize: 18,
  },
  paginationDots: {
    size: 7,
    activeWidth: 22,
  },
  onboarding: {
    imageWidth: 342,
    imageHeight: 280,
    textWidth: 336,
    titleSize: 21,
    tracking: -0.525,
  },
  button: {
    primaryBg: colors.primary,
    primaryBgPressed: colors.primaryPressed,
    primaryText: colors.textOnPrimary,
    secondaryBg: colors.primarySoft,
    secondaryText: colors.textBrand,
    heightSm: sizing.controlSm,
    heightMd: sizing.controlMd,
    heightLg: sizing.controlLg,
    radius: radius.md,
  },
  input: {
    bg: colors.surfaceSubtle,
    border: colors.borderSubtle,
    borderFocus: colors.borderPrimary,
    borderError: colors.borderError,
    height: sizing.controlMd,
    radius: radius.md,
  },
  chip: {
    bgDefault: colors.surface,
    bgSelected: colors.primarySoft,
  },
  card: {
    bg: colors.surface,
    border: colors.borderSubtle,
    radius: radius.card,
  },
  navbarNotch: {
    fabBg: colors.primary,
    tabActive: colors.textBrand,
    tabInactive: colors.textSecondary,
    barHeight: sizing.tabBarHeight,
    fabSize: sizing.fabSize,
  },
  modal: {
    bg: colors.surface,
    scrim: colors.modalScrim,
    radius: radius.modal,
  },
  sheet: {
    radius: radius.sheet,
  },
} as const;

export const baseStyles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  screenCanvas: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export const defaultHitSlop = {
  top: 8,
  bottom: 8,
  left: 8,
  right: 8,
} as const;

export type TypographyVariant = keyof typeof typography;
export type IconSizeKey = keyof typeof iconSize;
export type Icon2DSizeKey = keyof typeof icon2dSize;
