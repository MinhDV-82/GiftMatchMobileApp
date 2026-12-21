import React, { useRef, useState } from 'react';
import {
  Pressable,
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
  componentTokens,
  defaultHitSlop,
  radius,
  spacing,
  typography,
} from '@/theme';
import { AppText, Icon } from '@/components/atoms';

export interface InputProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  readOnly?: boolean;
  passwordToggle?: boolean;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  label,
  helperText,
  error,
  readOnly = false,
  passwordToggle = false,
  leftSlot,
  rightSlot,
  containerStyle,
  style,
  editable = true,
  secureTextEntry,
  onFocus,
  onBlur,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const canEdit = editable && !readOnly;

  const bdClr = error
    ? componentTokens.input.borderError
    : focused
    ? componentTokens.input.borderFocus
    : componentTokens.input.border;

  const borderStyle: ViewStyle = {
    borderColor: bdClr,
    borderWidth: focused || error ? borderWidth.focus : borderWidth.hairline,
  };

  const endSlot = rightSlot ? (
    rightSlot
  ) : passwordToggle ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hidden ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'}
      hitSlop={defaultHitSlop}
      disabled={!canEdit}
      onPress={() => setHidden(prev => !prev)}
    >
      <Icon
        name={hidden ? 'eye' : 'eyeOff'}
        size="sm"
        color="iconSecondary"
      />
    </Pressable>
  ) : null;

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <AppText variant="caption" color="textPrimary">
          {label}
        </AppText>
      ) : null}

      <View
        style={[
          styles.field,
          borderStyle,
          !editable ? styles.disabled : undefined,
          readOnly ? styles.readOnly : undefined,
        ]}
      >
        {leftSlot ? <View style={styles.slot}>{leftSlot}</View> : null}
        <TextInput
          editable={canEdit}
          secureTextEntry={passwordToggle ? hidden : secureTextEntry}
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
        {endSlot ? <View style={styles.slot}>{endSlot}</View> : null}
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

export interface TextAreaProps extends TextInputProps {
  label?: string;
  helperText?: string;
  error?: string;
  minHeight?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextArea({
  label,
  helperText,
  error,
  minHeight = 96,
  maxLength,
  value = '',
  containerStyle,
  style,
  editable = true,
  onFocus,
  onBlur,
  ...rest
}: TextAreaProps) {
  const [focused, setFocused] = useState(false);

  const bdClr = error
    ? componentTokens.input.borderError
    : focused
    ? componentTokens.input.borderFocus
    : componentTokens.input.border;

  const boxStyle: ViewStyle = {
    minHeight,
    borderColor: bdClr,
    borderWidth: focused || error ? borderWidth.focus : borderWidth.hairline,
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          <AppText variant="caption" color="textPrimary">
            {label}
          </AppText>
          {maxLength ? (
            <AppText variant="micro" color="textMuted" tabularNums>
              {value.length}/{maxLength}
            </AppText>
          ) : null}
        </View>
      ) : null}

      <View
        style={[
          styles.areaBox,
          boxStyle,
          !editable ? styles.disabled : undefined,
        ]}
      >
        <TextInput
          multiline
          textAlignVertical="top"
          editable={editable}
          value={value}
          maxLength={maxLength}
          placeholderTextColor={colors.textMuted}
          style={[styles.areaInput, style]}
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

export interface SearchBarProps {
  value: string;
  onChangeText: (val: string) => void;
  placeholder?: string;
  onFilterPress?: () => void;
  filterLabel?: string;
  filterActive?: boolean;
  onPressBox?: () => void;
  onSubmit?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SearchBar({
  value,
  onChangeText,
  placeholder = 'Tìm quà trong Kho quà...',
  onFilterPress,
  filterLabel = 'Lọc',
  filterActive = false,
  onPressBox,
  onSubmit,
  style,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View
      style={[
        styles.searchBox,
        focused ? styles.searchFocused : styles.searchIdle,
        style,
      ]}
    >
      {onPressBox ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={placeholder}
          onPress={onPressBox}
          style={styles.searchTrigger}
        >
          <Icon name="search" size="sm" color="iconSecondary" />
          <AppText variant="bodyCompact" color="textMuted" numberOfLines={1}>
            {placeholder}
          </AppText>
        </Pressable>
      ) : (
        <>
          <Icon name="search" size="sm" color="iconSecondary" />
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            onSubmitEditing={onSubmit}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={styles.input}
          />
          {value.length > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Xóa tìm kiếm"
              hitSlop={defaultHitSlop}
              onPress={() => onChangeText('')}
              style={styles.clearBtn}
            >
              <Icon name="close" size="xs" color="iconSecondary" />
            </Pressable>
          ) : null}
        </>
      )}
      {onFilterPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={filterLabel}
          onPress={onFilterPress}
          style={[
            styles.filterBtn,
            filterActive ? styles.filterBtnActive : undefined,
          ]}
        >
          <Icon
            name="filter"
            size="xs"
            color={filterActive ? 'iconBrand' : 'iconPrimary'}
          />
          <AppText
            variant="caption"
            color={filterActive ? 'textBrand' : 'textPrimary'}
            tabularNums
          >
            {filterLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface OtpInputProps {
  value: string;
  length?: number;
  error?: string;
  onChange: (val: string) => void;
  style?: StyleProp<ViewStyle>;
}

export function OtpInput({
  value,
  length = 6,
  error,
  onChange,
  style,
}: OtpInputProps) {
  const inputRef = useRef<React.ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const cells = Array.from({ length }, (_, idx) => idx);

  const handleText = (txt: string) => {
    const clean = txt.replace(/[^0-9]/g, '').slice(0, length);
    onChange(clean);
  };

  return (
    <View style={[styles.wrap, style]}>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={styles.otpRow}
      >
        {cells.map(idx => {
          const ch = value[idx] ?? '';
          const isCur = focused && idx === Math.min(value.length, length - 1);
          const cellState = error
            ? styles.otpError
            : isCur
            ? styles.otpFocus
            : ch
            ? styles.otpFilled
            : styles.otpEmpty;

          return (
            <View key={idx} style={[styles.otpCell, cellState]}>
              <AppText variant="h2Section" color="textPrimary" tabularNums>
                {ch}
              </AppText>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={handleText}
        keyboardType="number-pad"
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
      />

      {error ? (
        <AppText variant="caption" color="error" align="center">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing[6],
    width: '100%',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  field: {
    height: componentTokens.input.height,
    backgroundColor: componentTokens.input.bg,
    borderRadius: componentTokens.input.radius,
    paddingHorizontal: spacing[14],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  areaBox: {
    backgroundColor: componentTokens.input.bg,
    borderRadius: componentTokens.input.radius,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
  },
  areaInput: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: 0,
  },
  disabled: {
    backgroundColor: colors.surfaceMuted,
    opacity: 0.75,
  },
  readOnly: {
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
  searchBox: {
    height: componentTokens.input.height,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingLeft: spacing[14],
    paddingRight: spacing[8],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  searchIdle: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  searchFocused: {
    borderWidth: borderWidth.active,
    borderColor: colors.borderPrimary,
  },
  clearBtn: {
    width: 24,
    height: 24,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
    paddingHorizontal: spacing[10],
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  filterBtnActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.coral300,
  },
  searchTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    height: '100%',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  otpCell: {
    flex: 1,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpEmpty: {
    backgroundColor: componentTokens.input.bg,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.border,
  },
  otpFilled: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
  },
  otpFocus: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.focus,
    borderColor: componentTokens.input.borderFocus,
  },
  otpError: {
    backgroundColor: colors.errorSoft,
    borderWidth: borderWidth.focus,
    borderColor: componentTokens.input.borderError,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});
