import { ViewStyle } from 'react-native';

/**
 * GiftMatch Mobile Design System v4.0 — Elevation & Glow
 */
export const shadows = {
  card: {
    shadowColor: '#23272D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 4,
  } satisfies ViewStyle,

  notchNav: {
    shadowColor: '#23272D',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  } satisfies ViewStyle,

  fabGlow: {
    shadowColor: '#EF6B5B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.42,
    shadowRadius: 22,
    elevation: 10,
  } satisfies ViewStyle,
} as const;
