import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { Defs, LinearGradient, Rect, Stop, Svg } from 'react-native-svg';
import { borderWidth, colors, radius, spacing } from '@/theme';
import {
  AppText,
  Avatar,
  Badge,
  Chip,
  Divider,
  Icon,
  Icon2D,
  IconButton,
  type BadgeTone,
} from '@/components/atoms';
import { Card } from '@/components/molecules';

export type ProductCardVariant = 'grid2Col' | 'topMatchHero';

export interface ProductCardProps {
  variant?: ProductCardVariant;
  title: string;
  priceText: string;
  originalPriceText?: string;
  discountText?: string;
  matchScore?: number;
  badgeLabel?: string;
  badgeTone?: BadgeTone;
  merchantText?: string;
  ratingText?: string;
  quote?: string;
  imageUri?: string;
  fallbackSource?: ImageSourcePropType;
  saved?: boolean;
  onToggleSave?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ProductCard({
  variant = 'grid2Col',
  title,
  priceText,
  originalPriceText,
  discountText,
  matchScore,
  badgeLabel,
  badgeTone,
  merchantText,
  ratingText,
  quote,
  imageUri,
  fallbackSource,
  saved = false,
  onToggleSave,
  onPress,
  style,
}: ProductCardProps) {
  const [imgErr, setImgErr] = useState(false);
  const imgSource =
    imageUri && !imgErr ? { uri: imageUri } : fallbackSource ?? null;

  if (variant === 'topMatchHero') {
    const topBadge =
      badgeLabel ??
      (matchScore !== undefined ? `Hợp ${matchScore}%` : 'Quà ý nghĩa hôm nay');

    return (
      <Card
        onPress={onPress}
        elevated={false}
        padding={0}
        style={[styles.heroCard, style]}
      >
        <View pointerEvents="none" style={styles.heroGradBg}>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="spotlightCardGrad" x1="0" y1="0" x2="1" y2="0.8">
                <Stop offset="0" stopColor="#FFFFFF" />
                <Stop offset="0.36" stopColor="#FFFFFF" />
                <Stop offset="0.72" stopColor="#FFF5F2" />
                <Stop offset="1" stopColor="#FFEAE4" />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#spotlightCardGrad)"
            />
          </Svg>
        </View>

        <View style={styles.heroInner}>
          <View style={styles.heroMedia}>
            {imgSource ? (
              <Image
                source={imgSource}
                onError={() => setImgErr(true)}
                style={styles.heroImg}
              />
            ) : (
              <View style={styles.imgFallback}>
                <Icon2D name="luuTang" size="md" />
              </View>
            )}
            {discountText ? (
              <View style={styles.heroDiscountPill}>
                <AppText
                  variant="micro"
                  color="textBrand"
                  tabularNums
                  style={styles.heroDiscountTxt}
                >
                  {discountText}
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={styles.heroInfo}>
            <AppText
              variant="micro"
              color="textBrand"
              numberOfLines={1}
              style={styles.heroEyebrow}
            >
              {topBadge}
            </AppText>
            <AppText
              variant="bodySemibold"
              color="textPrimary"
              numberOfLines={1}
              style={styles.heroTitle}
            >
              {title}
            </AppText>
            {quote ? (
              <AppText
                variant="micro"
                color="textSecondary"
                numberOfLines={1}
                style={styles.heroQuote}
              >
                {quote}
              </AppText>
            ) : null}
            <View style={styles.heroBottomRow}>
              <AppText variant="bodySemibold" color="textPrimary" tabularNums>
                {priceText}
              </AppText>
              <AppText variant="micro" color="textBrand">
                Xem ngay →
              </AppText>
            </View>
          </View>
        </View>
      </Card>
    );
  }

  return (
    <Card
      onPress={onPress}
      elevated={false}
      padding={spacing[8]}
      style={[styles.gridCard, style]}
    >
      <View style={styles.gridMedia}>
        {imgSource ? (
          <Image
            source={imgSource}
            onError={() => setImgErr(true)}
            style={styles.gridImg}
          />
        ) : (
          <View style={styles.imgFallback}>
            <Icon2D name="luuTang" size="md" />
          </View>
        )}
        {badgeLabel ? (
          <Badge
            label={badgeLabel}
            tone={badgeTone ?? 'success'}
            style={styles.gridBadge}
          />
        ) : null}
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
        <AppText variant="caption" color="textPrimary" numberOfLines={2}>
          {title}
        </AppText>
        <View style={styles.priceRow}>
          <AppText variant="bodySemibold" color="textPrimary" tabularNums>
            {priceText}
          </AppText>
          {originalPriceText ? (
            <AppText
              variant="micro"
              color="textMuted"
              tabularNums
              style={styles.strikeText}
            >
              {originalPriceText}
            </AppText>
          ) : discountText ? (
            <AppText variant="micro" color="textBrand" tabularNums>
              {discountText}
            </AppText>
          ) : null}
        </View>
        {merchantText || ratingText ? (
          <View style={styles.merchantRow}>
            <AppText
              variant="micro"
              color="textSecondary"
              numberOfLines={1}
              style={styles.flex1}
            >
              {merchantText ?? ''}
            </AppText>
            {ratingText ? (
              <View style={styles.ratingRow}>
                <Icon name="starFilled" size={11} color="#F2B544" />
                <AppText variant="micro" color="textPrimary" tabularNums>
                  {ratingText}
                </AppText>
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </Card>
  );
}

export interface RecipientCardProps {
  avatarSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
  elevated?: boolean;
  name: string;
  relation?: string;
  upcomingText?: string;
  tags?: readonly string[];
  avatarUri?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function RecipientCard({
  avatarSlot,
  rightSlot,
  children,
  elevated,
  name,
  relation,
  upcomingText,
  tags,
  avatarUri,
  onPress,
  style,
}: RecipientCardProps) {
  return (
    <Card
      elevated={elevated}
      onPress={onPress}
      style={[styles.entityCard, style]}
    >
      <View style={styles.entityTop}>
        {avatarSlot ?? <Avatar name={name} uri={avatarUri} size="md" />}
        <View style={styles.flex1}>
          <View style={styles.entityTitleRow}>
            <AppText
              variant={relation ? 'titleCard' : 'titleNav'}
              color="textPrimary"
              numberOfLines={1}
              style={styles.flex1}
            >
              {name}
            </AppText>
            {relation ? <Badge label={relation} tone="brand" /> : null}
          </View>
          {upcomingText ? (
            <AppText
              variant="caption"
              color="textSecondary"
              numberOfLines={avatarSlot ? 2 : 1}
              adjustsFontSizeToFit={!!avatarSlot}
              minimumFontScale={0.9}
            >
              {upcomingText}
            </AppText>
          ) : null}
        </View>
        {rightSlot ?? (
          <Icon name="chevronRight" size="sm" color="iconSecondary" />
        )}
      </View>

      {tags && tags.length > 0 ? (
        <View style={styles.tagRow}>
          {tags.slice(0, 3).map(tag => (
            <Chip key={tag} label={tag} variant="criteria" />
          ))}
        </View>
      ) : null}
      {children}
    </Card>
  );
}

export interface EventCardProps {
  title: string;
  dateText?: string;
  lunarText?: string;
  daysLeftText?: string;
  recipientName?: string;
  elevated?: boolean;
  rightSlot?: React.ReactNode;
  footerSlot?: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function EventCard({
  title,
  dateText,
  lunarText,
  daysLeftText,
  recipientName,
  elevated = true,
  rightSlot,
  footerSlot,
  onPress,
  style,
}: EventCardProps) {
  return (
    <Card
      elevated={elevated}
      onPress={onPress}
      style={[styles.eventCard, style]}
    >
      <View style={styles.eventMainRow}>
        <Icon2D name="lichAmDuong" size="sm" />
        <View style={styles.eventTextCol}>
          <AppText variant="titleNav" color="textPrimary" numberOfLines={2}>
            {title}
          </AppText>
          {dateText ? (
            <AppText
              variant="caption"
              color="textSecondary"
              tabularNums
              numberOfLines={1}
            >
              {dateText}
              {lunarText ? ` · ${lunarText}` : ''}
            </AppText>
          ) : null}
          {recipientName ? (
            <AppText variant="micro" color="textMuted" numberOfLines={1}>
              Người nhận: {recipientName}
            </AppText>
          ) : null}
        </View>
        {rightSlot ? (
          rightSlot
        ) : daysLeftText ? (
          <Badge label={daysLeftText} tone="warning" />
        ) : null}
      </View>
      {footerSlot ? (
        <>
          <Divider />
          {footerSlot}
        </>
      ) : null}
    </Card>
  );
}

export interface ScoreFactorItem {
  label: string;
  score: number;
  valueText?: string;
  note?: string;
}

export interface ScoreCardProps {
  totalScore: number;
  title?: string;
  subtitle?: string;
  scoreLabel?: string;
  factors: readonly ScoreFactorItem[];
  summary?: string;
  style?: StyleProp<ViewStyle>;
}

export function ScoreCard({
  totalScore,
  title = 'Độ phù hợp GiGi AI',
  subtitle,
  scoreLabel,
  factors,
  summary,
  style,
}: ScoreCardProps) {
  return (
    <Card elevated={false} style={[styles.scoreCard, style]}>
      <View style={styles.scoreHeader}>
        <View style={styles.flex1}>
          <AppText variant="titleCard" color="textPrimary">
            {title}
          </AppText>
          {subtitle ? (
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {subtitle}
            </AppText>
          ) : null}
        </View>
        <Badge
          label={scoreLabel ?? `${Math.round(totalScore)}%`}
          tone="matchScore"
        />
      </View>

      <View style={styles.factorList}>
        {factors.map(item => {
          const pct = Math.max(0, Math.min(100, item.score));
          const barW: ViewStyle = { width: `${pct}%` };
          return (
            <View key={item.label} style={styles.factorRow}>
              <View style={styles.factorLabels}>
                <AppText variant="caption" color="textPrimary">
                  {item.label}
                </AppText>
                <AppText variant="caption" color="textSuccess" tabularNums>
                  {item.valueText ?? `${Math.round(pct)}%`}
                </AppText>
              </View>
              <View style={styles.factorTrack}>
                <View style={[styles.factorFill, barW]} />
              </View>
              {item.note ? (
                <AppText variant="micro" color="textSecondary">
                  {item.note}
                </AppText>
              ) : null}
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
            {idx < items.length - 1 ? (
              <View style={styles.timelineLine} />
            ) : null}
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
    backgroundColor: colors.surface,
    borderColor: '#F2D5CE',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  heroGradBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroInner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing[8],
    gap: spacing[10],
  },
  heroMedia: {
    width: 96,
    height: 86,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceSubtle,
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroDiscountPill: {
    position: 'absolute',
    left: spacing[6],
    bottom: spacing[6],
    height: 19,
    paddingHorizontal: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroDiscountTxt: {
    fontSize: 10,
    lineHeight: 14,
  },
  heroInfo: {
    flex: 1,
    paddingVertical: spacing[4],
    paddingRight: spacing[4],
    justifyContent: 'space-between',
    gap: spacing[2],
  },
  heroEyebrow: {
    fontSize: 10.5,
    lineHeight: 15,
  },
  heroTitle: {
    fontSize: 13.5,
    lineHeight: 18,
  },
  heroQuote: {
    fontWeight: '400',
    lineHeight: 15,
  },
  heroBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing[4],
  },
  gridCard: {
    gap: spacing[8],
  },
  gridMedia: {
    width: '100%',
    height: 110,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: colors.surfaceSubtle,
  },
  gridImg: {
    width: '100%',
    height: '100%',
  },
  gridBadge: {
    position: 'absolute',
    top: spacing[6],
    left: spacing[6],
  },
  imgFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceSubtle,
  },
  favBtnWrap: {
    position: 'absolute',
    top: spacing[6],
    right: spacing[6],
  },
  gridBody: {
    gap: spacing[4],
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  strikeText: {
    textDecorationLine: 'line-through',
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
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
    gap: spacing[12],
  },
  eventMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  eventTextCol: {
    flex: 1,
    gap: spacing[2],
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
    backgroundColor: colors.textSuccess,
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
