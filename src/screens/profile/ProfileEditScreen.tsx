import React from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/types';
import { ProfileInfoForm } from './ProfileScreen';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileEdit'>;

export function ProfileEditScreen({ navigation }: Props) {
  return (
    <ProfileInfoForm
      title="Thông tin hồ sơ"
      onBack={() => navigation.goBack()}
      onLogin={() => navigation.navigate('Login')}
    />
  );
}
