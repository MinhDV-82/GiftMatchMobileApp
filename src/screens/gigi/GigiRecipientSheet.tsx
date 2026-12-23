import React from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, Avatar, Badge, BottomSheet, Button, Icon } from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { Recipient } from '@/types';
import { fmtDateVi } from '@/utils';
import { fmtBudget } from './gigiHelpers';

interface GigiRecipientSheetProps {
  visible: boolean;
  recipients: Recipient[];
  selectedId: number | null;
  getRelLabel: (code?: string | null) => string;
  getSlugLabel: (slug?: string | null) => string;
  onSelect: (recipient: Recipient) => void;
  onCreateNew: () => void;
  onClose: () => void;
}

export function GigiRecipientSheet({
  visible,
  recipients,
  selectedId,
  getRelLabel,
  getSlugLabel,
  onSelect,
  onCreateNew,
  onClose,
}: GigiRecipientSheetProps) {
  return (
    <BottomSheet
      visible={visible}
      title="Chọn hồ sơ người nhận"
      onClose={onClose}
    >
      {recipients.length === 0 ? (
        <View style={styles.emptyBox}>
          <AppText variant="bodyCompact" color="textSecondary">
            Bạn chưa lưu hồ sơ người nhận nào.
          </AppText>
          <Button
            label="Tạo hồ sơ mới"
            variant="primary"
            size="md"
            fullWidth
            leftIcon={<Icon name="plus" size={14} color="iconOnBrand" />}
            onPress={onCreateNew}
          />
        </View>
      ) : (
        <View style={styles.body}>
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          >
            {recipients.map(item => {
              const selected = selectedId === item.id;
              const metaParts: string[] = [];
              const itemBudget = fmtBudget(item.budgetMin, item.budgetMax);
              if (itemBudget) {
                metaParts.push(itemBudget);
              }
              if (item.interestSlugs?.length) {
                metaParts.push(
                  item.interestSlugs.slice(0, 2).map(getSlugLabel).join(', '),
                );
              }
              if (metaParts.length === 0 && item.birthday) {
                metaParts.push(fmtDateVi(item.birthday));
              }
              const metaLine = metaParts.join(' · ');
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => onSelect(item)}
                  style={[
                    styles.row,
                    selected ? styles.rowSelected : undefined,
                  ]}
                >
                  <Avatar name={item.name} size="sm" />
                  <View style={styles.rowInfo}>
                    <View style={styles.nameRow}>
                      <AppText
                        variant="bodySemibold"
                        color="textPrimary"
                        numberOfLines={1}
                      >
                        {item.name}
                      </AppText>
                      <Badge
                        label={getRelLabel(item.relationship)}
                        tone="muted"
                      />
                    </View>
                    {metaLine ? (
                      <AppText
                        variant="caption"
                        color="textSecondary"
                        numberOfLines={1}
                      >
                        {metaLine}
                      </AppText>
                    ) : null}
                  </View>
                  <Icon
                    name={selected ? 'check' : 'chevronRight'}
                    size={16}
                    color={selected ? 'iconBrand' : 'iconSecondary'}
                  />
                </Pressable>
              );
            })}
          </ScrollView>
          <Button
            label="Tạo hồ sơ mới"
            variant="secondary"
            size="md"
            fullWidth
            leftIcon={<Icon name="plus" size={14} color="iconBrand" />}
            onPress={onCreateNew}
          />
        </View>
      )}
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
  emptyBox: {
    gap: spacing[14],
    paddingVertical: spacing[8],
    alignItems: 'center',
  },
  list: {
    gap: spacing[8],
    paddingBottom: spacing[4],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[10],
  },
  rowSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderPrimary,
  },
  rowInfo: {
    flex: 1,
    gap: spacing[2],
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
});
