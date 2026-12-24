import React from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  Avatar,
  BottomSheet,
  Button,
  Card,
  Chip,
  Icon,
  ScoreCard,
  SelectionTile,
} from '@/components';
import { pickFallbackImg } from '@/screens/catalog/CatalogSheets';
import { colors, radius, spacing } from '@/theme';
import type { GiftProduct, Recipient } from '@/types';
import { fmtVnd } from '@/utils';

export interface ScoreSheetProps {
  visible: boolean;
  item: GiftProduct;
  score10: number;
  targetName: string;
  occasionText: string;
  lastGiftedDate?: string;
  onClose: () => void;
}

export function ScoreSheet({
  visible,
  item,
  score10,
  targetName,
  occasionText,
  lastGiftedDate,
  onClose,
}: ScoreSheetProps) {
  const safeScore = Math.max(0, Math.min(10, score10));
  const tasteVal = Number(
    Math.min(4, Math.max(3.2, safeScore * 0.42)).toFixed(1),
  );
  const budgetVal = Number(
    Math.min(3, Math.max(2.2, safeScore * 0.28)).toFixed(1),
  );
  const freshVal = lastGiftedDate ? 0.5 : 1.0;

  const factors = [
    {
      label: 'Đúng sở thích',
      score: (tasteVal / 4) * 100,
      valueText: `${tasteVal.toFixed(1)} / 4.0`,
      note:
        item.customMeaningText ||
        'Hợp gu quà tặng tinh tế và đúng nhu cầu chăm sóc hàng ngày.',
    },
    {
      label: 'Vừa ngân sách',
      score: (budgetVal / 3) * 100,
      valueText: `${budgetVal.toFixed(1)} / 3.0`,
      note: `Giá ${fmtVnd(item.price)} nằm gọn trong tầm giá phù hợp.`,
    },
    {
      label: 'Không phạm điều kiêng kỵ',
      score: 100,
      valueText: '2.0 / 2.0',
      note: 'Thành phần dịu nhẹ, an toàn và không gây mùi nồng khó chịu.',
    },
    {
      label: 'Không trùng quà cũ',
      score: freshVal * 100,
      valueText: `${freshVal.toFixed(1)} / 1.0`,
      note: lastGiftedDate
        ? `Từng tặng gần nhất ngày ${lastGiftedDate}.`
        : `Chưa từng tặng món này cho ${targetName} trước đây.`,
    },
  ];

  return (
    <BottomSheet visible={visible} title="Độ phù hợp" onClose={onClose}>
      <ScoreCard
        title={`Vì sao hợp với ${targetName}?`}
        subtitle={`${occasionText} · Giá ${fmtVnd(item.price)}`}
        scoreLabel={`${safeScore.toFixed(1)} / 10`}
        totalScore={safeScore * 10}
        factors={factors}
      />
      <Button
        label="Đóng"
        variant="primary"
        size="lg"
        fullWidth
        onPress={onClose}
      />
    </BottomSheet>
  );
}

export type SaveTarget = 'wishlist' | number;

export interface SaveGiftSheetProps {
  visible: boolean;
  item: GiftProduct;
  recipients: Recipient[];
  savedByRec: Record<string, number>;
  inWishlist: boolean;
  selected: SaveTarget;
  saving: boolean;
  imgBroken: boolean;
  onSelect: (target: SaveTarget) => void;
  onAddRecipient: () => void;
  onConfirm: () => void;
  onClose: () => void;
}

export function SaveGiftSheet({
  visible,
  item,
  recipients,
  savedByRec,
  inWishlist,
  selected,
  saving,
  imgBroken,
  onSelect,
  onAddRecipient,
  onConfirm,
  onClose,
}: SaveGiftSheetProps) {
  return (
    <BottomSheet visible={visible} title="Lưu món quà này" onClose={onClose}>
      <Card padding={spacing[8]} style={styles.previewRow}>
        <Image
          source={
            item.thumbnailUrl && !imgBroken
              ? { uri: item.thumbnailUrl }
              : pickFallbackImg(item)
          }
          style={styles.previewImg}
        />
        <View style={styles.flex1}>
          <AppText variant="caption" color="textPrimary" numberOfLines={1}>
            {item.name}
          </AppText>
          <AppText variant="bodySemibold" color="textPrimary" tabularNums>
            {fmtVnd(item.price)}
          </AppText>
        </View>
      </Card>

      <ScrollView
        style={styles.targetScroll}
        contentContainerStyle={styles.targetList}
        showsVerticalScrollIndicator={false}
      >
        {recipients.map(rec => (
          <SelectionTile
            key={rec.id}
            leftIcon={<Avatar name={rec.name} size="sm" />}
            title={`Tặng ${rec.name}`}
            subtitle={`${rec.relationship}${
              savedByRec[String(rec.id)] ? ' · Đã lưu trước đó' : ''
            }`}
            selected={selected === rec.id}
            onPress={() => onSelect(rec.id)}
          />
        ))}

        <SelectionTile
          leftIcon={<Icon name="heartFilled" size="sm" color="iconBrand" />}
          title="Wishlist của tôi"
          subtitle={
            inWishlist
              ? 'Đang có trong Wishlist của bạn'
              : 'Quà tôi muốn được tặng'
          }
          selected={selected === 'wishlist'}
          onPress={() => onSelect('wishlist')}
        />

        <Chip
          variant="addAction"
          label="Thêm người nhận mới"
          leftIcon={<Icon name="plus" size={14} color="iconBrand" />}
          onPress={onAddRecipient}
          style={styles.addRecChip}
        />
      </ScrollView>

      <Button
        label="Lưu lại"
        variant="primary"
        size="lg"
        fullWidth
        loading={saving}
        onPress={onConfirm}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  previewImg: {
    width: 44,
    height: 44,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted,
  },
  targetScroll: {
    maxHeight: 260,
  },
  targetList: {
    gap: spacing[8],
  },
  addRecChip: {
    width: '100%',
    height: 44,
  },
});
