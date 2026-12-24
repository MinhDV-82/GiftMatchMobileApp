import React from 'react';
import {
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  Badge,
  BottomSheet,
  Button,
  Chip,
  Divider,
  Icon,
  ToggleSwitch,
} from '@/components';
import { borderWidth, colors, defaultHitSlop, radius, spacing } from '@/theme';
import type { NotifSettings } from '@/types';

export type OsNotifStatus = 'granted' | 'denied' | 'blocked';

export interface NotifSettingsSheetProps {
  visible: boolean;
  email?: string | null;
  osStatus: OsNotifStatus;
  settings: NotifSettings;
  saving: boolean;
  onRequestOsPermission: () => void;
  onUpdate: (patch: Partial<NotifSettings>) => void;
  onClose: () => void;
}

export function NotifSettingsSheet({
  visible,
  email,
  osStatus,
  settings,
  saving,
  onRequestOsPermission,
  onUpdate,
  onClose,
}: NotifSettingsSheetProps) {
  const appOn = Boolean(settings.channelInApp ?? true);
  const emailOn = Boolean(settings.channelEmail ?? true);
  const r7 = Boolean(settings.remindEvent7Days ?? true);
  const r3 = Boolean(settings.remindEvent3Days ?? true);
  const r1 = Boolean(settings.remindEvent1Day ?? true);
  const rHol = Boolean(settings.remindSpecialHolidays ?? true);

  const isGranted = osStatus === 'granted';
  const isBlocked = osStatus === 'blocked';

  return (
    <BottomSheet
      visible={visible}
      title="Cài đặt thông báo nhắc lịch"
      onClose={onClose}
      style={styles.sheet}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.body}
      >
        <View style={styles.permCard}>
          <View style={styles.permTop}>
            <View style={styles.permIcon}>
              <Icon
                name={isGranted ? 'bellFilled' : 'bell'}
                size="sm"
                color={isGranted ? 'iconBrand' : 'iconSecondary'}
              />
            </View>
            <View style={styles.flex1}>
              <AppText variant="bodyCompactMedium" color="textPrimary">
                Quyền thông báo thiết bị
              </AppText>
              <AppText variant="micro" color="textSecondary">
                {isGranted
                  ? 'Thiết bị đã cho phép GiftMatch gửi thông báo nhắc sự kiện.'
                  : isBlocked
                  ? 'Bạn đã tắt quyền thông báo trong Cài đặt máy.'
                  : 'Cấp quyền trên máy để nhận thông báo nhắc ngày quan trọng.'}
              </AppText>
            </View>
            <Badge
              label={isGranted ? 'Đã cấp' : 'Chưa cấp'}
              tone={isGranted ? 'success' : 'warning'}
            />
          </View>

          {!isGranted ? (
            <Button
              label={
                isBlocked || Platform.OS === 'ios'
                  ? 'Mở Cài đặt thiết bị'
                  : 'Cấp quyền thông báo'
              }
              variant="secondary"
              size="sm"
              fullWidth
              loading={saving}
              onPress={() => {
                if (isBlocked || Platform.OS === 'ios') {
                  Linking.openSettings().catch(() => {});
                  return;
                }
                onRequestOsPermission();
              }}
            />
          ) : null}
        </View>

        <View style={styles.section}>
          <AppText variant="micro" color="textMuted">
            KÊNH NHẬN THÔNG BÁO
          </AppText>

          <View style={styles.groupBox}>
            <View style={styles.row}>
              <View style={styles.flex1}>
                <AppText variant="bodyCompactMedium" color="textPrimary">
                  Thông báo qua ứng dụng
                </AppText>
                <AppText variant="micro" color="textSecondary">
                  Nhắc trực tiếp trên điện thoại và trong app
                </AppText>
              </View>
              <ToggleSwitch
                value={appOn}
                disabled={saving}
                onChange={next =>
                  onUpdate({ channelInApp: next, channelWebPush: next })
                }
              />
            </View>

            <Divider />

            <View style={styles.row}>
              <View style={styles.flex1}>
                <AppText variant="bodyCompactMedium" color="textPrimary">
                  Thông báo qua Email
                </AppText>
                <AppText
                  variant="micro"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  {email
                    ? `Gửi nhắc sự kiện tới ${email}`
                    : 'Gửi email nhắc trước ngày quan trọng'}
                </AppText>
              </View>
              <ToggleSwitch
                value={emailOn}
                disabled={saving}
                onChange={next => onUpdate({ channelEmail: next })}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <AppText variant="micro" color="textMuted">
            THỜI ĐIỂM NHẮC TRƯỚC
          </AppText>
          <View style={styles.chipsWrap}>
            <Chip
              variant="criteria"
              label="Trước 7 ngày"
              selected={r7}
              onPress={() => onUpdate({ remindEvent7Days: !r7 })}
            />
            <Chip
              variant="criteria"
              label="Trước 3 ngày"
              selected={r3}
              onPress={() => onUpdate({ remindEvent3Days: !r3 })}
            />
            <Chip
              variant="criteria"
              label="Trước 1 ngày"
              selected={r1}
              onPress={() => onUpdate({ remindEvent1Day: !r1 })}
            />
            <Chip
              variant="criteria"
              label="Ngày lễ lớn VN"
              selected={rHol}
              onPress={() => onUpdate({ remindSpecialHolidays: !rHol })}
            />
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          hitSlop={defaultHitSlop}
          onPress={() => Linking.openSettings().catch(() => {})}
          style={styles.sysLink}
        >
          <AppText variant="micro" color="textSecondary">
            Quản lý chi tiết trong Cài đặt hệ thống ›
          </AppText>
        </Pressable>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheet: {
    maxHeight: '88%',
  },
  flex1: {
    flex: 1,
  },
  body: {
    gap: spacing[14],
    paddingBottom: spacing[8],
  },
  permCard: {
    padding: spacing[12],
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    gap: spacing[10],
  },
  permTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  permIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: {
    gap: spacing[8],
  },
  groupBox: {
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[10],
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  sysLink: {
    alignSelf: 'center',
    paddingVertical: spacing[4],
  },
});
