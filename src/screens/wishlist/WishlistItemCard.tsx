import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Icon, Icon2D, IconButton } from '@/components';
import { borderWidth, colors, radius, shadows, spacing } from '@/theme';
import { fmtVnd } from '@/utils';
import { calcDropPct, formatMerchant } from './wishlistHelpers';

export interface WishlistItemCardProps {
  productName: string;
  thumbnailUrl: string | null;
  merchantSource: string | null;
  affiliateUrl: string | null;
  currentPrice: number;
  savedPrice?: number;
  priceDrop?: number;
  priceSource: 'LIVE_CATALOG' | 'SNAPSHOT_FALLBACK';
  mode: 'manage' | 'public';
  removing?: boolean;
  onPress: () => void;
  onBuyPress?: () => void;
  onRemovePress?: () => void;
}

export function WishlistItemCard({
  productName,
  thumbnailUrl,
  merchantSource,
  affiliateUrl,
  currentPrice,
  savedPrice,
  priceDrop = 0,
  priceSource,
  mode,
  removing = false,
  onPress,
  onBuyPress,
  onRemovePress,
}: WishlistItemCardProps) {
  const merchant = formatMerchant(merchantSource);
  const showDrop =
    mode === 'manage' && priceDrop > 0 && typeof savedPrice === 'number';
  const dropPct = showDrop ? calcDropPct(savedPrice, currentPrice) : 0;
  const hasBuy = Boolean(affiliateUrl && onBuyPress);

  return (
    <Card padding={spacing[12]} style={styles.card}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={styles.body}
      >
        <View style={styles.thumb}>
          {thumbnailUrl ? (
            <Image source={{ uri: thumbnailUrl }} style={styles.img} />
          ) : (
            <Icon2D name="wishlist" size="sm" />
          )}
        </View>
        <View style={styles.info}>
          <AppText variant="bodySemibold" color="textPrimary" numberOfLines={2}>
            {productName}
          </AppText>
          <View style={styles.priceRow}>
            <AppText variant="bodySemibold" color="textBrand" tabularNums>
              {fmtVnd(currentPrice)}
            </AppText>
            {showDrop ? (
              <AppText
                variant="micro"
                color="textMuted"
                tabularNums
                style={styles.oldPrice}
              >
                {fmtVnd(savedPrice)}
              </AppText>
            ) : null}
            {dropPct > 0 ? (
              <Badge label={`-${dropPct}%`} tone="success" />
            ) : null}
          </View>
          <View style={styles.metaRow}>
            {merchant ? <Badge label={merchant} tone="muted" /> : null}
            {showDrop ? (
              <AppText variant="micro" color="textSuccess" tabularNums>
                {`Giảm ${fmtVnd(priceDrop)}`}
              </AppText>
            ) : priceSource === 'SNAPSHOT_FALLBACK' ? (
              <AppText variant="micro" color="textMuted">
                Giá lúc lưu
              </AppText>
            ) : null}
          </View>
        </View>
      </Pressable>

      <View style={styles.actions}>
        {mode === 'manage' ? (
          <>
            <View style={styles.leftActions}>
              {hasBuy ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={onBuyPress}
                  style={styles.brandPill}
                >
                  <AppText variant="caption" color="textBrand">
                    Mua ngay
                  </AppText>
                  <Icon name="externalLink" size={13} color="iconBrand" />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={onPress}
                style={styles.surfacePill}
              >
                <AppText variant="caption" color="textPrimary">
                  Xem chi tiết ›
                </AppText>
              </Pressable>
            </View>
            <IconButton
              icon="trash"
              size={34}
              disabled={removing}
              accessibilityLabel="Xóa khỏi Wishlist"
              onPress={onRemovePress}
            />
          </>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={onPress}
              style={styles.surfacePill}
            >
              <AppText variant="caption" color="textPrimary">
                Xem chi tiết
              </AppText>
            </Pressable>
            {hasBuy ? (
              <Pressable
                accessibilityRole="button"
                onPress={onBuyPress}
                style={styles.brandPill}
              >
                <AppText variant="caption" color="textBrand">
                  Mua tặng
                </AppText>
                <Icon name="externalLink" size={13} color="iconBrand" />
              </Pressable>
            ) : null}
          </>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[10],
    ...shadows.card,
  },
  body: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  thumb: {
    width: 76,
    height: 76,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  img: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: spacing[4],
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  oldPrice: {
    textDecorationLine: 'line-through',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  brandPill: {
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
  surfacePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
});
