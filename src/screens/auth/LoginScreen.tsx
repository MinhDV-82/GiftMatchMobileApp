import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  Checkbox,
  Divider,
  InlineAlert,
  Input,
  TextLink,
} from '@/components';
import { useAuth } from '@/context';
import { loginEmail, signInWithGoogle } from '@/services';
import { baseStyles, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';
import { AuthLayout, SocialButtons, styles } from './AuthParts';
import { authError, emailIsValid, openAfterLogin } from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { setSession, pendingLogin } = useAuth();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const locked = busy || googleBusy;
  const canGoBack = navigation.canGoBack();
  const productId = route.params?.productId;
  const address = email.trim().toLowerCase();
  const validEmail = emailIsValid(address);

  useEffect(() => {
    if (route.params?.email) setEmail(route.params.email);
  }, [route.params?.email]);

  const handleLogin = async () => {
    if (locked) return;
    setSubmitted(true);
    setError('');
    if (!validEmail || !password) return;
    setBusy(true);
    try {
      const res = await loginEmail({ email: address, password });
      if (!navigation.isFocused()) return;
      await setSession(res, remember);
      openAfterLogin(navigation, productId);
    } catch (err) {
      const data = parseApiErr(err);
      if (data.errorCode === 'EMAIL_NOT_VERIFIED' && navigation.isFocused()) {
        pendingLogin.current = { email: address, password, remember };
        setPassword('');
        setSubmitted(false);
        navigation.navigate('OtpVerify', { email: address, productId });
      } else {
        setError(authError(data));
      }
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    if (locked) return;
    setError('');
    setGoogleBusy(true);
    try {
      const res = await signInWithGoogle();
      if (!res || !navigation.isFocused()) return;
      await setSession(res, remember);
      openAfterLogin(navigation, productId);
    } catch (err) {
      setError(authError(parseApiErr(err)));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <AuthLayout
      title={canGoBack ? 'Đăng nhập' : ''}
      onBack={canGoBack ? navigation.goBack : undefined}
      mark="login"
      heading="Đăng nhập GiftMatch"
      subtitle={
        route.params?.redirectNote ||
        'Lưu gợi ý quà và ngày quan trọng của người thân.'
      }
      footer={
        <>
          <Divider />
          <View style={styles.bottomRow}>
            <AppText variant="bodyCompact" color="textSecondary">
              Bạn chưa có tài khoản?
            </AppText>
            <TextLink
              textVariant="bodyCompactMedium"
              label="Đăng ký ngay →"
              disabled={locked}
              onPress={() =>
                navigation.navigate('Register', { email: address, productId })
              }
            />
          </View>
        </>
      }
    >
      <View style={local.form}>
        <SocialButtons
          disabled={locked}
          loading={googleBusy}
          onGooglePress={handleGoogle}
        />
        <Input
          label="Email"
          preset="email"
          value={email}
          onChangeText={setEmail}
          editable={!locked}
          error={
            submitted && !validEmail ? 'Vui lòng nhập email hợp lệ.' : undefined
          }
        />
        <Input
          label="Mật khẩu"
          preset="current-password"
          value={password}
          onChangeText={setPassword}
          editable={!locked}
          error={submitted && !password ? 'Vui lòng nhập mật khẩu.' : undefined}
          onSubmitEditing={handleLogin}
        />
        <View style={local.options}>
          <Checkbox
            compact
            checked={remember}
            onChange={setRemember}
            disabled={locked}
            label="Ghi nhớ đăng nhập"
          />
          <TextLink
            label="Quên mật khẩu?"
            textVariant="caption"
            disabled={locked}
            onPress={() =>
              navigation.navigate('ForgotPassword', { email: address })
            }
          />
        </View>
        {error && <InlineAlert tone="error" message={error} />}
        <Button
          label="Đăng nhập"
          size="lg"
          loading={busy}
          disabled={googleBusy}
          onPress={handleLogin}
          style={styles.shortSubmit}
        />
        <TextLink
          label="Xem Chính sách bảo mật & Điều khoản sử dụng ›"
          textVariant="caption"
          style={styles.link}
          onPress={() => navigation.navigate('PrivacyTerms')}
        />
      </View>
    </AuthLayout>
  );
}
const local = StyleSheet.create({
  form: { gap: spacing[12] },
  options: {
    ...baseStyles.rowBetween,
    flexWrap: 'wrap',
    gap: spacing[8],
    paddingVertical: spacing[10],
  },
});
