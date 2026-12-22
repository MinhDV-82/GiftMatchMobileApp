import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, TextLink } from '@/components';
import type { RootStackParamList } from '@/types';
import { AuthLayout, styles } from './AuthParts';
import { backToLogin } from './authFlow';

type Props = NativeStackScreenProps<RootStackParamList, 'ResetExpired'>;

export function ResetExpiredScreen({ navigation, route }: Props) {
  const email = route.params?.email;
  const login = () => backToLogin(navigation, email);
  return (
    <AuthLayout
      title="Liên kết hết hạn"
      tone="error"
      back="Đăng nhập"
      onBack={login}
      mark="expired"
      heading="Liên kết đã hết hạn"
      subtitle="Liên kết đặt lại mật khẩu chỉ dùng 1 lần hoặc đã quá hạn. Bạn hãy yêu cầu gửi lại email mới nhé."
      footer={
        <>
          <Button
            label="Gửi lại liên kết mới"
            size="lg"
            style={styles.submit}
            onPress={() => navigation.replace('ForgotPassword', { email })}
          />
          <TextLink
            textVariant="bodyCompactMedium"
            tone="muted"
            label="← Quay lại Đăng nhập"
            style={styles.link}
            onPress={login}
          />
        </>
      }
    />
  );
}
