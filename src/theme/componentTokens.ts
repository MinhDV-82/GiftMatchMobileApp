import { colors } from './colors';
import { radius, sizing } from './spacing';

export const componentTokens = {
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
    textSelected: colors.textBrand,
  },
  card: {
    bg: colors.surface,
    border: colors.borderSubtle,
    radius: radius.card,
  },
  navbarNotch: {
    barBg: colors.surface,
    barBorder: colors.borderSubtle,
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
