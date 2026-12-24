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
  componentTokens,
  defaultHitSlop,
  radius,
  spacing,
} from '@/theme';
import { AppText } from './AppText';
import { Icon } from './Icon';

export interface CheckboxProps {
  compact?: boolean;
  accessibilityLabel?: string;
  checked: boolean;
  indeterminate?: boolean;
  disabled?: boolean;
  label?: string;
  onChange: (val: boolean) => void;
  style?: StyleProp<ViewStyle>;
}

export function Checkbox({
  compact,
  accessibilityLabel,
  checked,
  indeterminate = false,
  disabled = false,
  label,
  onChange,
  style,
}: CheckboxProps) {
  const isOn = checked || indeterminate;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{
        checked: indeterminate ? 'mixed' : checked,
        disabled,
      }}
      disabled={disabled}
      hitSlop={defaultHitSlop}
      onPress={() => onChange(!checked)}
      style={[styles.row, disabled ? styles.disabled : undefined, style]}
    >
      <View
        style={[
          styles.checkBox,
          isOn ? styles.checkBoxOn : styles.checkBoxOff,
          compact && styles.compact,
          compact && isOn && styles.compactOn,
        ]}
      >
        {indeterminate ? (
          <View style={styles.minusBar} />
        ) : checked ? (
          <Icon name="check" size={14} color="iconOnBrand" />
        ) : null}
      </View>
      {label ? (
        <AppText
          variant={compact ? 'caption' : 'body'}
          color="textPrimary"
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export interface RadioProps {
  compact?: boolean;
  selected: boolean;
  disabled?: boolean;
  label?: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
}

export function Radio({
  compact,
  selected,
  disabled = false,
  label,
  onPress,
  style,
}: RadioProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      hitSlop={defaultHitSlop}
      onPress={onPress}
      style={[
        styles.row,
        compact && styles.compactRow,
        disabled ? styles.disabled : undefined,
        style,
      ]}
    >
      <View
        style={[
          styles.radioOuter,
          compact && styles.radioCompact,
          selected ? styles.radioOuterOn : styles.radioOuterOff,
        ]}
      >
        {selected ? (
          <View
            style={[styles.radioDot, compact && styles.radioDotCompact]}
          />
        ) : null}
      </View>
      {label ? (
        <AppText
          variant={compact ? 'caption' : 'body'}
          color={selected ? 'textPrimary' : 'textSecondary'}
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}

export interface ToggleSwitchProps {
  compact?: boolean;
  value: boolean;
  disabled?: boolean;
  label?: string;
  onChange: (val: boolean) => void;
  style?: StyleProp<ViewStyle>;
}

export function ToggleSwitch({
  compact,
  value,
  disabled = false,
  label,
  onChange,
  style,
}: ToggleSwitchProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={defaultHitSlop}
      onPress={() => onChange(!value)}
      style={[styles.row, disabled ? styles.disabled : undefined, style]}
    >
      {label ? (
        <AppText
          variant={compact ? 'caption' : 'body'}
          color="textPrimary"
          style={styles.label}
        >
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.track,
          compact && styles.smallTrack,
          value ? styles.trackOn : styles.trackOff,
        ]}
      >
        <View
          style={[
            styles.thumb,
            compact && styles.smallThumb,
            value ? styles.thumbOn : styles.thumbOff,
          ]}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compact: {
    width: componentTokens.auth.checkSize,
    height: componentTokens.auth.checkSize,
  },
  compactOn: {
    backgroundColor: colors.textPrimary,
    borderColor: colors.textPrimary,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  compactRow: {
    gap: spacing[8],
  },
  label: {
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.45,
  },
  radioOuter: {
    width: spacing[20],
    height: spacing[20],
    borderRadius: radius.pill,
    borderWidth: borderWidth.active,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCompact: {
    width: componentTokens.auth.checkSize,
    height: componentTokens.auth.checkSize,
  },
  radioOuterOff: {
    backgroundColor: colors.surface,
    borderColor: colors.borderControl,
  },
  radioOuterOn: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
  },
  radioDot: {
    width: spacing[10],
    height: spacing[10],
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  radioDotCompact: {
    width: spacing[8],
    height: spacing[8],
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: radius.xs,
    borderWidth: borderWidth.active,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxOff: {
    backgroundColor: colors.surface,
    borderColor: colors.borderControl,
  },
  checkBoxOn: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  minusBar: {
    width: 10,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.iconOnBrand,
  },
  track: {
    width: 46,
    height: 26,
    borderRadius: radius.pill,
    padding: 3,
    justifyContent: 'center',
  },
  trackOff: {
    backgroundColor: colors.borderControl,
    alignItems: 'flex-start',
  },
  smallTrack: {
    width: componentTokens.recipient.toggleWidth,
    height: spacing[20],
    padding: spacing[2],
  },
  smallThumb: { width: spacing[16], height: spacing[16] },
  trackOn: {
    backgroundColor: colors.primary,
    alignItems: 'flex-end',
  },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  thumbOff: {
    marginLeft: 0,
  },
  thumbOn: {
    marginRight: 0,
  },
});
