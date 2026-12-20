import React, { useState } from 'react';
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
  defaultHitSlop,
  primitives,
  radius,
  spacing,
} from '@/theme';
import { AppText, Icon } from '@/components/atoms';

export type SocialAuthProvider = 'apple' | 'google';

export interface SocialAuthButtonProps {
  provider: SocialAuthProvider;
  label?: string;
  loading?: boolean;
  disabled?: boolean;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SocialAuthButton({
  provider,
  label,
  loading = false,
  disabled = false,
  onPress,
  style,
}: SocialAuthButtonProps) {
  const isApple = provider === 'apple';
  const txt =
    label ??
    (isApple ? 'Tiếp tục với Apple' : 'Tiếp tục với Google');
  const txtClr = isApple ? colors.textOnPrimary : colors.textPrimary;
  const isDis = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDis, busy: loading }}
      disabled={isDis}
      onPress={onPress}
      style={({ pressed }) => [
        styles.socialBtn,
        isApple ? styles.socialApple : styles.socialGoogle,
        isDis ? styles.disabled : undefined,
        pressed && !isDis ? styles.pressed : undefined,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={txtClr} />
      ) : (
        <Icon
          name={isApple ? 'apple' : 'google'}
          size="sm"
          color={isApple ? 'iconOnBrand' : undefined}
        />
      )}
      <AppText variant="bodySemibold" color={txtClr}>
        {txt}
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

export interface AccordionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
  expanded?: boolean;
  onToggle?: (next: boolean) => void;
  style?: StyleProp<ViewStyle>;
}

export function Accordion({
  title,
  children,
  defaultOpen = false,
  expanded,
  onToggle,
  style,
}: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const isOpen = expanded !== undefined ? expanded : open;

  const handlePress = () => {
    const next = !isOpen;
    if (expanded === undefined) {
      setOpen(next);
    }
    onToggle?.(next);
  };

  return (
    <View style={[styles.accBox, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={handlePress}
        style={styles.accHeader}
      >
        <AppText variant="bodySemibold" color="textPrimary" style={styles.flex1}>
          {title}
        </AppText>
        <View style={isOpen ? styles.chevronOpen : undefined}>
          <Icon name="chevronRight" size="sm" color="iconSecondary" />
        </View>
      </Pressable>
      {isOpen ? <View style={styles.accBody}>{children}</View> : null}
    </View>
  );
}

export interface PopoverTipProps {
  text: string;
  onClose?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function PopoverTip({ text, onClose, style }: PopoverTipProps) {
  return (
    <View style={[styles.tipBox, style]}>
      <Icon name="info" size="xs" color="iconOnBrand" />
      <AppText variant="caption" color="textOnPrimary" style={styles.flex1}>
        {text}
      </AppText>
      {onClose ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng gợi ý"
          hitSlop={defaultHitSlop}
          onPress={onClose}
        >
          <Icon name="close" size="xs" color="iconOnBrand" />
        </Pressable>
      ) : null}
    </View>
  );
}

export interface ThemeSwatchPickerProps {
  swatches: readonly string[];
  selected: string;
  onSelect: (hex: string) => void;
  style?: StyleProp<ViewStyle>;
}

export function ThemeSwatchPicker({
  swatches,
  selected,
  onSelect,
  style,
}: ThemeSwatchPickerProps) {
  return (
    <View style={[styles.swatchRow, style]}>
      {swatches.map(hex => {
        const isSel = hex.toLowerCase() === selected.toLowerCase();
        const fillStyle: ViewStyle = { backgroundColor: hex };
        return (
          <Pressable
            key={hex}
            accessibilityRole="button"
            accessibilityState={{ selected: isSel }}
            onPress={() => onSelect(hex)}
            style={[
              styles.swatchRing,
              isSel ? styles.swatchRingOn : styles.swatchRingOff,
            ]}
          >
            <View style={[styles.swatchDot, fillStyle]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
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
  },
  socialApple: {
    backgroundColor: primitives.neutral925,
    borderWidth: borderWidth.hairline,
    borderColor: primitives.neutral925,
  },
  socialGoogle: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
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
  accBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  accHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[14],
    gap: spacing[12],
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  accBody: {
    paddingHorizontal: spacing[16],
    paddingBottom: spacing[14],
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
    paddingTop: spacing[12],
  },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
    borderRadius: radius.md,
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[10],
  },
  swatchRing: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    padding: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchRingOn: {
    borderWidth: borderWidth.focus,
    borderColor: colors.primary,
  },
  swatchRingOff: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  swatchDot: {
    width: '100%',
    height: '100%',
    borderRadius: radius.pill,
  },
});
