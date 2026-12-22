import React from 'react';
import {
  Image,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  radius,
  spacing,
} from '@/theme';
import { AppText, Avatar, Badge, Chip, Icon, Icon2D, IconButton } from '@/components/atoms';
import { Card } from '@/components/molecules';

export type ProductCardVariant = 'grid2Col' | 'topMatchHero';

export interface ProductCardProps {
  variant?: ProductCardVariant;
  title: string;
  priceText: string;
  discountText?: string;
  matchScore?: number;
  quote?: string;
  imageUri?: string;
  saved?: boolean;
  onToggleSave?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ProductCard({
  variant = 'grid2Col',
  title,
  priceText,
  discountText,
  matchScore,
  quote,
  imageUri,
  saved = false,
  onToggleSave,
  onPress,
  style,
}: ProductCardProps) {
  if (variant === 'topMatchHero') {
    return (
      <Card onPress={onPress} style={[styles.heroCard, style]}>
        <View style={styles.heroMedia}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.heroImg} />
          ) : (
            <View style={styles.imgFallback}>
              <Icon2D name="luuTang" size="md" />
            </View>
          )}
          {discountText ? (
            <Badge label={discountText} tone="discount" style={styles.heroDiscount} />
          ) : null}
        </View>

        <View style={styles.heroInfo}>
          <View style={styles.heroTopRow}>
            {matchScore !== undefined ? (
              <Badge label={`Hợp ${matchScore}%`} tone="matchScore" />
            ) : (
              <Badge label="Quà ý nghĩa hôm nay" tone="brand" />
            )}
          </View>
          <AppText variant="titleCard" color="textPrimary" numberOfLines={2}>
            {title}
          </AppText>
          {quote ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={2}>
              {quote}
            </AppText>
          ) : null}
          <View style={styles.heroBottomRow}>
            <AppText variant="titleCard" color="textPrimary" tabularNums>
              {priceText}
            </AppText>
            <AppText variant="caption" color="textBrand">
              Xem ngay
            </AppText>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card onPress={onPress} padding={spacing[10]} style={[styles.gridCard, style]}>
      <View style={styles.gridMedia}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.gridImg} />
        ) : (
          <View style={styles.imgFallback}>
            <Icon2D name="luuTang" size="md" />
          </View>
        )}
        {onToggleSave ? (
          <View style={styles.favBtnWrap}>
            <IconButton
              icon={saved ? 'heartFilled' : 'heart'}
              active={saved}
              size={32}
              accessibilityLabel={saved ? 'Bỏ lưu quà' : 'Lưu quà'}
              onPress={onToggleSave}
            />
          </View>
        ) : null}
      </View>

      <View style={styles.gridBody}>
        <AppText variant="bodySemibold" color="textPrimary" numberOfLines={2}>
          {title}
        </AppText>
        <View style={styles.priceRow}>
          <AppText variant="bodySemibold" color="textPrimary" tabularNums>
            {priceText}
          </AppText>
          {discountText ? (
            <AppText variant="caption" color="textBrand" tabularNums>
              {discountText}
            </AppText>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

export interface RecipientCardProps {
  name: string;
  relation: string;
  upcomingText?: string;
  tags?: readonly string[];
  avatarUri?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function RecipientCard({
  name,
  relation,
  upcomingText,
  tags,
  avatarUri,
  onPress,
  style,
}: RecipientCardProps) {
  return (
    <Card onPress={onPress} style={[styles.entityCard, style]}>
      <View style={styles.entityTop}>
        <Avatar name={name} uri={avatarUri} size="md" />
        <View style={styles.flex1}>
          <View style={styles.entityTitleRow}>
            <AppText variant="titleCard" color="textPrimary" numberOfLines={1}>
              {name}
            </AppText>
            <Badge label={relation} tone="brand" />
          </View>
          {upcomingText ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {upcomingText}
            </AppText>
          ) : null}
        </View>
        <Icon name="chevronRight" size="sm" color="iconSecondary" />
      </View>

      {tags && tags.length > 0 ? (
        <View style={styles.tagRow}>
          {tags.slice(0, 3).map(tag => (
            <Chip key={tag} label={tag} variant="criteria" />
          ))}
        </View>
      ) : null}
    </Card>
  );
}

export interface EventCardProps {
  title: string;
  dateText: string;
  lunarText?: string;
  daysLeftText: string;
  recipientName?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EventCard({
  title,
  dateText,
  lunarText,
  daysLeftText,
  recipientName,
  onPress,
  style,
}: EventCardProps) {
  return (
    <Card onPress={onPress} style={[styles.eventCard, style]}>
      <Icon2D name="lichAmDuong" size="md" />
      <View style={styles.flex1}>
        <AppText variant="titleCard" color="textPrimary" numberOfLines={1}>
          {title}
        </AppText>
        <AppText variant="caption" color="textSecondary" numberOfLines={1}>
          {dateText}
          {lunarText ? ` · ${lunarText}` : ''}
        </AppText>
        {recipientName ? (
          <AppText variant="micro" color="textMuted" numberOfLines={1}>
            Người nhận: {recipientName}
          </AppText>
        ) : null}
      </View>
      <Badge label={daysLeftText} tone="warning" />
    </Card>
  );
}

export interface ScoreFactorItem {
  label: string;
  score: number;
}

export interface ScoreCardProps {
  totalScore: number;
  factors: readonly ScoreFactorItem[];
  summary?: string;
  style?: StyleProp<ViewStyle>;
}

export function ScoreCard({
  totalScore,
  factors,
  summary,
  style,
}: ScoreCardProps) {
  return (
    <Card style={[styles.scoreCard, style]}>
      <View style={styles.scoreHeader}>
        <AppText variant="titleCard" color="textPrimary">
          Độ phù hợp GiGi AI
        </AppText>
        <Badge label={`${Math.round(totalScore)}%`} tone="matchScore" />
      </View>

      <View style={styles.factorList}>
        {factors.map(item => {
          const pct = Math.max(0, Math.min(100, item.score));
          const barW: ViewStyle = { width: `${pct}%` };
          return (
            <View key={item.label} style={styles.factorRow}>
              <View style={styles.factorLabels}>
                <AppText variant="caption" color="textSecondary">
                  {item.label}
                </AppText>
                <AppText variant="caption" color="textPrimary" tabularNums>
                  {Math.round(pct)}%
                </AppText>
              </View>
              <View style={styles.factorTrack}>
                <View style={[styles.factorFill, barW]} />
              </View>
            </View>
          );
        })}
      </View>

      {summary ? (
        <AppText variant="bodyCompact" color="textSecondary">
          {summary}
        </AppText>
      ) : null}
    </Card>
  );
}

export interface GiftTimelineItem {
  id: string;
  date: string;
  giftName: string;
  occasion: string;
  priceText?: string;
}

export interface GiftTimelineProps {
  items: readonly GiftTimelineItem[];
  style?: StyleProp<ViewStyle>;
}

export function GiftTimeline({ items, style }: GiftTimelineProps) {
  return (
    <View style={[styles.timelineWrap, style]}>
      {items.map((item, idx) => (
        <View key={item.id} style={styles.timelineRow}>
          <View style={styles.timelineRail}>
            <View style={styles.timelineDot} />
            {idx < items.length - 1 ? <View style={styles.timelineLine} /> : null}
          </View>
          <View style={styles.timelineBody}>
            <AppText variant="micro" color="textMuted">
              {item.date} · {item.occasion}
            </AppText>
            <AppText variant="bodySemibold" color="textPrimary">
              {item.giftName}
            </AppText>
            {item.priceText ? (
              <AppText variant="caption" color="textBrand" tabularNums>
                {item.priceText}
              </AppText>
            ) : null}
          </View>
        </View>
      ))}
    </View>
  );
}

export interface NotifRowProps {
  title: string;
  body: string;
  timeText: string;
  unread?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function NotifRow({
  title,
  body,
  timeText,
  unread = false,
  onPress,
  style,
}: NotifRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.notifBox,
        unread ? styles.notifUnread : styles.notifRead,
        pressed ? styles.pressed : undefined,
        style,
      ]}
    >
      <View style={styles.notifIcon}>
        <Icon
          name={unread ? 'bellFilled' : 'bell'}
          size="sm"
          color={unread ? 'iconBrand' : 'iconSecondary'}
        />
      </View>
      <View style={styles.flex1}>
        <View style={styles.notifHeader}>
          <AppText
            variant="bodySemibold"
            color="textPrimary"
            numberOfLines={1}
            style={styles.flex1}
          >
            {title}
          </AppText>
          <AppText variant="micro" color="textMuted">
            {timeText}
          </AppText>
        </View>
        <AppText variant="bodyCompact" color="textSecondary" numberOfLines={2}>
          {body}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  pressed: {
    opacity: 0.88,
  },
  heroCard: {
    flexDirection: 'row',
    gap: spacing[12],
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  heroMedia: {
    width: 100,
    height: 100,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surface,
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroDiscount: {
    position: 'absolute',
    left: spacing[6],
    bottom: spacing[6],
  },
  heroInfo: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gridCard: {
    gap: spacing[8],
  },
  gridMedia: {
    width: '100%',
    height: 124,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceSubtle,
  },
  gridImg: {
    width: '100%',
    height: '100%',
  },
  imgFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSubtle,
  },
  favBtnWrap: {
    position: 'absolute',
    top: spacing[8],
    right: spacing[8],
  },
  gridBody: {
    gap: spacing[4],
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
  },
  entityCard: {
    gap: spacing[10],
  },
  entityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  entityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  scoreCard: {
    gap: spacing[12],
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  factorList: {
    gap: spacing[8],
  },
  factorRow: {
    gap: spacing[4],
  },
  factorLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  factorTrack: {
    height: 6,
    width: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  factorFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  timelineWrap: {
    gap: spacing[4],
  },
  timelineRow: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  timelineRail: {
    alignItems: 'center',
    width: 14,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    marginTop: spacing[4],
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: colors.borderSubtle,
    marginTop: spacing[4],
  },
  timelineBody: {
    flex: 1,
    paddingBottom: spacing[14],
    gap: spacing[2],
  },
  notifBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[12],
    padding: spacing[14],
    borderRadius: radius.card,
    borderWidth: borderWidth.hairline,
  },
  notifRead: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
  },
  notifUnread: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  notifIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    marginBottom: spacing[2],
  },
});
