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
  radius,
  spacing,
} from '@/theme';
import { AppText, Avatar, Icon, IconButton, type AvatarPreset } from '@/components/atoms';

export type TopAppBarVariant =
  | 'subScreenBack'
  | 'homeGreeting'
  | 'gigiChatProgress';

export interface TopAppBarProps {
  variant?: TopAppBarVariant;
  title: string;
  subtitle?: string;
  badge?: string;
  userName?: string;
  avatarUri?: string;
  avatarPreset?: AvatarPreset;
  compact?: boolean;
  centerTitle?: boolean;
  coinBalance?: number;
  hasUnreadNotif?: boolean;
  step?: number;
  totalSteps?: number;
  onBack?: () => void;
  onAvatarPress?: () => void;
  onCoinPress?: () => void;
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
  avatarPreset,
  compact = false,
  centerTitle = false,
  coinBalance,
  hasUnreadNotif = false,
  step = 1,
  totalSteps = 3,
  onBack,
  onAvatarPress,
  onCoinPress,
  onNotifPress,
  rightSlot,
  style,
}: TopAppBarProps) {
  if (variant === 'homeGreeting') {
    return (
      <View style={[styles.container, style]}>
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
            preset={avatarPreset}
            size="md"
          />
          <View style={styles.titleBlock}>
            <AppText variant="titleCard" color="textPrimary" numberOfLines={1}>
              {title}
            </AppText>
            {subtitle ? (
              <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                {subtitle}
              </AppText>
            ) : null}
          </View>
        </Pressable>

        <View style={styles.rightActions}>
          {coinBalance !== undefined ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xem Gift Coin"
              onPress={onCoinPress}
              style={styles.coinPill}
            >
              <Icon name="sparklesFilled" size="xs" color="iconGold" />
              <AppText variant="caption" color="textCoin" tabularNums>
                {coinBalance} Xu
              </AppText>
            </Pressable>
          ) : null}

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

          {rightSlot}
        </View>
      </View>
    );
  }

  if (variant === 'gigiChatProgress') {
    const safeTotal = Math.max(1, totalSteps);
    const pct = Math.min(100, Math.max(0, (step / safeTotal) * 100));
    const fillStyle: ViewStyle = { width: `${pct}%` };

    return (
      <View style={[styles.progressWrap, style]}>
        <View style={styles.container}>
          <View style={styles.leftRow}>
            {onBack ? (
              <IconButton
                icon="back"
                accessibilityLabel="Quay lại"
                onPress={onBack}
              />
            ) : null}
            <View style={styles.titleBlock}>
              <AppText variant="titleNav" color="textPrimary" numberOfLines={1}>
                {title}
              </AppText>
              <AppText variant="micro" color="textSecondary" tabularNums>
                Bước {step}/{safeTotal}
              </AppText>
            </View>
          </View>
          {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, fillStyle]} />
        </View>
      </View>
    );
  }

  if (centerTitle) {
    return (
      <View style={[styles.container, style]}>
        <View style={styles.centerSide}>
          {onBack ? (
            <IconButton
              icon="back"
              size={40}
              accessibilityLabel="Quay lại"
              onPress={onBack}
            />
          ) : null}
        </View>
        <AppText
          variant={compact ? 'titleNav' : 'titleCard'}
          color="textPrimary"
          numberOfLines={1}
          align="center"
          style={styles.flex1}
        >
          {title}
        </AppText>
        <View style={styles.centerSideRight}>{rightSlot}</View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftRow}>
        {onBack ? (
          <IconButton
            icon="back"
            accessibilityLabel="Quay lại"
            onPress={onBack}
          />
        ) : null}
        <View style={styles.titleBlock}>
          {badge ? (
            <AppText variant="micro" color="textBrand">
              {badge}
            </AppText>
          ) : null}
          <AppText
            variant={compact ? 'titleCard' : 'h1Screen'}
            color="textPrimary"
            numberOfLines={1}
          >
            {title}
          </AppText>
          {subtitle ? (
            <AppText
              variant="bodyCompact"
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
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
    paddingVertical: spacing[8],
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
  flex1: {
    flex: 1,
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
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    borderRadius: radius.pill,
    paddingHorizontal: spacing[10],
    height: 36,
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
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    borderWidth: borderWidth.hairline,
    borderColor: colors.surface,
  },
  progressWrap: {
    gap: spacing[6],
  },
  progressTrack: {
    height: 4,
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
});
