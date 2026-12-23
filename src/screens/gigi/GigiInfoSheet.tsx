import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, BottomSheet, Button, Chip, Icon, Input } from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { MatchingOptionsRes } from '@/types';
import { formatGenderLabel } from '@/utils';
import { type GigiCriteriaState, normalizeGender } from './useGigiChat';

interface GigiInfoSheetProps {
  visible: boolean;
  editMode: boolean;
  submitting: boolean;
  options: MatchingOptionsRes;
  criteria: GigiCriteriaState;
  targetLabel: string;
  occasionLabel: string;
  budgetLabel: string;
  getSlugLabel: (slug?: string | null) => string;
  onUpdateCriteria: (patch: Partial<GigiCriteriaState>) => void;
  onToggleSlug: (
    key: 'interestSlugs' | 'meaningSlugs' | 'avoidSlugs',
    slug: string,
  ) => void;
  onToggleEditMode: () => void;
  onChangeRecipient: () => void;
  onSubmit: () => void;
  onClose: () => void;
}

export function GigiInfoSheet({
  visible,
  editMode,
  submitting,
  options,
  criteria,
  targetLabel,
  occasionLabel,
  budgetLabel,
  getSlugLabel,
  onUpdateCriteria,
  onToggleSlug,
  onToggleEditMode,
  onChangeRecipient,
  onSubmit,
  onClose,
}: GigiInfoSheetProps) {
  const genderLabel = formatGenderLabel(criteria.gender);

  return (
    <BottomSheet
      visible={visible}
      title="Thông tin GiGi đã ghi nhận"
      onClose={onClose}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.body}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Người nhận
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={targetLabel ? 'textPrimary' : 'textMuted'}
            >
              {targetLabel || 'Chưa chọn'}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Giới tính
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={genderLabel ? 'textPrimary' : 'textMuted'}
            >
              {genderLabel || 'Chưa rõ'}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Dịp tặng
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={occasionLabel ? 'textPrimary' : 'textMuted'}
            >
              {occasionLabel || criteria.recipientBirth || 'Chưa rõ'}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Ngân sách
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={budgetLabel ? 'textBrand' : 'textMuted'}
              tabularNums
            >
              {budgetLabel || 'Chưa xác định'}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Sở thích
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={
                criteria.interestSlugs.length > 0 ? 'textPrimary' : 'textMuted'
              }
              style={styles.summaryVal}
            >
              {criteria.interestSlugs.length > 0
                ? criteria.interestSlugs.map(getSlugLabel).join(', ')
                : 'Chưa rõ'}
            </AppText>
          </View>
          <View style={styles.summaryRow}>
            <AppText variant="caption" color="textSecondary">
              Cần tránh
            </AppText>
            <AppText
              variant="bodyCompactMedium"
              color={
                criteria.avoidNotes.trim() || criteria.avoidSlugs.length > 0
                  ? 'textError'
                  : 'textMuted'
              }
              style={styles.summaryVal}
            >
              {criteria.avoidNotes.trim() ||
                (criteria.avoidSlugs.length > 0
                  ? criteria.avoidSlugs.map(getSlugLabel).join(', ')
                  : 'Không có')}
            </AppText>
          </View>
        </View>

        <View style={styles.toggleRow}>
          <Pressable
            accessibilityRole="button"
            onPress={onChangeRecipient}
            style={styles.softBrandPill}
          >
            <Icon name="users" size={13} color="iconBrand" />
            <AppText variant="caption" color="textBrand">
              Đổi hồ sơ
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={onToggleEditMode}
            style={styles.softSurfacePill}
          >
            <Icon name="edit" size={13} color="iconSecondary" />
            <AppText variant="caption" color="textPrimary">
              {editMode ? 'Ẩn chỉnh nhanh' : 'Chỉnh nhanh'}
            </AppText>
          </Pressable>
        </View>

        {editMode ? (
          <View style={styles.editSection}>
            {options.relationships.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Mối quan hệ
                </AppText>
                <View style={styles.chipWrap}>
                  {options.relationships.map(item => (
                    <Chip
                      key={item.value}
                      label={item.label}
                      variant="filter"
                      selected={criteria.relationship === item.value}
                      onPress={() =>
                        onUpdateCriteria({
                          recipientId: null,
                          recipientName: '',
                          relationship: item.value,
                          relationshipLabel: item.label,
                        })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {options.genders.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Giới tính
                </AppText>
                <View style={styles.chipWrap}>
                  {options.genders.map(item => (
                    <Chip
                      key={item.value}
                      label={item.label}
                      variant="filter"
                      selected={normalizeGender(criteria.gender) === item.value}
                      onPress={() => onUpdateCriteria({ gender: item.value })}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {options.occasions.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Dịp tặng quà
                </AppText>
                <View style={styles.chipWrap}>
                  {options.occasions.map(item => (
                    <Chip
                      key={item.value}
                      label={item.label}
                      variant="quickPick"
                      selected={criteria.occasionSlug === item.value}
                      onPress={() =>
                        onUpdateCriteria({
                          occasionSlug: item.value,
                          occasionText: item.label,
                        })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {options.budgetPresets.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Ngân sách
                </AppText>
                <View style={styles.chipWrap}>
                  {options.budgetPresets.map(item => (
                    <Chip
                      key={item.label}
                      label={item.label}
                      variant="quickPick"
                      selected={
                        criteria.budgetMin === item.min &&
                        criteria.budgetMax === item.max
                      }
                      onPress={() =>
                        onUpdateCriteria({
                          budgetMin: item.min,
                          budgetMax: item.max,
                        })
                      }
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {options.interests.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Sở thích
                </AppText>
                <View style={styles.chipWrap}>
                  {options.interests.slice(0, 12).map(item => (
                    <Chip
                      key={item.value}
                      label={item.label}
                      variant="filter"
                      selected={criteria.interestSlugs.includes(item.value)}
                      onPress={() => onToggleSlug('interestSlugs', item.value)}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            {options.meanings.length > 0 ? (
              <View style={styles.group}>
                <AppText variant="caption" color="textSecondary">
                  Thông điệp ý nghĩa
                </AppText>
                <View style={styles.chipWrap}>
                  {options.meanings.map(item => (
                    <Chip
                      key={item.value}
                      label={item.label}
                      variant="filter"
                      selected={criteria.meaningSlugs.includes(item.value)}
                      onPress={() => onToggleSlug('meaningSlugs', item.value)}
                    />
                  ))}
                </View>
              </View>
            ) : null}

            <Input
              label="Điều cần tránh"
              value={criteria.avoidNotes}
              onChangeText={text => onUpdateCriteria({ avoidNotes: text })}
              placeholder="Ví dụ: mùi nồng, đồ ngọt..."
            />
          </View>
        ) : null}

        <Button
          label="Gợi ý quà ngay"
          variant="primary"
          size="md"
          fullWidth
          loading={submitting}
          leftIcon={
            <Icon name="sparklesFilled" size={15} color="iconOnBrand" />
          }
          onPress={onSubmit}
        />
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
  summaryCard: {
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing[14],
    gap: spacing[8],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing[12],
  },
  summaryVal: {
    flex: 1,
    textAlign: 'right',
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  softBrandPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  softSurfacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  editSection: {
    gap: spacing[12],
  },
  group: {
    gap: spacing[8],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
});
