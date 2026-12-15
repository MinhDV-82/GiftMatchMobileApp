import React, { useState } from 'react';
import {
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  radius,
  sizing,
  spacing,
  typography,
} from '../theme';
import { AppText } from './AppText';

export interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  label,
  helperText,
  error,
  leftSlot,
  rightSlot,
  containerStyle,
  style,
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
    ? colors.borderFocus
    : colors.borderControl;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="caption" color="textPrimary">
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          {
            borderColor,
            borderWidth: focused || error ? borderWidth.focus : borderWidth.hairline,
          },
          !editable ? styles.disabled : undefined,
        ]}
      >
        {leftSlot ? <View style={styles.slot}>{leftSlot}</View> : null}
        <TextInput
          editable={editable}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, style]}
          onFocus={e => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={e => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {rightSlot ? <View style={styles.slot}>{rightSlot}</View> : null}
      </View>

      {error ? (
        <AppText variant="caption" color="error">
          {error}
        </AppText>
      ) : helperText ? (
        <AppText variant="caption" color="textSecondary">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing[6],
    width: '100%',
  },
  field: {
    height: sizing.buttonMd,
    backgroundColor: colors.surface,
    borderRadius: radius.button,
    paddingHorizontal: spacing[14],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  disabled: {
    backgroundColor: colors.surfaceMuted,
  },
  slot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
});
