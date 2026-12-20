export const viewport = {
  width: 390,
  height: 844,
  compact: 360,
  tablet: 768,
} as const;

export const safeArea = {
  top: 47,
  bottom: 34,
} as const;

export const layout = {
  screenGutter: 16,
  gridGap: 12,
} as const;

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
  controlSm: 36,
  controlMd: 46,
  controlLg: 52,
  touchTarget: 44,
  touchMin: 44,
  touchChip: 38,
  touchInput: 52,
  touchCtaPrimary: 52,
  touchTabbar: 64,
  touchFabCenter: 56,
  fabSize: 52,
  tabBarHeight: 62,
  tabBarWidth: 358,
  tabBarNotchPaddingTop: 16,
  navCapsuleWidth390: 282,
  navCapsuleWidth360: 252,
  navCapsuleHeight: 64,
  navIslandGap: 12,
  navGigiOrbSize: 64,
  iconSm: 14,
  iconMd: 18,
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
  button: 14,
  buttonLg: 16,
  lg: 20,
  card: 20,
  xl: 24,
  hero: 24,
  modal: 24,
  sheet: 28,
  pill: 9999,
} as const;

export const borderWidth = {
  hairline: 1,
  active: 1.5,
  focus: 2,
} as const;

export const blur = {
  liquidGlass: 32,
  floatingBar: 24,
  floatingPill: 20,
  mediaPill: 18,
} as const;

export type IconSizeKey = keyof typeof iconSize;
export type Icon2DSizeKey = keyof typeof icon2dSize;
