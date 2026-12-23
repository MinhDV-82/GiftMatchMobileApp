import React, { useState } from 'react';
import { Keyboard, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, Button, Input, TextLink } from '@/components';
import { forgotPassword } from '@/services';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';
import { AuthLayout, styles } from './AuthParts';
import {
  backToLogin,
  emailIsValid,
  resetError,
  useCountdown,
  waitSeconds,
} from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resendAt, setResendAt] = useState(0);
  const cooldown = useCountdown(resendAt);
  const address = email.trim().toLowerCase();
  const login = () => backToLogin(navigation, address);

  const handleSend = async () => {
    if (busy || cooldown) return;
    if (!emailIsValid(address)) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    Keyboard.dismiss();
    setError('');
    setBusy(true);
    try {
      await forgotPassword({ email: address });
      if (!navigation.isFocused()) return;
      navigation.navigate('OtpVerify', {
        email: address,
        sentAt: Date.now(),
        purpose: 'FORGOT_PASSWORD',
      });
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errorCode === 'PASSWORD_RESET_TOO_MANY_REQUESTS') {
        setResendAt(Date.now() + waitSeconds(data, 60) * 1000);
      }
      setError(
        resetError(
          data,
          data.errors?.email || data.details?.email
            ? 'Email chưa đúng hoặc chưa được đăng ký.'
            : 'Không gửi được mã OTP. Vui lòng thử lại.',
        ),
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthLayout
      title="Khôi phục mật khẩu"
      back="Đăng nhập"
      onBack={login}
      mark="forgot"
      heading="Quên mật khẩu?"
      subtitle="Nhập email để nhận mã OTP 6 số đặt lại mật khẩu."
      footer={
        <TextLink
          textVariant="bodyCompactMedium"
          tone="muted"
          label="← Quay lại Đăng nhập"
          style={styles.link}
          onPress={login}
        />
      }
    >
      <View style={styles.form}>
        <Input
          label="Email"
          preset="email"
          value={email}
          onChangeText={val => {
            setEmail(val);
            setError('');
          }}
          editable={!busy}
          error={error}
          onSubmitEditing={handleSend}
        />
        <Button
          label={cooldown ? 'Gửi lại sau ' + cooldown : 'Gửi mã OTP'}
          size="lg"
          style={styles.submit}
          onPress={handleSend}
          disabled={Boolean(cooldown)}
          loading={busy}
        />
        <View style={styles.note}>
          <AppText variant="caption" color="textSecondary">
            Nếu trước đây bạn đăng nhập bằng Google, hãy quay lại chọn{' '}
            <AppText variant="caption">Tiếp tục với Google.</AppText>
          </AppText>
        </View>
      </View>
    </AuthLayout>
  );
}
