import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { colors, defaultHitSlop, radius, sizing, spacing } from '../theme';
import { AppText } from './AppText';

export interface TopAppBarProps {
  title: string;
  subtitle?: string;
  badge?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function TopAppBar({
  title,
  subtitle,
  badge,
  onBack,
  rightSlot,
  style,
}: TopAppBarProps) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.leftRow}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={defaultHitSlop}
            onPress={onBack}
            style={({ pressed }) => [
              styles.backButton,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <AppText variant="titleNav" color="textPrimary">
              ←
            </AppText>
          </Pressable>
        ) : null}
        <View style={styles.titleBlock}>
          {badge ? (
            <AppText variant="micro" color="coral750">
              {badge}
            </AppText>
          ) : null}
          <AppText variant="h1Screen" color="textPrimary" numberOfLines={1}>
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="bodyCompact" color="textSecondary" numberOfLines={2}>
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
  backButton: {
    width: sizing.buttonSm,
    height: sizing.buttonSm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.72,
    transform: [{ scale: 0.95 }],
  },
  titleBlock: {
    flex: 1,
    gap: spacing[2],
  },
  rightSlot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});
