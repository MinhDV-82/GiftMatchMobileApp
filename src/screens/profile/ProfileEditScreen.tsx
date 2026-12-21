import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  FormScreenTemplate,
  Icon,
  InlineAlert,
  Input,
  SelectionTile,
  SystemState,
  TextLink,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { updateMe } from '@/services';
import {
  borderWidth,
  componentTokens,
  sizing,
  spacing,
  tabularNums,
} from '@/theme';
import type { RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileEdit'>;

type GenderVal = 'male' | 'female' | 'other';

interface GenderOption {
  value: GenderVal;
  label: string;
}

const GENDER_OPTIONS: readonly GenderOption[] = [
  { value: 'male', label: 'Nam' },
  { value: 'female', label: 'Nữ' },
  { value: 'other', label: 'Khác' },
];

const PHONE_REGEX = /^(0|\+84)\d{9}$/;
const HTTP_REGEX = /^https?:\/\/.+/i;

function normGender(raw?: string | null): GenderVal | null {
  if (raw === 'male' || raw === 'female' || raw === 'other') {
    return raw;
  }
  return null;
}

function getGenderLabel(val: GenderVal | null): string {
  const found = GENDER_OPTIONS.find(item => item.value === val);
  return found ? found.label : 'Chọn giới tính';
}

function toDisplayDate(raw?: string | null): string {
  if (!raw) {
    return '';
  }
  const clean = raw.trim();
  const ymd = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (ymd) {
    return `${ymd[3]}/${ymd[2]}/${ymd[1]}`;
  }
  return clean;
}

function parseBirthDate(raw: string): { ok: boolean; iso: string | null } {
  const clean = raw.trim();
  if (!clean) {
    return { ok: true, iso: null };
  }

  let day = 0;
  let month = 0;
  let year = 0;

  const dmy = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(clean);
  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(clean);

  if (dmy) {
    day = Number(dmy[1]);
    month = Number(dmy[2]);
    year = Number(dmy[3]);
  } else if (ymd) {
    year = Number(ymd[1]);
    month = Number(ymd[2]);
    day = Number(ymd[3]);
  } else {
    return { ok: false, iso: null };
  }

  const now = new Date();
  if (year < 1900 || year > now.getFullYear() || month < 1 || month > 12) {
    return { ok: false, iso: null };
  }

  const dt = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day ||
    dt.getTime() > now.getTime()
  ) {
    return { ok: false, iso: null };
  }

  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(
    2,
    '0',
  )}`;
  return { ok: true, iso };
}

export function ProfileEditScreen({ navigation }: Props) {
  const { user, refreshProfile } = useAuth();
  const { showToast } = useUi();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [birthDateText, setBirthDateText] = useState(
    toDisplayDate(user?.birthDate),
  );
  const [gender, setGender] = useState<GenderVal | null>(
    normGender(user?.gender),
  );
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [showAvatarInput, setShowAvatarInput] = useState(false);
  const [showGenderSheet, setShowGenderSheet] = useState(false);

  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [nameErr, setNameErr] = useState('');
  const [phoneErr, setPhoneErr] = useState('');
  const [birthErr, setBirthErr] = useState('');
  const [avatarErr, setAvatarErr] = useState('');

  if (!user) {
    return (
      <FormScreenTemplate
        title="Chỉnh sửa hồ sơ"
        onBack={() => navigation.goBack()}
      >
        <SystemState
          state="empty"
          title="Cần đăng nhập"
          message="Đăng nhập tài khoản GiftMatch để cập nhật thông tin cá nhân của bạn."
          actionLabel="Đăng nhập ngay"
          onAction={() => navigation.navigate('Login')}
        />
      </FormScreenTemplate>
    );
  }

  const cleanPreviewUri = HTTP_REGEX.test(avatarUrl.trim())
    ? avatarUrl.trim()
    : undefined;

  async function handleSave() {
    if (saving) {
      return;
    }

    setErr('');
    setNameErr('');
    setPhoneErr('');
    setBirthErr('');
    setAvatarErr('');

    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanAvatar = avatarUrl.trim();
    const parsedDate = parseBirthDate(birthDateText);

    let valid = true;

    if (!cleanName) {
      setNameErr('Vui lòng nhập họ và tên.');
      valid = false;
    } else if (cleanName.length > 200) {
      setNameErr('Họ và tên tối đa 200 ký tự.');
      valid = false;
    }

    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      setPhoneErr('Số điện thoại không hợp lệ (VD: 0901234567).');
      valid = false;
    }

    if (!parsedDate.ok) {
      setBirthErr('Ngày sinh theo định dạng DD/MM/YYYY.');
      valid = false;
    }

    if (cleanAvatar && !HTTP_REGEX.test(cleanAvatar)) {
      setAvatarErr('URL ảnh phải bắt đầu bằng http:// hoặc https://.');
      valid = false;
    }

    if (!valid) {
      return;
    }

    const payload: Record<string, unknown> = {
      fullName: cleanName,
    };

    if (cleanPhone) {
      payload.phone = cleanPhone;
    } else if (user?.phone) {
      payload.phone = null;
    }

    if (parsedDate.iso) {
      payload.birthDate = parsedDate.iso;
    } else if (user?.birthDate) {
      payload.birthDate = null;
    }

    if (gender) {
      payload.gender = gender;
    } else if (user?.gender) {
      payload.gender = null;
    }

    if (cleanAvatar) {
      payload.avatarUrl = cleanAvatar;
    } else if (user?.avatarUrl) {
      payload.avatarUrl = null;
    }

    setSaving(true);
    try {
      await updateMe(payload);
      await refreshProfile();
      showToast('Đã cập nhật hồ sơ cá nhân.');
      navigation.goBack();
    } catch (e) {
      const apiErr = parseApiErr(e);
      setErr(apiErr.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <FormScreenTemplate
      title="Chỉnh sửa hồ sơ"
      onBack={() => navigation.goBack()}
      footer={
        <View style={styles.footerActions}>
          <Button
            label="Lưu thay đổi"
            variant="primary"
            fullWidth
            loading={saving}
            onPress={handleSave}
          />
          <Button
            label="Xóa tài khoản"
            variant="ghost"
            size="sm"
            fullWidth
            disabled={saving}
            onPress={() => navigation.navigate('DeleteAccount')}
          />
        </View>
      }
    >
      <View style={styles.avatarBlock}>
        <Avatar
          name={fullName.trim() || user?.fullName || undefined}
          uri={cleanPreviewUri}
          size={sizing.navGigiOrbSize}
        />
        <TextLink
          label={showAvatarInput ? 'Ẩn đường dẫn ảnh' : 'Đổi ảnh đại diện'}
          onPress={() => setShowAvatarInput(val => !val)}
        />
      </View>

      {showAvatarInput ? (
        <Input
          label="URL ảnh đại diện (http/https)"
          value={avatarUrl}
          onChangeText={val => {
            setAvatarUrl(val);
            if (avatarErr) {
              setAvatarErr('');
            }
          }}
          placeholder="https://..."
          autoCapitalize="none"
          autoCorrect={false}
          error={avatarErr || undefined}
        />
      ) : null}

      {err ? <InlineAlert tone="error" message={err} /> : null}

      <Input
        label="Họ và tên *"
        value={fullName}
        onChangeText={val => {
          setFullName(val);
          if (nameErr) {
            setNameErr('');
          }
        }}
        placeholder="Nhập họ và tên"
        maxLength={200}
        error={nameErr || undefined}
      />

      <Input
        label="Email"
        readOnly
        value={user.email ?? ''}
        rightSlot={
          user.email ? (
            <Badge label="✓ Đã xác thực" tone="success" />
          ) : undefined
        }
      />

      <Input
        label="Số điện thoại"
        value={phone}
        onChangeText={val => {
          setPhone(val);
          if (phoneErr) {
            setPhoneErr('');
          }
        }}
        keyboardType="phone-pad"
        placeholder="0901234567"
        maxLength={15}
        style={tabularNums}
        error={phoneErr || undefined}
      />

      <View style={styles.twoColRow}>
        <View style={styles.colItem}>
          <Input
            label="Ngày sinh"
            value={birthDateText}
            onChangeText={val => {
              setBirthDateText(val);
              if (birthErr) {
                setBirthErr('');
              }
            }}
            placeholder="DD/MM/YYYY"
            maxLength={10}
            style={tabularNums}
            error={birthErr || undefined}
          />
        </View>

        <View style={styles.colItem}>
          <View style={styles.selectWrap}>
            <AppText variant="caption" color="textPrimary">
              Giới tính
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chọn giới tính"
              onPress={() => setShowGenderSheet(true)}
              style={({ pressed }) => [
                styles.selectField,
                pressed ? styles.pressed : undefined,
              ]}
            >
              <AppText
                variant="body"
                color={gender ? 'textPrimary' : 'textMuted'}
                numberOfLines={1}
                style={styles.flex1}
              >
                {getGenderLabel(gender)}
              </AppText>
              <Icon name="chevronRight" size="xs" color="iconSecondary" />
            </Pressable>
          </View>
        </View>
      </View>

      <BottomSheet
        visible={showGenderSheet}
        title="Chọn giới tính"
        onClose={() => setShowGenderSheet(false)}
      >
        <View style={styles.sheetList}>
          {GENDER_OPTIONS.map(item => (
            <SelectionTile
              key={item.value}
              title={item.label}
              selected={gender === item.value}
              onPress={() => {
                setGender(item.value);
                setShowGenderSheet(false);
              }}
            />
          ))}
        </View>
      </BottomSheet>
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  avatarBlock: {
    alignItems: 'center',
    gap: spacing[10],
    paddingVertical: spacing[8],
  },
  twoColRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  colItem: {
    flex: 1,
  },
  selectWrap: {
    gap: spacing[6],
    width: '100%',
  },
  selectField: {
    height: componentTokens.input.height,
    backgroundColor: componentTokens.input.bg,
    borderRadius: componentTokens.input.radius,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.border,
    paddingHorizontal: spacing[14],
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  pressed: {
    opacity: 0.85,
  },
  sheetList: {
    gap: spacing[10],
  },
  footerActions: {
    gap: spacing[8],
  },
});
