import React from 'react';
import {
  Animated,
  Image,
  ImageStyle,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { appImages } from '@/assets/images';
import {
  borderWidth,
  colors,
  componentTokens,
  radius,
  spacing,
  type ColorToken,
  type TypographyVariant,
} from '@/theme';
import { AppText } from './AppText';

export type BadgeTone =
  | 'brand'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'muted'
  | 'matchScore'
  | 'discount'
  | 'count';

export interface BadgeProps {
  label: string;
  tone?: BadgeTone;
  style?: StyleProp<ViewStyle>;
}

const BADGE_TXT: Record<BadgeTone, string> = {
  brand: colors.textBrand,
  success: colors.textSuccess,
  warning: colors.textWarning,
  error: colors.textError,
  info: colors.textInfo,
  muted: colors.textSecondary,
  matchScore: colors.textSuccess,
  discount: colors.textOnPrimary,
  count: colors.textOnPrimary,
};

export function Badge({ label, tone = 'brand', style }: BadgeProps) {
  return (
    <View
      style={[
        styles.badgeBase,
        tone === 'count' ? styles.badgeCount : undefined,
        badgeToneStyles[tone],
        style,
      ]}
    >
      <AppText variant="micro" color={BADGE_TXT[tone]} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

export type ChipVariant =
  | 'filter'
  | 'quickPick'
  | 'recipient'
  | 'addAction'
  | 'criteria';

export interface ChipProps {
  textVariant?: TypographyVariant;
  textColor?: ColorToken;
  label: string;
  variant?: ChipVariant;
  selected?: boolean;
  onPress?: () => void;
  leftIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  textVariant,
  textColor,
  label,
  variant = 'filter',
  selected = false,
  onPress,
  leftIcon,
  style,
}: ChipProps) {
  const isDashed = variant === 'addAction';
  const isCompact = variant === 'criteria' || variant === 'recipient';
  const isInk = selected && variant === 'recipient';

  const boxStyle = isDashed
    ? styles.chipDashed
    : isInk
    ? styles.chipSelectedInk
    : selected
    ? styles.chipSelectedCoral
    : styles.chipUnselected;

  const txtClr = isInk
    ? 'textOnPrimary'
    : selected || isDashed
    ? 'textBrand'
    : 'textPrimary';

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chipBase,
        isCompact ? styles.chipCompact : styles.chipRegular,
        boxStyle,
        pressed ? styles.chipPressed : undefined,
        style,
      ]}
    >
      {leftIcon}
      <AppText
        variant={textVariant ?? (isCompact ? 'caption' : 'bodyCompactMedium')}
        color={textColor ?? txtClr}
        numberOfLines={1}
        style={styles.chipLabel}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

const AVATAR_SZ = {
  sm: 32,
  md: 44,
  lg: 56,
} as const;

export interface AvatarProps {
  name?: string;
  uri?: string;
  size?: keyof typeof AVATAR_SZ | number;
  style?: StyleProp<ViewStyle>;
}

function getInitials(val: string): string {
  const parts = val.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Avatar({ name = '', uri, size = 'md', style }: AvatarProps) {
  const px = typeof size === 'number' ? size : AVATAR_SZ[size];
  const half = Math.round(px / 2);
  const dim: ViewStyle = {
    width: px,
    height: px,
    borderRadius: half,
  };
  const imgDim: ImageStyle = {
    width: px,
    height: px,
    borderRadius: half,
  };
  const initials = getInitials(name);

  return (
    <View style={[dim, style]}>
      {uri ? (
        <Image source={{ uri }} style={[styles.avatarImg, imgDim]} />
      ) : initials ? (
        <View style={[styles.avatarFallback, dim]}>
          <AppText
            variant={px >= 48 ? 'titleNav' : 'caption'}
            color="textBrand"
          >
            {initials}
          </AppText>
        </View>
      ) : (
        <Image
          source={appImages.avatarGuest}
          style={[styles.avatarImg, imgDim]}
        />
      )}
    </View>
  );
}

export interface DividerProps {
  verticalSpace?: keyof typeof spacing | number;
  style?: StyleProp<ViewStyle>;
}

export function Divider({ verticalSpace = 0, style }: DividerProps) {
  const mv =
    typeof verticalSpace === 'number' ? verticalSpace : spacing[verticalSpace];
  const spaceStyle: ViewStyle = { marginVertical: mv };
  return <View style={[styles.dividerLine, spaceStyle, style]} />;
}

export interface PaginationDotsProps {
  total: number;
  activeIndex: number | Animated.AnimatedInterpolation<number>;
  style?: StyleProp<ViewStyle>;
}

const dot = componentTokens.paginationDots;
const dotExtra = dot.activeWidth - dot.size;

export function PaginationDots({
  total,
  activeIndex,
  style,
}: PaginationDotsProps) {
  const list = Array.from({ length: Math.max(0, total) }, (_, idx) => idx);

  return (
    <View style={[styles.dotsRow, style]}>
      {list.map(idx => {
        if (typeof activeIndex === 'number') {
          return (
            <View
              key={idx}
              style={[
                styles.dot,
                idx === activeIndex ? styles.dotActive : styles.dotIdle,
              ]}
            />
          );
        }

        const translateX = activeIndex.interpolate({
          inputRange: [idx - 1, idx + 1],
          outputRange: [dotExtra, -dotExtra],
          extrapolate: 'clamp',
        });
        const backgroundColor = translateX.interpolate({
          inputRange: [-dotExtra, 0, dotExtra],
          outputRange: [
            colors.borderControl,
            colors.primary,
            colors.borderControl,
          ],
        });
        const fill = { backgroundColor, transform: [{ translateX }] };

        return (
          <View
            key={idx}
            style={[styles.dot, styles.dotMask, idx > 0 && styles.dotOverlap]}
          >
            <Animated.View style={[styles.dot, fill]} />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  badgeBase: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
    borderWidth: borderWidth.hairline,
  },
  badgeCount: {
    minWidth: 20,
    paddingHorizontal: spacing[6],
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    gap: spacing[6],
  },
  chipLabel: { flexShrink: 1 },
  chipRegular: {
    height: 38,
    paddingHorizontal: spacing[14],
  },
  chipCompact: {
    height: 32,
    paddingHorizontal: spacing[12],
  },
  chipUnselected: {
    backgroundColor: componentTokens.chip.bgDefault,
    borderColor: colors.borderSubtle,
  },
  chipSelectedCoral: {
    backgroundColor: componentTokens.chip.bgSelected,
    borderColor: colors.borderBrandSoft,
  },
  chipSelectedInk: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipDashed: {
    backgroundColor: 'transparent',
    borderColor: colors.borderBrandDash,
    borderStyle: 'dashed',
  },
  chipPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  avatarImg: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  avatarFallback: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dividerLine: {
    height: borderWidth.hairline,
    width: '100%',
    backgroundColor: colors.borderSubtle,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[6],
  },
  dot: {
    height: dot.size,
    borderRadius: radius.pill,
  },
  dotActive: {
    width: dot.activeWidth,
    backgroundColor: colors.primary,
  },
  dotMask: {
    width: dot.activeWidth,
    overflow: 'hidden',
  },
  dotOverlap: {
    marginLeft: -dotExtra,
  },
  dotIdle: {
    width: dot.size,
    backgroundColor: colors.borderControl,
  },
});

const badgeToneStyles = StyleSheet.create({
  brand: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.borderSuccess,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.borderWarning,
  },
  error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderBrandDash,
  },
  info: {
    backgroundColor: colors.infoSoft,
    borderColor: colors.borderInfo,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.borderSubtle,
  },
  matchScore: {
    backgroundColor: colors.successSoft,
    borderColor: colors.borderSuccess,
  },
  discount: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  count: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
