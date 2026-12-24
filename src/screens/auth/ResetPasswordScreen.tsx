import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, Button, InlineAlert } from '@/components';
import { useAuth, useUi } from '@/context';
import { resetPassword } from '@/services';
import type { RootStackParamList } from '@/types';
import { checkPwRules, parseApiErr } from '@/utils';
import { AuthLayout, NewPasswordFields, styles } from './AuthParts';
import { backToLogin, resetError } from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetPassword'>;

export function ResetPasswordScreen({ navigation, route }: Props) {
  const { hash, email, expiresAt } = route.params;
  const { user, signOut } = useAuth();
  const { showToast } = useUi();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const toastRef = useRef(showToast);
  toastRef.current = showToast;
  const expire = () => {
    toastRef.current(
      'Phiên đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu mã OTP mới.',
    );
    navigation.replace('ForgotPassword', { email });
  };

  useEffect(() => {
    if (busy) return;
    const timer = setTimeout(() => {
      toastRef.current(
        'Phiên đặt lại mật khẩu đã hết hạn. Vui lòng yêu cầu mã OTP mới.',
      );
      navigation.replace('ForgotPassword', { email });
    }, Math.max(0, expiresAt - Date.now()));
    return () => clearTimeout(timer);
  }, [navigation, email, expiresAt, busy]);

  const handleSave = async () => {
    if (busy) return;
    if (Date.now() >= expiresAt) {
      expire();
      return;
    }
    setSubmitted(true);
    if (!checkPwRules(password).ok || password !== confirm) return;
    Keyboard.dismiss();
    setError('');
    setBusy(true);
    try {
      await resetPassword({ hash, password });
      if (user) await signOut();
      showToast(
        'Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.',
      );
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login', params: { email } }],
      });
    } catch (err) {
      const data = parseApiErr(err);
      if (
        data.errorCode === 'INVALID_PASSWORD_RESET_HASH' ||
        data.errors?.hash ||
        data.details?.hash
      ) {
        expire();
      } else {
        setError(
          resetError(data, 'Không đặt lại được mật khẩu. Vui lòng thử lại.'),
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthLayout
      onBack={() => backToLogin(navigation, email)}
      mark="otp"
      heading="Tạo mật khẩu mới"
      subtitle={
        <>
          Đặt lại mật khẩu mới cho{' '}
          <AppText variant="bodyCompactMedium">{email}</AppText>
        </>
      }
      footer={
        <Button
          label="Đặt lại mật khẩu"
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
