import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Avatar, Badge } from '@/components';
import { borderWidth, colors, radius, shadows, spacing } from '@/theme';
import type { Recipient } from '@/types';
import { fmtDateVi } from '@/utils';
import { fmtBudget, genderLabel } from './gigiHelpers';

interface GigiProfileCardProps {
  profile: Recipient;
  relLabel: string;
  getSlugLabel: (slug?: string | null) => string;
  onChangePress: () => void;
}

export function GigiProfileCard({
  profile,
  relLabel,
  getSlugLabel,
  onChangePress,
}: GigiProfileCardProps) {
  const pGender = genderLabel(profile.gender);
  const pBirth = profile.birthday ? fmtDateVi(profile.birthday) : '';
  const pBudget = fmtBudget(profile.budgetMin, profile.budgetMax);
  const pInterests = profile.interestSlugs?.length
    ? profile.interestSlugs.map(getSlugLabel).join(', ')
    : '';
  const pAvoid =
    profile.avoidNotes?.trim() ||
    (profile.avoidSlugs?.length
      ? profile.avoidSlugs.map(getSlugLabel).join(', ')
      : '');
  const pNotes = profile.notes?.trim() ?? '';
  const hasDetail = Boolean(
    pGender || pBirth || pBudget || pInterests || pAvoid || pNotes,
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headLeft}>
          <Avatar name={profile.name} size="sm" />
          <View style={styles.headText}>
            <View style={styles.nameRow}>
              <AppText
                variant="bodySemibold"
                color="textPrimary"
                numberOfLines={1}
              >
                {profile.name}
              </AppText>
              <Badge label={relLabel} tone="brand" />
            </View>
            <AppText variant="micro" color="textSecondary">
              Hồ sơ đã chọn
            </AppText>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={onChangePress}
          style={styles.changeBtn}
        >
          <AppText variant="caption" color="textBrand">
            Đổi
          </AppText>
        </Pressable>
      </View>

      {hasDetail ? (
        <View style={styles.details}>
          {pGender ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Giới tính
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textPrimary"
                style={styles.val}
              >
                {pGender}
              </AppText>
            </View>
          ) : null}
          {pBirth ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Ngày sinh
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textPrimary"
                style={styles.val}
              >
                {pBirth}
              </AppText>
            </View>
          ) : null}
          {pBudget ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Ngân sách
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textBrand"
                tabularNums
                style={styles.val}
              >
                {pBudget}
              </AppText>
            </View>
          ) : null}
          {pInterests ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Sở thích
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textPrimary"
                style={styles.val}
              >
                {pInterests}
              </AppText>
            </View>
          ) : null}
          {pAvoid ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Cần tránh
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textError"
                style={styles.val}
              >
                {pAvoid}
              </AppText>
            </View>
          ) : null}
          {pNotes ? (
            <View style={styles.row}>
              <AppText variant="caption" color="textSecondary">
                Ghi chú
              </AppText>
              <AppText
                variant="bodyCompactMedium"
                color="textPrimary"
                style={styles.val}
              >
                {pNotes}
              </AppText>
            </View>
          ) : null}
        </View>
      ) : (
        <AppText variant="caption" color="textSecondary">
          Hồ sơ chưa có thêm ghi chú — bạn có thể nhắn thêm dịp tặng hoặc ngân
          sách.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    padding: spacing[14],
    gap: spacing[10],
    ...shadows.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  headLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  headText: {
    flex: 1,
    gap: spacing[2],
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  changeBtn: {
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[4],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  details: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[10],
    gap: spacing[6],
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  val: {
    flex: 1,
    textAlign: 'right',
  },
});
