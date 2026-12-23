import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  BottomSheet,
  Button,
  Icon,
  InlineAlert,
  Input,
} from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { WishlistShare } from '@/types';

export interface WishlistShareSheetProps {
  visible: boolean;
  share: WishlistShare | null;
  shareUrl: string;
  itemCount: number;
  saving: boolean;
  onEnable: (publicTitle: string) => void;
  onDisable: () => void;
  onCopy: () => void;
  onShare: () => void;
  onPreview: () => void;
  onClose: () => void;
}

export function WishlistShareSheet({
  visible,
  share,
  shareUrl,
  itemCount,
  saving,
  onEnable,
  onDisable,
  onCopy,
  onShare,
  onPreview,
  onClose,
}: WishlistShareSheetProps) {
  const [title, setTitle] = useState(share?.publicTitle ?? '');

  useEffect(() => {
    if (visible) {
      setTitle(share?.publicTitle ?? '');
    }
  }, [visible, share?.publicTitle]);

  const isActive = Boolean(share?.isActive && shareUrl);

  return (
    <BottomSheet
      visible={visible}
      title="Chia sẻ Wishlist"
      avoidKeyboard
      onClose={onClose}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Input
          label="Tiêu đề công khai (tuỳ chọn)"
          value={title}
          onChangeText={setTitle}
          placeholder="Ví dụ: Quà sinh nhật của tôi"
          maxLength={150}
        />

        {isActive && share ? (
          <>
            <View style={styles.statusBox}>
              <View style={styles.statusTop}>
                <Badge label="Đang công khai" tone="success" />
                <AppText variant="micro" color="textSecondary" tabularNums>
                  {`${share.viewCount} lượt xem`}
                </AppText>
              </View>
              <View style={styles.urlBox}>
                <AppText variant="caption" color="textPrimary" numberOfLines={2}>
                  {shareUrl}
                </AppText>
              </View>
              <View style={styles.quickRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={onCopy}
                  style={styles.quickPill}
                >
                  <Icon name="copy" size={14} color="iconPrimary" />
                  <AppText variant="caption" color="textPrimary">
                    Sao chép
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onShare}
                  style={styles.quickPill}
                >
                  <Icon name="share" size={14} color="iconPrimary" />
                  <AppText variant="caption" color="textPrimary">
                    Chia sẻ
                  </AppText>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  onPress={onPreview}
                  style={styles.quickPill}
                >
                  <Icon name="eye" size={14} color="iconPrimary" />
                  <AppText variant="caption" color="textPrimary">
                    Xem thử
                  </AppText>
                </Pressable>
              </View>
            </View>

            <AppText variant="micro" color="textMuted">
              Cập nhật tiêu đề sẽ tạo liên kết mới và vô hiệu hóa liên kết cũ.
            </AppText>

            <Button
              label="Cập nhật & tạo link mới"
              variant="primary"
              size="md"
              fullWidth
              loading={saving}
              onPress={() => onEnable(title)}
            />
            <Button
              label="Tắt chia sẻ"
              variant="destructive"
              size="md"
              fullWidth
              disabled={saving}
              onPress={onDisable}
            />
          </>
        ) : (
          <>
            {itemCount === 0 ? (
              <InlineAlert
                tone="info"
                message="Hãy thêm ít nhất 1 món quà vào Wishlist trước khi tạo liên kết chia sẻ."
              />
            ) : (
              <AppText variant="caption" color="textSecondary">
                Khi bật chia sẻ, bất kỳ ai có liên kết đều có thể xem danh sách
                quà của bạn mà không cần đăng nhập.
              </AppText>
            )}
            <Button
              label="Tạo liên kết chia sẻ"
              variant="primary"
              size="md"
              fullWidth
              loading={saving}
              disabled={itemCount === 0}
              leftIcon={<Icon name="share" size={15} color="iconOnBrand" />}
              onPress={() => onEnable(title)}
            />
          </>
        )}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  scroll: {
    maxHeight: 440,
  },
  body: {
    gap: spacing[12],
    paddingBottom: spacing[8],
  },
  statusBox: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing[12],
    gap: spacing[8],
  },
  statusTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  urlBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[8],
  },
  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  quickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
});
