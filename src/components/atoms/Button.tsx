import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { SvgXml } from 'react-native-svg';
import { UIconName } from '@/assets/icons/iconSvgs';
import { tabIconSvgs } from '@/assets/icons/tabIcons';
import {
  borderWidth,
  colors,
  ColorToken,
  componentTokens,
  defaultHitSlop,
  radius,
  shadows,
  sizing,
  spacing,
  type TypographyVariant,
} from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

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
  primary: componentTokens.button.primaryText,
  secondary: componentTokens.button.secondaryText,
  outline: colors.textPrimary,
  ghost: colors.textSecondary,
  destructive: colors.textError,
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
  const isDis = disabled || loading;
  const txtClr =
    isDis && variant === 'primary' ? colors.textMuted : TEXT_COLORS[variant];
  const txtVar =
    size === 'lg' ? 'titleNav' : size === 'sm' ? 'caption' : 'bodySemibold';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDis, busy: loading }}
      disabled={isDis}
      style={({ pressed }) => [
        styles.base,
        sizeStyles[size],
        variantStyles[variant],
        variant === 'primary' && size === 'lg' && !isDis && shadows.fabGlow,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        disabled && variant === 'primary' && styles.primaryDisabled,
        pressed && !isDis && styles.pressed,
        pressed && !isDis && variant === 'primary' && styles.primaryPressed,
        style,
      ]}
      {...rest}
    >
      {loading ? <ActivityIndicator size="small" color={txtClr} /> : leftIcon}
      <AppText variant={txtVar} color={txtClr} numberOfLines={1}>
        {label}
      </AppText>
      {!loading ? rightIcon : null}
    </Pressable>
  );
}

export type IconButtonShape = 'circle' | 'squircle';

export interface IconButtonProps extends Omit<PressableProps, 'style'> {
  icon: UIconName;
  shape?: IconButtonShape;
  active?: boolean;
  disabled?: boolean;
  size?: number;
  iconColor?: ColorToken | string;
  accessibilityLabel: string;
  style?: StyleProp<ViewStyle>;
}

export function IconButton({
  icon,
  shape = 'circle',
  active = false,
  disabled = false,
  size = sizing.controlSm,
  iconColor,
  accessibilityLabel,
  style,
  ...rest
}: IconButtonProps) {
  const clr = iconColor
    ? iconColor
    : disabled
    ? 'textMuted'
    : active
    ? 'textBrand'
    : 'iconPrimary';
  const boxStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: shape === 'circle' ? Math.round(size / 2) : radius.md,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      hitSlop={defaultHitSlop}
      style={({ pressed }) => [
        styles.iconBtnBase,
        boxStyle,
        active ? styles.iconBtnActive : styles.iconBtnDefault,
        disabled ? styles.disabled : undefined,
        pressed && !disabled ? styles.iconBtnPressed : undefined,
        style,
      ]}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size * 0.5)} color={clr} />
    </Pressable>
  );
}

export type TextLinkTone = 'brand' | 'muted';

export interface TextLinkProps extends Omit<PressableProps, 'style'> {
  textVariant?: TypographyVariant;
  label: string;
  tone?: TextLinkTone;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function TextLink({
  textVariant,
  label,
  tone = 'brand',
  disabled = false,
  style,
  ...rest
}: TextLinkProps) {
  const clr: ColorToken = tone === 'brand' ? 'textBrand' : 'textSecondary';

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityState={{ disabled }}
      disabled={disabled}
      hitSlop={defaultHitSlop}
      style={({ pressed }) => [
        styles.linkBase,
        disabled ? styles.disabled : undefined,
        pressed && !disabled ? styles.linkPressed : undefined,
        style,
      ]}
      {...rest}
    >
      <AppText
        variant={textVariant ?? 'bodySemibold'}
        color={clr}
        style={!textVariant && styles.linkText}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export interface CenterGiGiFABProps extends Omit<PressableProps, 'style'> {
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function CenterGiGiFAB({
  accessibilityLabel = 'Mở trợ lý GiGi AI',
  disabled = false,
  style,
  ...rest
}: CenterGiGiFABProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.fabBase,
        disabled ? styles.disabled : undefined,
        pressed && !disabled ? styles.fabPressed : undefined,
        style,
      ]}
      {...rest}
    >
      <SvgXml
        xml={tabIconSvgs.gigiSparkle}
        width={sizing.iconFab}
        height={sizing.iconFab}
      />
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
    backgroundColor: componentTokens.button.primaryBgPressed,
  },
  disabled: {
    opacity: 0.55,
  },
  primaryDisabled: {
    backgroundColor: colors.primaryDisabled,
    opacity: 1,
  },
  iconBtnBase: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: borderWidth.hairline,
  },
  iconBtnDefault: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
  },
  iconBtnActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  iconBtnPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.95 }],
  },
  linkBase: {
    alignSelf: 'flex-start',
    paddingVertical: spacing[2],
  },
  linkPressed: {
    opacity: 0.7,
  },
  linkText: {
    textDecorationLine: 'underline',
  },
  fabBase: {
    width: componentTokens.navbarNotch.fabSize,
    height: componentTokens.navbarNotch.fabSize,
    borderRadius: componentTokens.navbarNotch.fabSize / 2,
    backgroundColor: componentTokens.navbarNotch.fabBg,
    borderWidth: borderWidth.focus,
    borderColor: colors.iconOnBrand,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.fabGlow,
  },
  fabPressed: {
    backgroundColor: componentTokens.button.primaryBgPressed,
    transform: [{ scale: 0.94 }],
  },
});

const sizeStyles = StyleSheet.create({
  sm: {
    height: componentTokens.button.heightSm,
    paddingHorizontal: spacing[14],
    borderRadius: radius.sm,
    gap: spacing[6],
  },
  md: {
    height: componentTokens.button.heightMd,
    paddingHorizontal: spacing[20],
    borderRadius: componentTokens.button.radius,
    gap: spacing[8],
  },
  lg: {
    height: componentTokens.button.heightLg,
    paddingHorizontal: spacing[24],
    borderRadius: radius.buttonLg,
    gap: spacing[8],
  },
});

const variantStyles = StyleSheet.create({
  primary: {
    backgroundColor: componentTokens.button.primaryBg,
  },
  secondary: {
    backgroundColor: componentTokens.button.secondaryBg,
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
    borderColor: colors.borderBrandDash,
  },
});
