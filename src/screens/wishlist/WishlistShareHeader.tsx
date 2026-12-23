import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Icon, ToggleSwitch } from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { WishlistShare } from '@/types';
import { fmtVnd } from '@/utils';

export type WishlistFilterMode = 'ALL' | 'DROP';

export interface WishlistShareHeaderProps {
  share: WishlistShare | null;
  shareUrl: string;
  shareBusy: boolean;
  totalCount: number;
  dropCount: number;
  totalDrop: number;
  filterMode: WishlistFilterMode;
  onToggleShare: (next: boolean) => void;
  onCopy: () => void;
  onShare: () => void;
  onPreview: () => void;
  onOpenShareSheet: () => void;
  onChangeFilter: (mode: WishlistFilterMode) => void;
}

export function WishlistShareHeader({
  share,
  shareUrl,
  shareBusy,
  totalCount,
  dropCount,
  totalDrop,
  filterMode,
  onToggleShare,
  onCopy,
  onShare,
  onPreview,
  onOpenShareSheet,
  onChangeFilter,
}: WishlistShareHeaderProps) {
  const isShared = Boolean(share?.isActive);

  return (
    <View style={styles.listHeader}>
      <Card
        padding={spacing[14]}
        style={[
          styles.shareCard,
          isShared ? styles.shareCardActive : undefined,
        ]}
      >
        <View style={styles.shareTop}>
          <View style={styles.shareInfo}>
            <View style={styles.shareBadgeRow}>
              <Badge
                label={isShared ? 'Đang công khai' : 'Riêng tư'}
                tone={isShared ? 'success' : 'muted'}
              />
              {isShared && share ? (
                <AppText variant="micro" color="textSecondary" tabularNums>
                  {`${share.viewCount} lượt xem`}
                </AppText>
              ) : null}
            </View>
            <AppText
              variant="bodyCompactMedium"
              color="textPrimary"
              numberOfLines={1}
            >
              {share?.publicTitle?.trim() ||
                (isShared
                  ? 'Bạn bè có thể xem qua liên kết'
                  : 'Chỉ mình bạn nhìn thấy')}
            </AppText>
          </View>
          <ToggleSwitch
            compact
            value={isShared}
            disabled={shareBusy}
            onChange={onToggleShare}
          />
        </View>

        <View style={styles.shareActions}>
          {isShared && shareUrl ? (
            <>
              <Pressable
                accessibilityRole="button"
                onPress={onCopy}
                style={styles.surfacePill}
              >
                <Icon name="copy" size={13} color="iconPrimary" />
                <AppText variant="caption" color="textPrimary">
                  Sao chép
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onShare}
                style={styles.surfacePill}
              >
                <Icon name="share" size={13} color="iconPrimary" />
                <AppText variant="caption" color="textPrimary">
                  Chia sẻ
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onPreview}
                style={styles.surfacePill}
              >
                <Icon name="eye" size={13} color="iconPrimary" />
                <AppText variant="caption" color="textPrimary">
                  Xem thử
                </AppText>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={onOpenShareSheet}
                style={styles.brandPill}
              >
                <Icon name="edit" size={13} color="iconBrand" />
                <AppText variant="caption" color="textBrand">
                  Tùy chỉnh
                </AppText>
              </Pressable>
            </>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={onOpenShareSheet}
              style={styles.brandPill}
            >
              <Icon name="edit" size={13} color="iconBrand" />
              <AppText variant="caption" color="textBrand">
                Tùy chỉnh tiêu đề & chia sẻ
              </AppText>
            </Pressable>
          )}
        </View>
      </Card>

      {dropCount > 0 ? (
        <View style={styles.dropBanner}>
          <Icon name="sparklesFilled" size={15} color="textSuccess" />
          <AppText
            variant="caption"
            color="textSuccess"
            tabularNums
            style={styles.flex1}
          >
            {`${dropCount} món đang giảm tổng ${fmtVnd(totalDrop)} so với lúc lưu`}
          </AppText>
        </View>
      ) : null}

      {dropCount > 0 ? (
        <View style={styles.filterRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => onChangeFilter('ALL')}
            style={[
              styles.filterPill,
              filterMode === 'ALL'
                ? styles.filterPillActive
                : styles.filterPillIdle,
            ]}
          >
            <AppText
              variant="caption"
              color={filterMode === 'ALL' ? 'textOnPrimary' : 'textSecondary'}
              tabularNums
            >
              {`Tất cả (${totalCount})`}
            </AppText>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => onChangeFilter('DROP')}
            style={[
              styles.filterPill,
              filterMode === 'DROP'
                ? styles.filterPillActive
                : styles.filterPillIdle,
            ]}
          >
            <AppText
              variant="caption"
              color={filterMode === 'DROP' ? 'textOnPrimary' : 'textSecondary'}
              tabularNums
            >
              {`Đang giảm giá (${dropCount})`}
            </AppText>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  listHeader: {
    gap: spacing[12],
    paddingBottom: spacing[4],
  },
  shareCard: {
    gap: spacing[10],
  },
  shareCardActive: {
    borderColor: colors.borderBrandSoft,
  },
  shareTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
  },
  shareInfo: {
    flex: 1,
    gap: spacing[4],
  },
  shareBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  shareActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  surfacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  brandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  dropBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[10],
    borderRadius: radius.card,
    backgroundColor: colors.successSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSuccess,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  filterPill: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
  },
});
