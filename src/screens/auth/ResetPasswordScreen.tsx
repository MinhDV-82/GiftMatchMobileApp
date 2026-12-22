import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, Button, InlineAlert } from '@/components';
import { useAuth, useUi } from '@/context';
import { resetPassword } from '@/services';
import type { RootStackParamList } from '@/types';
import { checkPwRules, parseApiErr } from '@/utils';
import { AuthLayout, NewPasswordFields, styles } from './AuthParts';
import { authError, backToLogin, linkExpired } from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const { hash, email, expires } = route.params ?? {};
  const { user, signOut } = useAuth();
  const { showToast } = useUi();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const expired = linkExpired(hash, expires);

  useEffect(() => {
    if (expired) {
      navigation.replace('ResetExpired', { email });
      return;
    }
    if (!expires || busy) return;
    const delay = Number(expires) - Date.now();
    if (delay > 2147483647) return;
    const timer = setTimeout(
      () => navigation.replace('ResetExpired', { email }),
      delay,
    );
    return () => clearTimeout(timer);
  }, [navigation, email, expired, expires, busy]);

  const handleSave = async () => {
    if (busy) return;
    if (linkExpired(hash, expires)) {
      navigation.replace('ResetExpired', { email });
      return;
    }
    setSubmitted(true);
    if (!checkPwRules(password).ok || password !== confirm) return;
    setError('');
    setBusy(true);
    try {
      await resetPassword({ hash, password });
      if (user) await signOut();
      showToast('Đã đặt lại mật khẩu. Hãy đăng nhập bằng mật khẩu mới.');
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login', params: { email } }],
      });
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errors?.hash || data.details?.hash) {
        navigation.replace('ResetExpired', { email });
      } else {
        setError(authError(data));
      }
    } finally {
      setBusy(false);
    }
  };

  if (expired) return null;
  return (
    <AuthLayout
      title="Liên kết hợp lệ"
      tone="success"
      back="Đăng nhập"
      onBack={() => backToLogin(navigation, email)}
      mark="otp"
      heading="Tạo mật khẩu mới"
      subtitle={
        email ? (
          <>
            Đặt lại mật khẩu mới cho{' '}
            <AppText variant="bodyCompactMedium">{email}</AppText>
          </>
        ) : (
          'Nhập mật khẩu mới cho tài khoản của bạn.'
        )
      }
      footer={
        <Button
          label="Lưu mật khẩu mới"
          size="lg"
          style={styles.submit}
          onPress={handleSave}
          loading={busy}
        />
      }
    >
      <View style={styles.form}>
        <NewPasswordFields
          password={password}
          confirm={confirm}
          setPassword={setPassword}
          setConfirm={setConfirm}
          submitted={submitted}
          disabled={busy}
        />
        {error && <InlineAlert tone="error" message={error} />}
      </View>
    </AuthLayout>
  );
}
