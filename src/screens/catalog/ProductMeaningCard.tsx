import React, { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Card, Icon, Icon2D } from '@/components';
import { borderWidth, colors, defaultHitSlop, radius, spacing } from '@/theme';
import type { GiftProduct } from '@/types';
import {
  getFitTagsText,
  getMeaningHeading,
  parseDescriptionBlocks,
} from '@/utils';

const COLLAPSE_CHAR_LIMIT = 150;

export interface ProductMeaningCardProps {
  item: GiftProduct;
  targetName?: string;
}

export function ProductMeaningCard({
  item,
  targetName,
}: ProductMeaningCardProps) {
  const [expanded, setExpanded] = useState(false);

  const meaningQuote = (item.customMeaningText ?? '').trim();
  const blocks = parseDescriptionBlocks(item.description);
  const fullDescText = blocks.map(b => b.text).join(' ');
  const isLong =
    fullDescText.length > COLLAPSE_CHAR_LIMIT || blocks.length > 2;

  const fallbackText =
    'Món quà được tuyển chọn tinh tế, phù hợp gửi tặng những dịp đặc biệt.';

  const nonMetaBlocks = blocks.filter(b => b.kind !== 'meta');
  const previewText =
    nonMetaBlocks.find(b => b.kind === 'text')?.text ??
    nonMetaBlocks.map(b => b.text).join(' · ') ??
    '';

  const handleToggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(prev => !prev);
  };

  return (
    <Card padding={spacing[14]} style={styles.card}>
      <View style={styles.head}>
        <Icon2D name="luuTang" size="sm" />
        <View style={styles.flex1}>
          <AppText
            variant="bodyCompactMedium"
            color="textPrimary"
            numberOfLines={1}
          >
            Ý nghĩa: {getMeaningHeading(item)}
          </AppText>
          <AppText variant="micro" color="textBrand" numberOfLines={1}>
            {getFitTagsText(item, targetName)}
          </AppText>
        </View>
      </View>

      {meaningQuote ? (
        <View style={styles.quoteBox}>
          <AppText variant="caption" color="textPrimary" style={styles.quoteTxt}>
            “{meaningQuote}”
          </AppText>
        </View>
      ) : null}

      {blocks.length > 0 ? (
        <View style={styles.descWrap}>
          {expanded || !isLong ? (
            blocks.map((block, idx) => {
              if (block.kind === 'meta') {
                return (
                  <AppText
                    key={`${idx}-${block.kind}`}
                    variant="micro"
                    color="textMuted"
                    style={styles.metaTxt}
                  >
                    {block.text}
                  </AppText>
                );
              }
              if (block.kind === 'heading') {
                return (
                  <AppText
                    key={`${idx}-${block.kind}`}
                    variant="caption"
                    color="textPrimary"
                    style={styles.headingTxt}
                  >
                    {block.text}
                  </AppText>
                );
              }
              if (block.kind === 'bullet') {
                return (
                  <View key={`${idx}-${block.kind}`} style={styles.bulletRow}>
                    <AppText variant="caption" color="textBrand">
                      •
                    </AppText>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={[styles.flex1, styles.bodyTxt]}
                    >
                      {block.text}
                    </AppText>
                  </View>
                );
              }
              if (block.kind === 'subbullet') {
                return (
                  <View
                    key={`${idx}-${block.kind}`}
                    style={styles.subBulletRow}
                  >
                    <AppText variant="micro" color="textMuted">
                      ◦
                    </AppText>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={[styles.flex1, styles.bodyTxt]}
                    >
                      {block.text}
                    </AppText>
                  </View>
                );
              }
              return (
                <AppText
                  key={`${idx}-${block.kind}`}
                  variant="caption"
                  color="textSecondary"
                  style={styles.bodyTxt}
                >
                  {block.text}
                </AppText>
              );
            })
          ) : (
            <>
              {blocks[0]?.kind === 'meta' ? (
                <AppText
                  variant="micro"
                  color="textMuted"
                  numberOfLines={1}
                  style={styles.metaTxt}
                >
                  {blocks[0].text}
                </AppText>
              ) : null}
              {previewText ? (
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={3}
                  style={styles.bodyTxt}
                >
                  {previewText}
                </AppText>
              ) : null}
            </>
          )}
        </View>
      ) : !meaningQuote ? (
        <AppText variant="caption" color="textSecondary" style={styles.bodyTxt}>
          {fallbackText}
        </AppText>
      ) : null}

      {isLong ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          hitSlop={defaultHitSlop}
          onPress={handleToggle}
          style={({ pressed }) => [
            styles.toggleBtn,
            pressed ? styles.toggleBtnPressed : undefined,
          ]}
        >
          <AppText variant="micro" color="textBrand">
            {expanded ? 'Thu gọn' : 'Xem thêm mô tả'}
          </AppText>
          <View style={expanded ? styles.chevronUp : styles.chevronDown}>
            <Icon name="chevronRight" size={14} color="iconBrand" />
          </View>
        </Pressable>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    gap: spacing[10],
  },
  flex1: {
    flex: 1,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  quoteBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[8],
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  quoteTxt: {
    fontWeight: '400',
    lineHeight: 18,
  },
  descWrap: {
    gap: spacing[6],
  },
  metaTxt: {
    fontWeight: '500',
    lineHeight: 16,
  },
  headingTxt: {
    fontWeight: '600',
    marginTop: spacing[4],
  },
  bodyTxt: {
    fontWeight: '400',
    lineHeight: 19,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[6],
    paddingLeft: spacing[2],
  },
  subBulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[6],
    paddingLeft: spacing[14],
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[4],
    paddingTop: spacing[8],
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
  },
  toggleBtnPressed: {
    opacity: 0.72,
  },
  chevronDown: {
    transform: [{ rotate: '90deg' }],
  },
  chevronUp: {
    transform: [{ rotate: '-90deg' }],
  },
});
