import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { borderWidth, colors, radius, spacing } from '../theme';
import { AppText } from './AppText';

export type BadgeTone = 'brand' | 'coin' | 'success' | 'error' | 'muted';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, tone = 'brand', style }: BadgeProps) {
  const toneStyle = toneStyles[tone];
  const textColor = toneTextColors[tone];

  return (
    <View style={[styles.base, toneStyle, style]}>
      <AppText variant="micro" color={textColor} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const toneTextColors: Record<BadgeTone, string> = {
  brand: colors.coral750,
  coin: colors.textPrimary,
  success: colors.success,
  error: colors.error,
  muted: colors.textSecondary,
};

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
    borderWidth: borderWidth.hairline,
  },
});

const toneStyles = StyleSheet.create({
  brand: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  coin: {
    backgroundColor: colors.coinSoft,
    borderColor: colors.coin,
  },
  success: {
    backgroundColor: '#ECFDF3',
    borderColor: '#BBF7D0',
  },
  error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.coral300,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSubtle,
  },
});
