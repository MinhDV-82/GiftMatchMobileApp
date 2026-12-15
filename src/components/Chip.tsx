import React from 'react';
import { Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { borderWidth, colors, radius, spacing } from '../theme';
import { AppText } from './AppText';

export type ChipVariant =
  | 'filter'
  | 'quickPick'
  | 'recipient'
  | 'addAction'
  | 'criteria';

export interface ChipProps {
  label: string;
  variant?: ChipVariant;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  variant = 'filter',
  selected = false,
  onPress,
  leftIcon,
  style,
}: ChipProps) {
  const isDashed = variant === 'addAction';
  const isCriteria = variant === 'criteria';
  const isInk = selected && variant === 'recipient';

  const containerVariantStyle = isDashed
    ? styles.dashed
    : isInk
    ? styles.selectedInk
    : selected
    ? styles.selectedCoral
    : styles.unselected;

  const textColor = isInk
    ? 'textOnBrand'
    : selected || isDashed
    ? 'coral750'
    : 'textPrimary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        isCriteria ? styles.compact : styles.regular,
        containerVariantStyle,
        pressed && styles.pressed,
        style,
      ]}
    >
      {leftIcon}
      <AppText
        variant={isCriteria ? 'caption' : 'bodyCompactMedium'}
        color={textColor}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    gap: spacing[6],
  },
  regular: {
    height: 40,
    paddingHorizontal: spacing[14],
  },
  compact: {
    height: 32,
    paddingHorizontal: spacing[12],
  },
  unselected: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
  },
  selectedCoral: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  selectedInk: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  dashed: {
    backgroundColor: 'transparent',
    borderColor: colors.coral300,
    borderStyle: 'dashed',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
