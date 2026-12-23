import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { authImages } from '@/assets/images/auth';
import {
  AppText,
  Badge,
  Divider,
  FormScreenTemplate,
  GigiMascot,
  Icon,
  Input,
  SocialAuthButton,
} from '@/components';
import {
  baseStyles,
  borderWidth,
  colors,
  componentTokens,
  radius,
  spacing,
  sizing,
} from '@/theme';
import { checkPwRules } from '@/utils';

const ui = componentTokens.auth;
type Mark = 'login' | 'otp' | 'success' | 'forgot' | 'expired';

export function AuthMark({ name }: { name: Mark }) {
  if (name === 'login' || name === 'otp') {
    return (
      <View style={styles.markBox}>
        <GigiMascot variant="mark" size={50} animated={false} />
      </View>
    );
  }
  if (name === 'success') {
    return (
      <View style={styles.markBox}>
        <GigiMascot variant="happy" size={68} />
        <View style={styles.tick}>
          <Icon name="check" size="xs" color="iconOnBrand" />
        </View>
      </View>
    );
  }
  return (
    <View style={styles.markBox}>
      <Image source={authImages[name]} style={[styles.mark, styles[name]]} />
    </View>
  );
}

interface LayoutProps {
  title?: string;
  back?: string;
  onBack?: () => void;
  tone?: 'error' | 'success';
  mark?: Mark;
  heading: string;
  subtitle: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
}

export function AuthLayout({
  title = '',
  back,
  onBack,
  tone,
  mark,
  heading,
  subtitle,
  children,
  footer,
}: LayoutProps) {
  return (
    <FormScreenTemplate
      variant="auth"
      title={title}
      subtitle={back}
      onBack={onBack}
      rightSlot={tone && <Badge label={title} tone={tone} />}
      footer={footer}
      style={styles.screen}
    >
      <View
        style={[
          styles.header,
          mark && styles.center,
          mark === 'forgot' && styles.forgotHeader,
          mark === 'expired' && styles.expiredHeader,
          mark === 'login' && styles.loginHeader,
          !mark && styles.registerHeader,
        ]}
      >
        {mark && <AuthMark name={mark} />}
        <View style={styles.titles}>
          <AppText
            variant="h1Screen"
            style={styles.title}
            align={mark ? 'center' : 'left'}
          >
            {heading}
          </AppText>
          <AppText
            variant="bodyCompact"
            color="textSecondary"
            align={mark ? 'center' : 'left'}
          >
            {subtitle}
          </AppText>
        </View>
      </View>
      {children}
    </FormScreenTemplate>
  );
}

export function SocialButtons({
  register = false,
  disabled = false,
  loading = false,
  onGooglePress,
}: {
  register?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onGooglePress?: () => void;
}) {
  return (
    <View style={styles.fields}>
      <SocialAuthButton
        provider="google"
        disabled={disabled}
        loading={loading}
        label={register ? 'Đăng ký nhanh với Google' : undefined}
        onPress={() => onGooglePress?.()}
        style={register && styles.smallButton}
      />
      <View style={styles.separator}>
        <Divider style={baseStyles.flex1} />
        <AppText variant="caption" color="textSecondary">
          {register ? 'hoặc bằng email' : 'hoặc dùng email'}
        </AppText>
        <Divider style={baseStyles.flex1} />
      </View>
    </View>
  );
}

export function NewPasswordFields({
  password,
  confirm,
  setPassword,
  setConfirm,
  register,
  disabled,
  submitted,
}: {
  password: string;
  confirm: string;
  setPassword: (val: string) => void;
  setConfirm: (val: string) => void;
  register?: boolean;
  disabled: boolean;
  submitted: boolean;
}) {
  const rules = checkPwRules(password);
  const match = Boolean(confirm) && password === confirm;
  const checks = [
    ['≥8 ký tự', rules.minLen],
    ['Chữ cái', rules.hasLetter],
    ['Chữ số', rules.hasDigit],
  ] as const;
  return (
    <View style={styles.fields}>
      <Input
        preset="new-password"
        required
        maxLength={64}
        label={register ? 'Mật khẩu' : 'Mật khẩu mới'}
        value={password}
        onChangeText={setPassword}
        compact={register}
        editable={!disabled}
        error={
          submitted && !rules.ok
            ? 'Mật khẩu cần ít nhất 8 ký tự, gồm chữ cái và chữ số.'
            : undefined
        }
      />
      <View style={styles.checks}>
        {checks.map(([text, ok]) => (
          <Badge
            key={text}
            label={ok ? '✓ ' + text : text}
            tone={ok ? 'success' : 'muted'}
            style={styles.check}
          />
        ))}
      </View>
      <Input
        preset="new-password"
        required
        maxLength={64}
        label={register ? 'Xác nhận mật khẩu' : 'Xác nhận mật khẩu mới'}
        value={confirm}
        onChangeText={setConfirm}
        compact={register}
        editable={!disabled}
        success={match ? 'Mật khẩu khớp' : undefined}
        error={
          !match && (submitted || confirm.length > 0)
            ? 'Mật khẩu xác nhận chưa khớp.'
            : undefined
        }
      />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { backgroundColor: colors.surface },
  header: {
    gap: spacing[8],
    marginTop: spacing[12],
    marginBottom: spacing[20],
  },
  loginHeader: {
    marginTop: spacing[4],
    marginBottom: spacing[12],
    gap: spacing[6],
  },
  registerHeader: { marginTop: spacing[2], marginBottom: spacing[8] },
  forgotHeader: { marginTop: spacing[16], gap: spacing[10] },
  expiredHeader: {
    marginTop: spacing[40],
    gap: spacing[12],
    paddingHorizontal: spacing[20],
  },
  center: { alignItems: 'center' },
  titles: { gap: spacing[4] },
  title: { fontSize: ui.titleSize },
  markBox: { alignSelf: 'center' },
  mark: {
    borderRadius: ui.markRadius,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surface,
  },
  login: { borderRadius: radius.md },
  otp: { borderRadius: ui.markRadius },
  success: { borderRadius: radius.buttonLg, marginBottom: spacing[6] },
  forgot: { borderRadius: radius.buttonLg },
  expired: { borderRadius: ui.largeMarkRadius },
  tick: {
    position: 'absolute',
    bottom: 0,
    right: -spacing[4],
    width: spacing[24],
    height: spacing[24],
    borderRadius: radius.pill,
    backgroundColor: colors.textSuccess,
    borderWidth: borderWidth.focus,
    borderColor: colors.surface,
    ...baseStyles.center,
  },
  smallButton: { height: sizing.touchTarget },
  separator: {
    ...baseStyles.row,
    gap: spacing[12],
    paddingVertical: spacing[2],
  },
  fields: { gap: spacing[8] },
  checks: { ...baseStyles.row, gap: spacing[6], flexWrap: 'wrap' },
  check: { paddingHorizontal: spacing[8], borderWidth: 0 },
  submit: { borderRadius: radius.pill, height: ui.buttonHeight },
  shortSubmit: { borderRadius: radius.pill, height: spacing[48] },
  link: { alignSelf: 'center' },
  bottomRow: {
    ...baseStyles.row,
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  note: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
    borderWidth: borderWidth.hairline,
    borderRadius: radius.buttonLg,
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[16],
  },
  form: { gap: spacing[16] },
});
