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
import { AppText, Icon, IconButton } from '@/components/atoms';

export interface InputProps extends TextInputProps {
  fieldStyle?: StyleProp<ViewStyle>;
  preset?: 'email' | 'current-password' | 'new-password';
  compact?: boolean;
  required?: boolean;
  success?: string;
  labelEnd?: React.ReactNode;
  label?: string;
  helperText?: string;
  error?: string;
  readOnly?: boolean;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
}

export function Input({
  fieldStyle,
  preset,
  compact,
  required,
  success,
  labelEnd,
  label,
  helperText,
  error,
  readOnly = false,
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
  const [visible, setVisible] = useState(false);
  const isPw = preset === 'current-password' || preset === 'new-password';
  const canEdit = editable && !readOnly;

  const bdClr = error
    ? componentTokens.input.borderError
    : focused
    ? componentTokens.input.borderFocus
    : success
    ? colors.borderSuccess
    : componentTokens.input.border;

  const borderStyle: ViewStyle = {
    borderColor: bdClr,
    borderWidth: focused || error ? borderWidth.focus : borderWidth.hairline,
  };

  return (
    <View style={[styles.wrap, containerStyle]}>
      {label ? (
        <View style={styles.labelRow}>
          <AppText variant="caption" color="textPrimary">
            {label}
            {required ? (
              <AppText variant="caption" color="primary">
                {' '}
                *
              </AppText>
            ) : null}
          </AppText>
          {success ? (
            <AppText variant="micro" color="textSuccess">
              ✓ {success}
            </AppText>
          ) : (
            labelEnd
          )}
        </View>
      ) : null}

      <View
        style={[
          styles.field,
          compact && styles.compact,
          fieldStyle,
          borderStyle,
          !editable ? styles.disabled : undefined,
          readOnly ? styles.readOnly : undefined,
        ]}
      >
        {leftSlot ? <View style={styles.slot}>{leftSlot}</View> : null}
        <TextInput
          accessibilityLabel={label}
          autoComplete={preset}
          autoCapitalize={preset ? 'none' : undefined}
          autoCorrect={preset ? false : undefined}
          keyboardType={preset === 'email' ? 'email-address' : undefined}
          secureTextEntry={isPw ? !visible : secureTextEntry}
          editable={canEdit}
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
        {isPw && !rightSlot ? (
          <IconButton
            icon={visible ? 'eyeOff' : 'eye'}
            iconColor="iconSecondary"
            accessibilityLabel={
              (visible ? 'Ẩn ' : 'Hiện ') + (label || 'Mật khẩu').toLowerCase()
            }
            onPress={() => setVisible(val => !val)}
            disabled={!canEdit}
            style={styles.passwordToggle}
          />
        ) : null}
        {rightSlot ? <View style={styles.slot}>{rightSlot}</View> : null}
      </View>

      {error ? (
        <AppText variant="caption" color="textError">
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
  fieldStyle?: StyleProp<ViewStyle>;
  label?: string;
  helperText?: string;
  error?: string;
  minHeight?: number;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextArea({
  fieldStyle,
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
          fieldStyle,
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
        <AppText variant="caption" color="textError">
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
  compact?: boolean;
  searchIcon?: React.ReactNode;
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
  compact,
  searchIcon,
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
          {searchIcon ?? <Icon name="search" size="sm" color="iconSecondary" />}
          <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={
              compact ? colors.textSecondary : colors.textMuted
            }
            returnKeyType="search"
            onSubmitEditing={onSubmit}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            style={[styles.input, compact && typography.caption]}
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
  autoFocus?: boolean;
  status?: 'error' | 'success';
  disabled?: boolean;
  value: string;
  length?: number;
  error?: string;
  onChange: (val: string) => void;
  style?: StyleProp<ViewStyle>;
}

export function OtpInput({
  autoFocus,
  status,
  disabled,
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
        disabled={disabled}
        onPress={() => inputRef.current?.focus()}
        style={styles.otpRow}
      >
        {cells.map(idx => {
          const ch = value[idx] ?? '';
          const isCur = focused && idx === value.length;
          const invalid = error || status === 'error';
          const cellState =
            status === 'success'
              ? styles.otpSuccess
              : invalid
              ? styles.otpError
              : isCur
              ? styles.otpFocus
              : ch
              ? styles.otpFilled
              : styles.otpEmpty;

          return (
            <View key={idx} style={[styles.otpCell, cellState]}>
              <AppText
                variant="h1Screen"
                color={
                  invalid
                    ? 'textError'
                    : status === 'success'
                    ? 'textSuccess'
                    : isCur
                    ? 'textBrand'
                    : ch
                    ? 'textPrimary'
                    : 'textMuted'
                }
                tabularNums
              >
                {ch || (isCur ? '|' : '–')}
              </AppText>
            </View>
          );
        })}
      </Pressable>

      <TextInput
        ref={inputRef}
        autoFocus={autoFocus}
        accessibilityLabel={`Mã xác thực ${length} số`}
        editable={!disabled}
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        value={value}
        onChangeText={handleText}
        keyboardType="number-pad"
        maxLength={length}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={styles.hiddenInput}
      />

      {error ? (
        <AppText variant="caption" color="textError" align="center">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  compact: { height: componentTokens.auth.fieldHeight },
  passwordToggle: {
    marginRight: -spacing[8],
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  otpSuccess: {
    backgroundColor: colors.successSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSuccess,
  },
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
  searchTrigger: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    height: '100%',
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
    borderColor: colors.borderBrandDash,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing[12],
  },
  otpCell: {
    flex: 1,
    height: componentTokens.auth.otpHeight,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpEmpty: {
    backgroundColor: colors.surfaceMuted,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.border,
  },
  otpFilled: {
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
  },
  otpFocus: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.borderFocus,
  },
  otpError: {
    backgroundColor: colors.errorSoft,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.borderError,
  },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
  },
});
