import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  sizing,
  spacing,
  type TypographyVariant,
} from '@/theme';
import { AppText, Avatar, IconButton } from '@/components/atoms';

export type TopAppBarVariant = 'auth' | 'subScreenBack' | 'homeGreeting';

export interface TopAppBarProps {
  variant?: TopAppBarVariant;
  title: string;
  subtitle?: string;
  badge?: string;
  userName?: string;
  avatarUri?: string;
  compact?: boolean;
  centerTitle?: boolean;
  leftSlot?: React.ReactNode;
  titleVariant?: TypographyVariant;
  hasUnreadNotif?: boolean;
  onBack?: () => void;
  onAvatarPress?: () => void;
  onNotifPress?: () => void;
  rightSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function TopAppBar({
  variant = 'subScreenBack',
  title,
  subtitle,
  badge,
  userName,
  avatarUri,
  compact = false,
  centerTitle = false,
  leftSlot,
  titleVariant,
  hasUnreadNotif = false,
  onBack,
  onAvatarPress,
  onNotifPress,
  rightSlot,
  style,
}: TopAppBarProps) {
  const backButton = onBack ? (
    <IconButton
      icon="back"
      size={centerTitle ? 40 : undefined}
      accessibilityLabel="Quay lại"
      onPress={onBack}
    />
  ) : null;

  if (variant === 'auth') {
    if (!title) {
      if (!onBack && !rightSlot) return null;
      return (
        <View style={[styles.container, styles.auth, style]}>
          {backButton}
          {rightSlot}
        </View>
      );
    }

    return (
      <View style={[styles.container, styles.auth, style]}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            hitSlop={spacing[10]}
          >
            <AppText variant="bodyCompactMedium" color="textSecondary">
              ← {subtitle ?? 'Quay lại'}
            </AppText>
          </Pressable>
        ) : null}
        {rightSlot ?? (
          <AppText variant="caption" color="textSecondary">
            {title}
          </AppText>
        )}
      </View>
    );
  }

  if (variant === 'homeGreeting') {
    const hasSub = Boolean(subtitle);
    return (
      <View
        style={[
          styles.container,
          !hasSub ? styles.homeCompact : undefined,
          style,
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Mở hồ sơ"
          disabled={!onAvatarPress}
          onPress={onAvatarPress}
          style={styles.leftRow}
        >
          <Avatar
            name={userName ?? title}
            uri={avatarUri}
            size={hasSub ? 'md' : sizing.controlSm}
          />
          <View style={styles.titleBlock}>
            <AppText
              variant={titleVariant ?? 'titleCard'}
              color="textPrimary"
              numberOfLines={1}
            >
              {title}
            </AppText>
            {subtitle ? (
              <AppText
                variant="caption"
                color="textSecondary"
                numberOfLines={1}
              >
                {subtitle}
              </AppText>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.rightActions}>
          {rightSlot}
          {onNotifPress ? (
            <View style={styles.bellWrap}>
              <IconButton
                icon={hasUnreadNotif ? 'bellFilled' : 'bell'}
                accessibilityLabel="Thông báo"
                onPress={onNotifPress}
              />
              {hasUnreadNotif ? <View style={styles.unreadDot} /> : null}
            </View>
          ) : null}
        </View>
      </View>
    );
  }

  if (centerTitle) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.centerSide}>{leftSlot ?? backButton}</View>
        <View style={styles.centerTitleWrap}>
          <AppText
            variant={titleVariant ?? (compact ? 'titleNav' : 'titleCard')}
            color="textPrimary"
            numberOfLines={1}
            align="center"
          >
            {title}
          </AppText>
          {subtitle ? (
            <AppText
              variant="micro"
              color="textSecondary"
              numberOfLines={1}
              align="center"
            >
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <View style={styles.centerSideRight}>{rightSlot}</View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftRow}>
        {backButton}
        <View style={styles.titleBlock}>
          {badge ? (
            <AppText variant="micro" color="textBrand">
              {badge}
            </AppText>
          ) : null}
          <AppText
            variant={titleVariant ?? (compact ? 'titleCard' : 'h1Screen')}
            color="textPrimary"
            numberOfLines={1}
          >
            {title}
          </AppText>
          {subtitle ? (
            <AppText
              variant={compact ? 'caption' : 'bodyCompact'}
              color="textSecondary"
              numberOfLines={2}
            >
              {subtitle}
            </AppText>
          ) : null}
        </View>
      </View>
      {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  auth: {
    minHeight: spacing[48],
    marginHorizontal: -spacing[4],
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
    paddingVertical: spacing[8],
  },
  homeCompact: {
    paddingVertical: spacing[4],
  },
  centerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    gap: spacing[2],
  },
  leftRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  titleBlock: {
    flex: 1,
    gap: spacing[2],
  },
  rightSlot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  centerSide: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  centerSideRight: {
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  bellWrap: {
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    borderWidth: borderWidth.hairline,
    borderColor: colors.surface,
  },
});
