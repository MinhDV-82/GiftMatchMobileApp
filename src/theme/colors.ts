/**
 * GiftMatch Mobile Design System v4.0 — Color Tokens
 * Rule: 90% Canvas Cream & Surface White / 8% Coral / 2% Accent Gold
 * Light Mode Only · WCAG 2.2 AA Checked
 */
export const colors = {
  // Brand & Interactive (Coral)
  primary: '#EF6B5B',
  primaryPressed: '#D95D4C',
  primaryText: '#B83B2D',
  primarySoft: '#FFF5F3',
  coral200: '#F2D8D2',
  coral300: '#F2C7BF',
  coral400: '#FF9486',
  coral500: '#EF6B5B',
  coral600: '#D95D4C',
  coral750: '#B83B2D',
  fabGradient: ['#FF8374', '#EF6B5B', '#DF5949'] as const,

  // Accent (Gift Coin · GiGi Ribbon · Lunar Calendar)
  coin: '#F2B544',
  coinSoft: '#FEF6E4',

  // Background & Surface (90% neutral base)
  canvas: '#FCF9F2',
  surface: '#FFFFFF',
  surfaceMuted: '#F5EFE6',
  cream150: '#EFEAE0',

  // Borders
  borderSubtle: '#ECE6DA',
  borderControl: '#DFD7CA',
  borderBrandSoft: '#F2D8D2',
  borderFocus: '#EF6B5B',

  // Text & Icons
  textPrimary: '#23272D',
  textSecondary: '#5F6670',
  textMuted: '#8C919C',
  textOnBrand: '#FFFFFF',
  iconPrimary: '#23272D',
  iconSecondary: '#5F6670',
  iconOnBrand: '#FFFFFF',

  // Semantic
  success: '#15803D',
  error: '#C23E24',
  errorSoft: '#FCE8E2',

  // Overlays
  scrim: 'rgba(35, 39, 45, 0.45)',
} as const;

export type ColorToken = keyof typeof colors;
