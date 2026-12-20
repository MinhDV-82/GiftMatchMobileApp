import { StyleSheet } from 'react-native';
import { colors } from './colors';
import { shadows } from './shadows';
import { borderWidth, radius, spacing } from './spacing';

export const baseStyles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  screenCanvas: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  screenContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing.md,
    paddingBottom: spacing.safeBottom + spacing.sectionGap,
    gap: spacing.md,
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
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing.cardPad,
    ...shadows.card,
  },
  cardSubtle: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing.cardPad,
  },
  cardMuted: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing.cardPad,
  },
  hairlineDivider: {
    height: borderWidth.hairline,
    backgroundColor: colors.borderSubtle,
    width: '100%',
  },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing[4],
  },
});

export const defaultHitSlop = {
  top: 8,
  bottom: 8,
  left: 8,
  right: 8,
} as const;
