import React, { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  ConfirmModal,
  InlineAlert,
  OtpInput,
  TextLink,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  forgotPassword,
  loginEmail,
  resendOtp,
  verifyOtp,
  verifyResetOtp,
} from '@/services';
import { borderWidth, colors, radius, spacing, sizing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';
import { AuthLayout, AuthMark, styles } from './AuthParts';
import {
  authError,
  backToLogin,
  openAfterLogin,
  resetError,
  useCountdown,
  waitSeconds,
} from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'OtpVerify'>;

export function OtpVerifyScreen({ route, navigation }: Props) {
  const { email, sentAt, productId, purpose } = route.params;
  const reset = purpose === 'FORGOT_PASSWORD';
  const { user, setSession, pendingLogin } = useAuth();
  const { showToast } = useUi();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'verify' | 'resend' | null>(null);
  const [success, setSuccess] = useState(false);
  const [retry, setRetry] = useState(0);
  const [expired, setExpired] = useState(false);
  const [expiresAt, setExpiresAt] = useState(sentAt ? sentAt + 300000 : 0);
  const [resendAt, setResendAt] = useState(sentAt ? sentAt + 60000 : 0);
  const [lockedUntil, setLockedUntil] = useState(0);
  const cooldown = useCountdown(resendAt);
  const lock = useCountdown(lockedUntil);
  const invalid = Boolean(error || lock || expired);
  const disabled = Boolean(busy || lock || success);
  const back = () =>
    navigation.canGoBack()
      ? navigation.goBack()
      : backToLogin(navigation, email);
  const finish = () => openAfterLogin(navigation, productId);

  useEffect(() => {
    if (!expiresAt || success) return;
    const timer = setTimeout(
      () => setExpired(true),
      Math.max(0, expiresAt - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [expiresAt, success]);

  useEffect(() => {
    if (reset) return;
    return () => {
      pendingLogin.current = null;
    };
  }, [pendingLogin, reset]);

  const handleResend = async () => {
    if (disabled || cooldown) return;
    setBusy('resend');
    try {
      if (reset) {
        await forgotPassword({ email });
      } else {
        await resendOtp({ email });
      }
      setResendAt(Date.now() + 60000);
      setExpiresAt(Date.now() + 300000);
      setExpired(false);
      setOtp('');
      setError('');
      showToast('Đã gửi mã mới. Mã có hiệu lực trong 5 phút.');
    } catch (err) {
      const data = parseApiErr(err);
      if (
        data.errorCode ===
        (reset
          ? 'PASSWORD_RESET_TOO_MANY_REQUESTS'
          : 'OTP_RESEND_TOO_MANY_REQUESTS')
      ) {
        setResendAt(Date.now() + waitSeconds(data, 60) * 1000);
      }
      showToast(
        reset
          ? resetError(data, 'Không gửi lại được mã. Vui lòng thử lại.')
          : authError(data),
      );
    } finally {
      setBusy(null);
    }
  };

  const handleVerify = async () => {
    if (disabled) return;
    if (error) {
      setError('');
      setOtp('');
      setRetry(n => n + 1);
      return;
    }
    if (otp.length !== 6) {
      showToast('Vui lòng nhập đủ 6 số.');
      return;
    }
    Keyboard.dismiss();
    setBusy('verify');
    if (reset) {
      await handleResetVerify();
      return;
    }
    try {
      await verifyOtp({ email, otp });
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errorCode === 'OTP_TOO_MANY_ATTEMPTS') {
        setLockedUntil(Date.now() + waitSeconds(data, 900) * 1000);
        setError('');
        setOtp('');
      } else if (data.errorCode === 'INVALID_OTP') {
        const left = data.details?.remainingAttempts;
        setError(
          typeof left === 'number'
            ? 'Mã xác thực chưa đúng (còn ' + left + ' lần thử)'
            : authError(data),
        );
      } else if (data.details?.otp || data.errors?.otp) {
        setExpired(true);
      } else {
        showToast(authError(data));
      }
      setBusy(null);
      return;
    }
    if (!navigation.isFocused()) return;
    const login = pendingLogin.current;
    pendingLogin.current = null;
    if (!login || login.email !== email) {
      showToast('Email đã được xác thực. Vui lòng đăng nhập.');
      backToLogin(navigation, email);
      return;
    }
    try {
      const res = await loginEmail({ email, password: login.password });
      if (!navigation.isFocused()) return;
      await setSession(res, login.remember);
      setError('');
      setExpired(false);
      setSuccess(true);
    } catch (err) {
      showToast('Email đã xác thực. ' + authError(parseApiErr(err)));
      backToLogin(navigation, email);
    } finally {
      setBusy(null);
    }
  };

  const handleResetVerify = async () => {
    try {
      const hash = await verifyResetOtp({ email, otp });
      if (!navigation.isFocused()) return;
      setOtp('');
      navigation.replace('ResetPassword', {
        email,
        hash,
        expiresAt: Date.now() + 300000,
      });
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errorCode === 'PASSWORD_RESET_OTP_TOO_MANY_REQUESTS') {
        setLockedUntil(Date.now() + waitSeconds(data, 900) * 1000);
        setError('');
        setOtp('');
      } else if (data.errorCode === 'INVALID_PASSWORD_RESET_OTP') {
        const left = data.details?.remainingAttempts;
        setError(
          typeof left === 'number'
            ? 'Mã OTP chưa đúng (còn ' + left + ' lần thử)'
            : resetError(data, ''),
        );
      } else {
        showToast(
          resetError(data, 'Không xác thực được mã. Vui lòng thử lại.'),
        );
      }
    } finally {
      setBusy(null);
    }
  };

  const changeEmail = (
    <TextLink
      textVariant="bodyCompactMedium"
      label={invalid ? '← Đổi địa chỉ email' : 'Đổi địa chỉ email'}
      tone={invalid ? 'muted' : 'brand'}
      style={styles.link}
      onPress={back}
      disabled={Boolean(busy)}
    />
  );
  const name = user?.fullName || user?.firstName;
  return (
    <AuthLayout
      title={
        lock
          ? 'Tạm khóa OTP'
          : expired
          ? 'Mã OTP hết hạn'
          : invalid
          ? 'Sai mã OTP'
          : reset
          ? 'Xác thực OTP'
          : 'Xác thực Email'
      }
      tone={invalid ? 'error' : undefined}
      onBack={back}
      mark="otp"
      heading="Nhập mã xác thực 6 số"
      subtitle={
        <>
          {success ? 'Đã gửi tới ' : 'Mã đã gửi tới '}
          <AppText variant="bodyCompactMedium">{email}</AppText>
        </>
      }
      footer={
        !success && (
          <>
            <Button
              label={
                expired && !lock
                  ? 'Gửi lại mã mới'
                  : invalid
                  ? 'Thử lại'
                  : 'Xác nhận'
              }
              size="lg"
              style={styles.submit}
              onPress={expired ? handleResend : handleVerify}
              loading={busy === 'verify' || (expired && busy === 'resend')}
              disabled={
                Boolean(lock) ||
                (expired ? Boolean(cooldown) : busy === 'resend')
              }
            />
            {invalid && changeEmail}
          </>
        )
      }
    >
      <View style={styles.form}>
        {!invalid && !success && changeEmail}
        <OtpInput
          key={retry}
          autoFocus={retry > 0}
          value={otp}
          status={success ? 'success' : invalid ? 'error' : undefined}
          disabled={disabled || expired}
          style={!invalid && local.otp}
          onChange={text => {
            setOtp(text);
            setError('');
          }}
        />
        {invalid && (
          <InlineAlert
            icon="alertTriangle"
            tone="error"
            title={
              lock
                ? 'Tạm khóa xác thực'
                : expired
                ? 'Mã xác thực đã hết hạn'
                : error
            }
            message={
              lock
                ? 'Thử lại sau ' + lock
                : expired
                ? 'Hãy yêu cầu mã mới để tiếp tục.'
                : 'Nhập sai quá 5 lần sẽ tạm khóa 15 phút.'
            }
          />
        )}
        {!success &&
          !lock &&
          (cooldown ? (
            <AppText variant="bodyCompactMedium" align="center" tabularNums>
              Gửi lại mã sau {cooldown}
            </AppText>
          ) : (
            !expired && (
              <Button
                variant="secondary"
                label="↻ Gửi lại mã mới"
                style={local.resend}
                onPress={handleResend}
                loading={busy === 'resend'}
                disabled={busy === 'verify'}
              />
            )
          ))}
        {!invalid && !success && (
          <View style={styles.note}>
            <AppText variant="caption" color="textSecondary" align="center">
              Không thấy mã? Hãy kiểm tra thêm mục{' '}
              <AppText variant="caption">Thư rác.</AppText>
            </AppText>
          </View>
        )}
      </View>
      <ConfirmModal
        visible={success}
        header={<AuthMark name="success" />}
        singleAction
        title="Xác thực thành công!"
        message={
          <>
            Chào mừng
            {name && (
              <AppText variant="bodyCompactMedium"> {name}</AppText>
            )}!{' '}
            {productId
              ? 'Đang mở món quà bạn vừa chọn.'
              : 'Tài khoản GiftMatch của bạn đã sẵn sàng.'}
          </>
        }
        confirmLabel={productId ? 'Xem món quà ngay' : 'Về Trang chủ'}
        onConfirm={finish}
        onCancel={finish}
      />
    </AuthLayout>
  );
}
const local = StyleSheet.create({
  otp: { marginTop: spacing[12] },
  resend: {
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignSelf: 'center',
    borderRadius: radius.pill,
    height: sizing.touchTarget,
  },
});
