import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  radius,
  shadows,
  sizing,
  spacing,
} from '../theme';
import { AppText } from './AppText';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'destructive';

export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

const TEXT_COLORS: Record<ButtonVariant, string> = {
  primary: colors.textOnBrand,
  secondary: colors.coral750,
  outline: colors.textPrimary,
  ghost: colors.textSecondary,
  destructive: colors.error,
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const textColor =
    disabled && variant === 'primary' ? colors.textMuted : TEXT_COLORS[variant];
  const textVariant = size === 'lg' ? 'titleNav' : size === 'sm' ? 'caption' : 'bodySemibold';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles[variant],
        variant === 'primary' && size === 'lg' && !isDisabled && shadows.fabGlow,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        disabled && variant === 'primary' && styles.primaryDisabled,
        pressed && !isDisabled && styles.pressed,
        pressed && !isDisabled && variant === 'primary' && styles.primaryPressed,
        style,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator size="small" color={textColor} /> : leftIcon}
      <AppText variant={textVariant} color={textColor} numberOfLines={1}>
        {label}
      </AppText>
      {!loading ? rightIcon : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: sizing.touchTarget,
  },
  fullWidth: {
    width: '100%',
  },
  pressed: {
    transform: [{ scale: 0.97 }],
    opacity: 0.92,
  },
  primaryPressed: {
    backgroundColor: colors.primaryPressed,
  },
  disabled: {
    opacity: 0.65,
  },
  primaryDisabled: {
    backgroundColor: colors.cream150,
    opacity: 1,
  },
});

const sizeStyles = StyleSheet.create({
  sm: {
    height: sizing.buttonSm,
    paddingHorizontal: spacing[14],
    borderRadius: radius.sm,
    gap: spacing[6],
  },
  md: {
    height: sizing.buttonMd,
    paddingHorizontal: spacing[20],
    borderRadius: radius.button,
    gap: spacing[8],
  },
  lg: {
    height: sizing.buttonLg,
    paddingHorizontal: spacing[24],
    borderRadius: radius.buttonLg,
    gap: spacing[8],
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.primarySoft,
  },
  outline: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  destructive: {
    backgroundColor: colors.errorSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.coral300,
  },
});
