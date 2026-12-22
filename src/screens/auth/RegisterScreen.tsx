import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  Checkbox,
  InlineAlert,
  Input,
  TextLink,
} from '@/components';
import { useAuth } from '@/context';
import { registerEmail, signInWithGoogle } from '@/services';
import { baseStyles, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { checkPwRules, parseApiErr } from '@/utils';
import {
  AuthLayout,
  NewPasswordFields,
  SocialButtons,
  styles,
} from './AuthParts';
import {
  authError,
  backToLogin,
  emailIsValid,
  openAfterLogin,
} from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation, route }: Props) {
  const { pendingLogin, setSession } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [referral, setReferral] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const locked = busy || googleBusy;
  const address = email.trim().toLowerCase();
  const validEmail = emailIsValid(address);
  const code = referral.trim().toUpperCase();
  const badCode = Boolean(code) && !/^[A-Z0-9_-]{4,32}$/.test(code);
  const login = () => backToLogin(navigation, address);

  const handleRegister = async () => {
    if (locked) return;
    setSubmitted(true);
    setError('');
    if (
      !name.trim() ||
      !validEmail ||
      !checkPwRules(password).ok ||
      password !== confirm ||
      badCode ||
      !agreed
    ) {
      return;
    }
    setBusy(true);
    try {
      const res = await registerEmail({
        fullName: name.trim(),
        email: address,
        password,
        ...(code ? { referralCode: code } : {}),
      });
      if (!navigation.isFocused()) return;
      pendingLogin.current = { email: res.email, password, remember: true };
      setPassword('');
      setConfirm('');
      setSubmitted(false);
      navigation.navigate('OtpVerify', {
        email: res.email,
        sentAt: Date.now(),
        productId: route.params?.productId,
      });
    } catch (err) {
      setError(authError(parseApiErr(err)));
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
      await setSession(res, true);
      openAfterLogin(navigation, route.params?.productId);
    } catch (err) {
      setError(authError(parseApiErr(err)));
    } finally {
      setGoogleBusy(false);
    }
  };
  return (
    <AuthLayout
      title="Đăng ký mới"
      back="Đăng nhập"
      onBack={login}
      heading="Tạo tài khoản mới"
      subtitle="Tạo tài khoản miễn phí trong vài giây."
      footer={
        <View style={styles.bottomRow}>
          <AppText variant="bodyCompact" color="textSecondary">
            Đã có tài khoản?
          </AppText>
          <TextLink
            textVariant="bodyCompactMedium"
            label="Đăng nhập ngay"
            disabled={locked}
            onPress={login}
          />
        </View>
      }
    >
      <View style={styles.fields}>
        <SocialButtons
          register
          disabled={locked}
          loading={googleBusy}
          onGooglePress={handleGoogle}
        />
        <Input
          compact
          required
          label="Họ và tên"
          value={name}
          onChangeText={setName}
          autoComplete="name"
          autoCapitalize="words"
          editable={!locked}
          error={
            submitted && !name.trim() ? 'Vui lòng nhập họ và tên.' : undefined
          }
        />
        <Input
          compact
          required
          label="Email"
          preset="email"
          value={email}
          onChangeText={setEmail}
          editable={!locked}
          error={
            submitted && !validEmail ? 'Vui lòng nhập email hợp lệ.' : undefined
          }
        />
        <NewPasswordFields
          register
          password={password}
          confirm={confirm}
          setPassword={setPassword}
          setConfirm={setConfirm}
          disabled={locked}
          submitted={submitted}
        />
        <Input
          compact
          label="Mã giới thiệu (tùy chọn)"
          labelEnd={
            <AppText variant="micro" color="textCoin">
              +Nhận Xu
            </AppText>
          }
          autoCapitalize="characters"
          autoCorrect={false}
          value={referral}
          onChangeText={setReferral}
          editable={!locked}
          error={
            submitted && badCode
              ? 'Dùng 4–32 chữ cái, chữ số, dấu gạch ngang hoặc gạch dưới.'
              : undefined
          }
        />
        <View style={local.terms}>
          <Checkbox
            compact
            checked={agreed}
            onChange={setAgreed}
            disabled={locked}
            accessibilityLabel="Đồng ý Điều khoản và Chính sách bảo mật"
          />
          <AppText
            variant="tabLabel"
            color="textSecondary"
            style={baseStyles.flex1}
          >
            Tôi đồng ý{' '}
            <AppText
              variant="tabLabel"
              accessibilityRole="link"
              onPress={() =>
                navigation.navigate('PrivacyTerms', { tab: 'terms' })
              }
            >
              Điều khoản (cấm nội dung vi phạm)
            </AppText>{' '}
            &amp;{' '}
            <AppText
              variant="tabLabel"
              accessibilityRole="link"
              onPress={() =>
                navigation.navigate('PrivacyTerms', { tab: 'privacy' })
              }
            >
              Chính sách bảo mật.
            </AppText>
          </AppText>
        </View>
        {submitted && !agreed && (
          <AppText variant="caption" color="textError">
            Bạn cần đồng ý với điều khoản và chính sách bảo mật.
          </AppText>
        )}
        {error && <InlineAlert tone="error" message={error} />}
        <Button
          label="Đăng ký"
          size="lg"
          loading={busy}
          disabled={googleBusy}
          style={styles.shortSubmit}
          onPress={handleRegister}
        />
      </View>
    </AuthLayout>
  );
}
const local = StyleSheet.create({
  terms: { ...baseStyles.row, gap: spacing[10], paddingVertical: spacing[4] },
});
