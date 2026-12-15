/**
 * GiftMatch Mobile Design System v4.0 — Spacing, Sizing, Radius & Borders
 * Base 4pt / 8pt grid
 */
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
  48: 48,

  // Semantic aliases
  xs: 4,
  sm: 8,
  md: 12,
  screenMargin: 16,
  cardPad: 16,
  modalPad: 20,
  hero: 24,
  sectionGap: 32,
  safeBottom: 48,
} as const;

export const sizing = {
  buttonSm: 36,
  buttonMd: 46,
  buttonLg: 52,
  touchTarget: 44,
  fabSize: 52,
  tabBarHeight: 62,
  tabBarNotchPaddingTop: 16,
  iconSm: 14,
  iconMd: 18,
  iconTab: 20,
  iconFab: 24,
} as const;

export const radius = {
  xs: 6,
  sm: 10,
  md: 14,
  button: 14,
  buttonLg: 16,
  lg: 20,
  card: 20,
  xl: 24,
  sheet: 28,
  pill: 9999,
} as const;

export const borderWidth = {
  hairline: 1,
  focus: 2,
} as const;
