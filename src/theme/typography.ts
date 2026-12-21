import { Platform, TextStyle } from 'react-native';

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
  bodyLarge: {
    fontFamily: fontFamily.regular,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400',
    letterSpacing: 0,
  },
  body: {
    fontFamily: fontFamily.regular,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodyMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
    letterSpacing: 0,
  },
  bodySemibold: {
    fontFamily: fontFamily.semibold,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
    letterSpacing: 0,
  },
  bodyCompact: {
    fontFamily: fontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '400',
    letterSpacing: 0,
  },
  bodyCompactMedium: {
    fontFamily: fontFamily.medium,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500',
    letterSpacing: 0,
  },
  caption: {
    fontFamily: fontFamily.medium,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '500',
    letterSpacing: 0,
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
    letterSpacing: 0,
  },
  tabLabelActive: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600',
    letterSpacing: 0,
  },
} satisfies Record<string, TextStyle>;

export const tabularNums: TextStyle = {
  fontVariant: ['tabular-nums'],
};

export type TypographyVariant = keyof typeof typography;
