import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  componentTokens,
  radius,
  spacing,
} from '@/theme';
import { AppText, Icon } from '@/components/atoms';

export interface SocialAuthButtonProps {
  provider?: 'google';
  label?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SocialAuthButton({
  label = 'Tiếp tục với Google',
  loading = false,
  disabled = false,
  onPress,
  style,
}: SocialAuthButtonProps) {
  const isDis = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDis, busy: loading }}
      disabled={isDis}
      onPress={onPress}
      style={({ pressed }) => [
        styles.socialBtn,
        isDis ? styles.disabled : undefined,
        pressed && !isDis ? styles.pressed : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.textPrimary} />
      ) : (
        <Icon name="google" size="sm" />
      )}
      <AppText variant="bodySemibold" color="textPrimary">
        {label}
      </AppText>
    </Pressable>
  );
}

export interface SelectionTileProps {
  title: string;
  subtitle?: string;
  leftIcon?: React.ReactNode;
  selected?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SelectionTile({
  title,
  subtitle,
  leftIcon,
  selected = false,
  onPress,
  style,
}: SelectionTileProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tileBase,
        selected ? styles.tileSelected : styles.tileIdle,
        pressed ? styles.pressed : undefined,
        style,
      ]}
    >
      {leftIcon ? <View style={styles.tileIcon}>{leftIcon}</View> : null}
      <View style={styles.tileBody}>
        <AppText
          variant="bodySemibold"
          color={selected ? 'textBrand' : 'textPrimary'}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View
        style={[
          styles.tileMark,
          selected ? styles.tileMarkOn : styles.tileMarkOff,
        ]}
      >
        {selected ? <Icon name="check" size={12} color="iconOnBrand" /> : null}
      </View>
    </Pressable>
  );
}

export interface SegmentedTabItem {
  key: string;
  label: string;
}

export interface SegmentedTabsProps {
  items: readonly SegmentedTabItem[];
  activeKey: string;
  onChange: (key: string) => void;
  style?: StyleProp<ViewStyle>;
}

export function SegmentedTabs({
  items,
  activeKey,
  onChange,
  style,
}: SegmentedTabsProps) {
  return (
    <View style={[styles.segTrack, style]}>
      {items.map(item => {
        const isAct = item.key === activeKey;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: isAct }}
            onPress={() => onChange(item.key)}
            style={[styles.segItem, isAct ? styles.segItemActive : undefined]}
          >
            <AppText
              variant={isAct ? 'bodySemibold' : 'bodyCompactMedium'}
              color={isAct ? 'textPrimary' : 'textSecondary'}
              numberOfLines={1}
            >
              {item.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  disabled: {
    opacity: 0.55,
  },
  socialBtn: {
    height: componentTokens.button.heightMd,
    borderRadius: componentTokens.button.radius,
    paddingHorizontal: spacing[16],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[10],
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.socialGoogleBorder,
  },
  tileBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    padding: spacing[14],
    borderRadius: radius.card,
  },
  tileIdle: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  tileSelected: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.active,
    borderColor: colors.borderPrimary,
  },
  tileIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBody: {
    flex: 1,
    gap: spacing[2],
  },
  tileMark: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileMarkOn: {
    backgroundColor: colors.primary,
  },
  tileMarkOff: {
    borderWidth: borderWidth.active,
    borderColor: colors.borderControl,
  },
  segTrack: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: spacing[4],
    gap: spacing[4],
  },
  segItem: {
    flex: 1,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[8],
  },
  segItemActive: {
    backgroundColor: colors.surface,
  },
});
