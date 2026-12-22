import React, { useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, Button, InlineAlert, Input, TextLink } from '@/components';
import { forgotPassword } from '@/services';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';
import { AuthLayout, styles } from './AuthParts';
import {
  authError,
  backToLogin,
  emailIsValid,
  useCountdown,
  waitSeconds,
} from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'ForgotPassword'>;

export function ForgotPasswordScreen({ navigation, route }: Props) {
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');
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
    setError('');
    setSent('');
    setBusy(true);
    try {
      await forgotPassword({ email: address });
      setSent(address);
      setResendAt(Date.now() + 60000);
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errorCode === 'PASSWORD_RESET_TOO_MANY_REQUESTS') {
        setResendAt(Date.now() + waitSeconds(data, 60) * 1000);
      }
      setError(authError(data));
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
      subtitle="Nhập email để nhận liên kết đặt lại mật khẩu."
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
          label={cooldown ? 'Gửi lại sau ' + cooldown : 'Gửi liên kết đặt lại'}
          size="lg"
          style={styles.submit}
          onPress={handleSend}
          disabled={Boolean(cooldown)}
          loading={busy}
        />
        {sent && (
          <InlineAlert
            tone="success"
            message={'Đã gửi liên kết đặt lại mật khẩu tới ' + sent + '.'}
          />
        )}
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
