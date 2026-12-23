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
      title="Phiên hết hạn"
      tone="error"
      back="Đăng nhập"
      onBack={login}
      mark="expired"
      heading="Phiên đặt lại đã hết hạn"
      subtitle="Phiên đặt lại mật khẩu chỉ có hiệu lực 5 phút sau khi xác thực OTP. Bạn hãy yêu cầu mã OTP mới nhé."
      footer={
        <>
          <Button
            label="Yêu cầu mã OTP mới"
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
