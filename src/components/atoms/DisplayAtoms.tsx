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
import { SvgXml } from 'react-native-svg';
import { avatarSvgs, type AvatarPreset } from '@/assets/icons/brandSvgs';
import { borderWidth, colors, componentTokens, radius, spacing } from '@/theme';
import { AppText } from './AppText';

export type { AvatarPreset };

export type BadgeTone =
  | 'brand'
  | 'coin'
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
  coin: colors.textCoin,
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
  const isCrit = variant === 'criteria';
  const isInk = selected && variant === 'recipient';

  const boxStyle = isDashed
    ? styles.chipDashed
    : isInk
    ? styles.chipSelectedInk
    : selected
    ? styles.chipSelectedCoral
    : styles.chipUnselected;

  const txtClr = isInk
    ? 'textOnBrand'
    : selected || isDashed
    ? 'textBrand'
    : 'textPrimary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chipBase,
        isCrit ? styles.chipCompact : styles.chipRegular,
        boxStyle,
        pressed ? styles.chipPressed : undefined,
        style,
      ]}
    >
      {leftIcon}
      <AppText
        variant={isCrit ? 'caption' : 'bodyCompactMedium'}
        color={txtClr}
        numberOfLines={1}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

export type AvatarSizePreset = 'sm' | 'md' | 'lg' | 'badge';

const AVATAR_SZ: Record<AvatarSizePreset, number> = {
  sm: 32,
  md: 44,
  lg: 56,
  badge: 44,
};

export interface AvatarProps {
  name?: string;
  uri?: string;
  preset?: AvatarPreset;
  size?: AvatarSizePreset | number;
  badgeText?: string;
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

export function Avatar({
  name = '',
  uri,
  preset,
  size = 'md',
  badgeText,
  style,
}: AvatarProps) {
  const px = typeof size === 'number' ? size : AVATAR_SZ[size];
  const dim: ViewStyle = {
    width: px,
    height: px,
    borderRadius: radius.pill,
  };
  const imgDim: ImageStyle = {
    width: px,
    height: px,
    borderRadius: radius.pill,
  };
  const showBadge = Boolean(badgeText) || size === 'badge';
  const initials = getInitials(name);

  return (
    <View style={[styles.avatarWrap, dim, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={[styles.avatarImg, imgDim]}
          accessibilityLabel={name || 'Avatar'}
        />
      ) : preset ? (
        <View style={[styles.avatarSvgWrap, dim]}>
          <SvgXml xml={avatarSvgs[preset]} width={px} height={px} />
        </View>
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
        <View style={[styles.avatarSvgWrap, dim]}>
          <SvgXml xml={avatarSvgs.guest} width={px} height={px} />
        </View>
      )}
      {showBadge ? (
        <View style={styles.avatarBadge}>
          <AppText variant="micro" color="textOnPrimary">
            {badgeText ?? '★'}
          </AppText>
        </View>
      ) : null}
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

export interface SkeletonCardProps {
  height?: number;
  lines?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonCard({
  height = 78,
  lines = 2,
  style,
}: SkeletonCardProps) {
  const rows = Array.from({ length: Math.max(1, lines) }, (_, idx) => idx);
  const boxH: ViewStyle = { minHeight: height };

  return (
    <View style={[styles.skelCard, boxH, style]}>
      <View style={styles.skelAvatar} />
      <View style={styles.skelLines}>
        {rows.map(idx => (
          <View
            key={idx}
            style={[
              styles.skelBar,
              idx === rows.length - 1 ? styles.skelShort : styles.skelFull,
            ]}
          />
        ))}
      </View>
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
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  chipDashed: {
    backgroundColor: 'transparent',
    borderColor: colors.coral300,
    borderStyle: 'dashed',
  },
  chipPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
  avatarWrap: {
    position: 'relative',
  },
  avatarImg: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  avatarSvgWrap: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarFallback: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    minWidth: 18,
    height: 18,
    paddingHorizontal: spacing[4],
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    borderWidth: borderWidth.active,
    borderColor: colors.surface,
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
  skelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    padding: spacing[14],
    borderRadius: radius.card,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  skelAvatar: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
  },
  skelLines: {
    flex: 1,
    gap: spacing[8],
  },
  skelBar: {
    height: 12,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceMuted,
  },
  skelFull: {
    width: '88%',
  },
  skelShort: {
    width: '56%',
  },
});

const badgeToneStyles = StyleSheet.create({
  brand: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  coin: {
    backgroundColor: colors.coinSoft,
    borderColor: colors.borderGold,
  },
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.borderSuccess,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.borderGold,
  },
  error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.coral300,
  },
  info: {
    backgroundColor: colors.infoSoft,
    borderColor: colors.info,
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
