import { Platform, type ViewStyle } from 'react-native';
import { colors } from './colors';

export const shadows = {
  splashBubble:
    Platform.OS === 'android' && Platform.Version < 28
      ? { elevation: 10 }
      : { boxShadow: `0px 12px 26px ${colors.primary}6B` },

  subtle: {
    shadowColor: '#23272D',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  } satisfies ViewStyle,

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

  modal: {
    shadowColor: '#23272D',
    shadowOffset: { width: 0, height: 24 },
    shadowOpacity: 0.24,
    shadowRadius: 48,
    elevation: 16,
  } satisfies ViewStyle,

  fabGlow: {
    shadowColor: '#EF6B5B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.42,
    shadowRadius: 22,
    elevation: 10,
  } satisfies ViewStyle,

  mediaPill: {
    shadowColor: '#23272D',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  } satisfies ViewStyle,
} as const;
