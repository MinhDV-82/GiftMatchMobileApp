import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Button,
  Card,
  Checkbox,
  FormScreenTemplate,
  Icon,
  InlineAlert,
  Input,
  SystemState,
} from '@/components';
import { useAuth } from '@/context';
import { useAppSelector } from '@/store';
import { colors, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'DeleteAccount'>;

function normConfirm(raw: string): string {
  return raw.trim().normalize('NFC').toUpperCase().replace(/Ó/g, 'O');
}

export function DeleteAccountScreen({ navigation }: Props) {
  const { user, deleteAccount } = useAuth();
  const recCount = useAppSelector(state => state.recipients.list.length);
  const wishCount = useAppSelector(state => state.wishlist.items.length);
  const coinCount = useAppSelector(
    state => state.wallet.info?.availableCoin ?? 0,
  );

  const [confirmVal, setConfirmVal] = useState('');
  const [reason, setReason] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  if (!user && !loading) {
    return (
      <FormScreenTemplate
        title="Xóa tài khoản"
        onBack={() => navigation.goBack()}
      >
        <SystemState
          state="empty"
          title="Bạn chưa đăng nhập"
          message="Không có tài khoản nào đang đăng nhập trên thiết bị này."
          actionLabel="Quay lại"
          onAction={() => navigation.goBack()}
        />
      </FormScreenTemplate>
    );
  }

  const isEmailAcc = !user?.provider || user.provider === 'email';
  const normVal = normConfirm(confirmVal);
  const confirmOk = isEmailAcc
    ? confirmVal.trim().length > 0
    : normVal === 'XOA' || normVal === 'DELETE';
  const canSubmit = agreed && confirmOk && !loading;

  const handleDel = async () => {
    if (!canSubmit) {
      return;
    }
    setLoading(true);
    setErr('');
    try {
      const reasonTrim = reason.trim();
      const payload = isEmailAcc
        ? {
            password: confirmVal,
            ...(reasonTrim ? { reason: reasonTrim } : {}),
          }
        : {
            confirmation: normVal,
            ...(reasonTrim ? { reason: reasonTrim } : {}),
          };
      await deleteAccount(payload);
      navigation.reset({
        index: 0,
        routes: [{ name: 'DeleteAccountSuccess' }],
      });
    } catch (e) {
      setErr(parseApiErr(e).message);
      setLoading(false);
    }
  };

  const footer = (
    <View style={styles.footerStack}>
      <Button
        label="Xóa vĩnh viễn tài khoản"
        variant="destructive"
        fullWidth
        loading={loading}
        disabled={!canSubmit}
        onPress={handleDel}
      />
      <Button
        label="Giữ lại tài khoản"
        variant="ghost"
        size="sm"
        fullWidth
        disabled={loading}
        onPress={() => navigation.goBack()}
      />
    </View>
  );

  return (
    <FormScreenTemplate
      title="Xóa tài khoản"
      onBack={() => navigation.goBack()}
      footer={footer}
    >
      <Card elevated={false} style={styles.warnCard}>
        <View style={styles.warnHeader}>
          <Icon name="alertTriangle" size="md" color="textError" />
          <AppText variant="titleCard" color="textError" style={styles.flex1}>
            Hành động này không thể hoàn tác
          </AppText>
        </View>
        <View style={styles.bulletList}>
          <AppText variant="bodyCompact" color="textPrimary">
            • Toàn bộ hồ sơ cá nhân và phiên đăng nhập sẽ bị xóa vĩnh viễn.
          </AppText>
          <AppText variant="bodyCompact" color="textPrimary" tabularNums>
            • Xóa {recCount} hồ sơ người thân và toàn bộ lịch nhắc sự kiện.
          </AppText>
          <AppText variant="bodyCompact" color="textPrimary" tabularNums>
            • Xóa {wishCount} món trong Wishlist và liên kết chia sẻ công khai.
          </AppText>
          <AppText variant="bodyCompact" color="textPrimary" tabularNums>
            • Hủy toàn bộ số dư {coinCount} Gift Coin (không quy đổi, không khôi
            phục).
          </AppText>
        </View>
      </Card>

      {isEmailAcc ? (
        <Input
          label="Nhập mật khẩu để xác nhận *"
          placeholder="Nhập mật khẩu hiện tại"
          value={confirmVal}
          onChangeText={val => {
            setConfirmVal(val);
            if (err) {
              setErr('');
            }
          }}
          passwordToggle
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={64}
        />
      ) : (
        <Input
          label='Nhập "XOA" để xác nhận *'
          placeholder="Nhập XOA hoặc DELETE"
          value={confirmVal}
          onChangeText={val => {
            setConfirmVal(val);
            if (err) {
              setErr('');
            }
          }}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={16}
          helperText="Dành cho tài khoản đăng nhập bằng Google / Apple"
        />
      )}

      <Input
        label="Lý do rời đi (không bắt buộc)"
        placeholder="Giúp GiftMatch cải thiện tốt hơn..."
        value={reason}
        onChangeText={setReason}
        maxLength={500}
      />

      <Checkbox
        checked={agreed}
        onChange={val => {
          setAgreed(val);
          if (err) {
            setErr('');
          }
        }}
        label="Tôi hiểu rằng tài khoản và toàn bộ dữ liệu trên GiftMatch sẽ bị xóa vĩnh viễn và không thể khôi phục."
      />

      {err ? <InlineAlert tone="error" message={err} /> : null}
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  warnCard: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderError,
    gap: spacing[10],
  },
  warnHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  bulletList: {
    gap: spacing[6],
  },
  footerStack: {
    gap: spacing[8],
  },
});
