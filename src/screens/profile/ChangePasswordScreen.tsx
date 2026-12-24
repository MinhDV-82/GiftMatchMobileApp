import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Badge,
  Button,
  Card,
  FormScreenTemplate,
  Icon,
  InlineAlert,
  Input,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { updateMe } from '@/services';
import { spacing } from '@/theme';
import type { ApiErr, RootStackParamList } from '@/types';
import { checkPwRules, parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'ChangePassword'>;

export function ChangePasswordScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { showToast } = useUi();

  const [oldPw, setOldPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [oldErr, setOldErr] = useState('');
  const [newErr, setNewErr] = useState('');
  const [confirmErr, setConfirmErr] = useState('');

  const isSocial = Boolean(user && user.provider && user.provider !== 'email');
  const rules = checkPwRules(newPw);
  const diffFromOld = newPw.length > 0 && newPw !== oldPw;
  const matched = newPw.length > 0 && confirmPw === newPw;

  async function handleSave() {
    if (saving || isSocial) {
      return;
    }

    setErr('');
    setOldErr('');
    setNewErr('');
    setConfirmErr('');

    let valid = true;

    if (!oldPw) {
      setOldErr('Vui lòng nhập mật khẩu hiện tại.');
      valid = false;
    }

    if (!newPw) {
      setNewErr('Vui lòng nhập mật khẩu mới.');
      valid = false;
    } else if (!rules.ok) {
      setNewErr('Mật khẩu mới cần ít nhất 8 ký tự, gồm chữ và số.');
      valid = false;
    } else if (newPw === oldPw) {
      setNewErr('Mật khẩu mới phải khác mật khẩu hiện tại.');
      valid = false;
    }

    if (!confirmPw) {
      setConfirmErr('Vui lòng xác nhận mật khẩu mới.');
      valid = false;
    } else if (confirmPw !== newPw) {
      setConfirmErr('Mật khẩu xác nhận chưa khớp.');
      valid = false;
    }

    if (!valid) {
      return;
    }

    setSaving(true);
    try {
      await updateMe({
        oldPassword: oldPw,
        password: newPw,
      });
      showToast('Đổi mật khẩu thành công.');
      navigation.goBack();
    } catch (e) {
      const rawErr = e as ApiErr | undefined;
      const apiErr = parseApiErr(e);
      const oldPwCode = String(
        apiErr.details?.oldPassword ??
          apiErr.errors?.oldPassword ??
          rawErr?.errors?.oldPassword ??
          '',
      );
      if (oldPwCode) {
        const msg =
          oldPwCode === 'missingOldPassword'
            ? 'Vui lòng nhập mật khẩu hiện tại.'
            : 'Mật khẩu hiện tại không đúng.';
        setOldErr(msg);
        setErr(msg);
      } else {
        setErr(apiErr.message);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormScreenTemplate
      title="Đổi mật khẩu"
      onBack={() => navigation.goBack()}
      footer={
        <Button
          label="Cập nhật mật khẩu"
          variant="primary"
          fullWidth
          loading={saving}
          disabled={isSocial}
          onPress={handleSave}
        />
      }
    >
      {isSocial ? (
        <InlineAlert
          tone="info"
          title="Tài khoản đăng nhập bằng mạng xã hội"
          message="Tài khoản Google không sử dụng mật khẩu riêng tại GiftMatch."
        />
      ) : null}

      {err ? <InlineAlert tone="error" message={err} /> : null}

      <Input
        label="Mật khẩu hiện tại"
        required
        value={oldPw}
        onChangeText={val => {
          setOldPw(val);
          if (oldErr) {
            setOldErr('');
          }
          if (err) {
            setErr('');
          }
        }}
        placeholder="Nhập mật khẩu hiện tại"
        preset="current-password"
        maxLength={64}
        editable={!isSocial}
        error={oldErr || undefined}
      />

      <Input
        label="Mật khẩu mới"
        required
        value={newPw}
        onChangeText={val => {
          setNewPw(val);
          if (newErr) {
            setNewErr('');
          }
        }}
        placeholder="Nhập mật khẩu mới"
        preset="new-password"
        maxLength={64}
        editable={!isSocial}
        error={newErr || undefined}
      />

      <View style={styles.pillRow}>
        <Badge
          label="✓ ≥8 ký tự"
          tone={rules.minLen ? 'success' : 'muted'}
        />
        <Badge
          label="✓ Chữ & số"
          tone={rules.hasLetter && rules.hasDigit ? 'success' : 'muted'}
        />
        <Badge
          label="✓ Khác MK cũ"
          tone={diffFromOld ? 'success' : 'muted'}
        />
      </View>

      <Input
        label="Xác nhận mật khẩu mới"
        required
        value={confirmPw}
        onChangeText={val => {
          setConfirmPw(val);
          if (confirmErr) {
            setConfirmErr('');
          }
        }}
        placeholder="Nhập lại mật khẩu mới"
        preset="new-password"
        maxLength={64}
        editable={!isSocial}
        error={confirmErr || undefined}
      />

      {confirmPw.length > 0 ? (
        <View style={styles.matchRow}>
          <Badge
            label={matched ? '✓ Khớp mật khẩu' : 'Chưa khớp mật khẩu'}
            tone={matched ? 'success' : 'error'}
          />
        </View>
      ) : null}

      <Card subtle padding={spacing[12]} style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <Icon name="info" size="xs" color="iconBrand" />
        </View>
        <AppText variant="bodyCompact" color="textSecondary" style={styles.flex1}>
          Các thiết bị khác sẽ cần đăng nhập lại sau khi đổi mật khẩu.
        </AppText>
      </Card>
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  matchRow: {
    flexDirection: 'row',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[8],
  },
  infoIcon: {
    paddingTop: spacing[2],
  },
});
