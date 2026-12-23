import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Icon2D, IconButton } from '@/components';
import { borderWidth, colors, radius, shadows, spacing } from '@/theme';
import type { MatchingRec } from '@/types';
import { fmtVnd } from '@/utils';

interface GigiResultCardProps {
  item: MatchingRec;
  featured?: boolean;
  isSaved: boolean;
  saving: boolean;
  onPress: () => void;
  onToggleSave: () => void;
}

export function GigiResultCard({
  item,
  featured = false,
  isSaved,
  saving,
  onPress,
  onToggleSave,
}: GigiResultCardProps) {
  const content = (
    <>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={featured ? styles.featuredBody : styles.regularBody}
      >
        <View style={featured ? styles.featuredThumb : styles.regularThumb}>
          {item.thumbnailUrl ? (
            <Image source={{ uri: item.thumbnailUrl }} style={styles.fillImg} />
          ) : (
            <Icon2D name="luuTang" size={featured ? 'md' : 'sm'} />
          )}
        </View>
        <View style={styles.info}>
          <AppText
            variant={featured ? 'titleCard' : 'bodySemibold'}
            color="textPrimary"
            numberOfLines={2}
          >
            {item.productName}
          </AppText>
          {featured ? (
            <View style={styles.priceLine}>
              <AppText variant="bodySemibold" color="textBrand" tabularNums>
                {fmtVnd(item.price)}
              </AppText>
              {item.merchantSource ? (
                <Badge label={item.merchantSource} tone="muted" />
              ) : null}
            </View>
          ) : (
            <AppText
              variant="bodyCompactMedium"
              color="textPrimary"
              tabularNums
            >
              {fmtVnd(item.price)}
            </AppText>
          )}
          {item.reasonSummary ? (
            <AppText
              variant={featured ? 'caption' : 'micro'}
              color="textSecondary"
              numberOfLines={2}
            >
              {item.reasonSummary}
            </AppText>
          ) : null}
        </View>
      </Pressable>

      <View style={styles.actions}>
        <IconButton
          icon={isSaved ? 'heartFilled' : 'heart'}
          active={isSaved}
          size={34}
          disabled={saving}
          accessibilityLabel="Lưu quà yêu thích"
          onPress={onToggleSave}
        />
        <Pressable
          accessibilityRole="button"
          onPress={onPress}
          style={styles.detailBtn}
        >
          <AppText variant="caption" color="textBrand">
            Xem chi tiết ›
          </AppText>
        </Pressable>
      </View>
    </>
  );

  if (featured) {
    return <View style={styles.featuredCard}>{content}</View>;
  }

  return (
    <Card padding={spacing[12]} style={styles.regularCard}>
      {content}
    </Card>
  );
}

const styles = StyleSheet.create({
  featuredCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.borderPrimary,
    padding: spacing[14],
    gap: spacing[12],
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 8,
  },
  featuredBody: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  featuredThumb: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regularCard: {
    gap: spacing[10],
    ...shadows.card,
  },
  regularBody: {
    flexDirection: 'row',
    gap: spacing[10],
  },
  regularThumb: {
    width: 66,
    height: 66,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillImg: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
    gap: spacing[4],
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing[8],
  },
  detailBtn: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
});
