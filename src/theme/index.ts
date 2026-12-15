export { colors } from './colors';
export type { ColorToken } from './colors';
export { fontFamily, tabularNums, typography } from './typography';
export type { TypographyVariant } from './typography';
export { borderWidth, radius, sizing, spacing } from './spacing';
export { shadows } from './shadows';
export { baseStyles, defaultHitSlop } from './baseStyles';

import { baseStyles } from './baseStyles';
import { colors } from './colors';
import { shadows } from './shadows';
import { borderWidth, radius, sizing, spacing } from './spacing';
import { fontFamily, tabularNums, typography } from './typography';

export const theme = {
  colors,
  fontFamily,
  typography,
  tabularNums,
  spacing,
  sizing,
  radius,
  borderWidth,
  shadows,
  baseStyles,
} as const;
