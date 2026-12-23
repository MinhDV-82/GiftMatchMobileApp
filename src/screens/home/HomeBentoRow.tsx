import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Defs, LinearGradient, Rect, Stop, Svg } from 'react-native-svg';
import { AppText, Badge, Button, Card, Icon } from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { EventItem, Recipient } from '@/types';

export interface HolidayInfo {
  name: string;
  day: string;
  monthLabel: string;
  dateStr: string;
  days: number;
  kw: string;
}

export interface HomeBentoRowProps {
  hasRec: boolean;
  firstRec: Recipient | null;
  firstEvent: EventItem | null;
  eventDays: number;
  eventDateText: string;
  recipients: Recipient[];
  maxQuota: number;
  holiday: HolidayInfo;
  onTicketPress: () => void;
  onRecipientsPress: () => void;
  onHolidayPress: () => void;
}

function getFirstLetter(raw?: string | null): string {
  const txt = (raw ?? '').trim();
  return txt ? txt.charAt(0).toUpperCase() : '?';
}

function getFirstWord(raw?: string | null): string {
  const txt = (raw ?? '').trim();
  return txt ? txt.split(/\s+/)[0] : '';
}

export function HomeBentoRow({
  hasRec,
  firstRec,
  firstEvent,
  eventDays,
  eventDateText,
  recipients,
  maxQuota,
  holiday,
  onTicketPress,
  onRecipientsPress,
  onHolidayPress,
}: HomeBentoRowProps) {
  const namesSummary =
    recipients
      .slice(0, 2)
      .map(r => getFirstWord(r.name))
      .filter(Boolean)
      .join(' · ') || 'Danh sách người thân';

  return (
    <View style={styles.bentoRow}>
      <Card elevated={false} padding={0} style={styles.ticketCard}>
        <View pointerEvents="none" style={styles.ticketGradBg}>
          <Svg width="100%" height="100%" preserveAspectRatio="none">
            <Defs>
              <LinearGradient id="ticketCardGrad" x1="0" y1="0" x2="0.86" y2="1">
                <Stop offset="0" stopColor="#FFEAE4" />
                <Stop offset="0.54" stopColor="#FFF8F6" />
                <Stop offset="1" stopColor="#FFFFFF" />
              </LinearGradient>
            </Defs>
            <Rect
              x="0"
              y="0"
              width="100%"
              height="100%"
              fill="url(#ticketCardGrad)"
            />
          </Svg>
        </View>
        <View pointerEvents="none" style={[styles.ticketNotch, styles.notchLeft]} />
        <View pointerEvents="none" style={[styles.ticketNotch, styles.notchRight]} />

        <View style={styles.ticketInner}>
          <View style={styles.ticketTop}>
            <View style={styles.ticketIcon}>
              <Icon name="calendar" size="sm" color="iconBrand" />
            </View>
            {hasRec ? (
              <View style={styles.ticketDaysPill}>
                <AppText variant="micro" color="textBrand" tabularNums>
                  Còn {Math.max(0, eventDays)} ngày
                </AppText>
              </View>
            ) : null}
          </View>

          <View style={styles.ticketCopy}>
            <AppText
              variant="bodySemibold"
              color="textPrimary"
              numberOfLines={1}
              style={styles.ticketTitle}
            >
              {hasRec && firstRec
                ? firstEvent?.title || `Sinh nhật ${firstRec.name}`
                : 'Nhắc ngày quan trọng'}
            </AppText>
            <AppText
              variant="micro"
              color="textSecondary"
              numberOfLines={2}
              style={styles.ticketSub}
            >
              {hasRec && firstRec
                ? firstEvent
                  ? `${eventDateText} · Nhắc sớm`
                  : firstRec.birthday || 'Nhắc sớm để chọn quà'
                : 'Lưu sinh nhật & kỷ niệm\nđể được nhắc sớm'}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onTicketPress}
            style={({ pressed }) => [
              styles.ticketCta,
              pressed ? styles.ticketCtaPressed : undefined,
            ]}
          >
            <AppText variant="micro" color="textBrand">
              {hasRec ? 'Chọn quà →' : '+ Thêm người thân'}
            </AppText>
          </Pressable>
        </View>
      </Card>

      {hasRec ? (
        <Card
          elevated={false}
          padding={spacing[12]}
          style={styles.bentoSideCard}
        >
          <View style={styles.bentoTopRow}>
            <AppText variant="micro" color="textMuted">
              NGƯỜI THÂN
            </AppText>
            <Badge label={`${recipients.length}/${maxQuota}`} tone="muted" />
          </View>

          <View style={styles.bentoMidBlock}>
            <View style={styles.avatarStack}>
              {recipients.slice(0, 2).map((rec, idx) => (
                <View
                  key={rec.id}
                  style={[
                    styles.stackCircle,
                    idx === 0 ? styles.stackCoral : styles.stackCream,
                    idx > 0 ? styles.stackOverlap : undefined,
                  ]}
                >
                  <AppText
                    variant="micro"
                    color={idx === 0 ? 'textBrand' : 'textPrimary'}
                  >
                    {getFirstLetter(rec.name)}
                  </AppText>
                </View>
              ))}
              <View
                style={[styles.stackCircle, styles.stackAdd, styles.stackOverlap]}
              >
                <Icon name="plus" size={14} color="iconBrand" />
              </View>
            </View>
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {namesSummary}
            </AppText>
          </View>

          <Button
            label="+ Thêm hồ sơ"
            variant="secondary"
            size="sm"
            fullWidth
            style={styles.sideCta}
            onPress={onRecipientsPress}
          />
        </Card>
      ) : (
        <Card
          elevated={false}
          padding={spacing[12]}
          style={styles.bentoSideCard}
        >
          <View style={styles.bentoTopRow}>
            <View style={styles.calTile}>
              <View style={styles.calTopBand}>
                <AppText
                  variant="micro"
                  color="textOnPrimary"
                  style={styles.calMonthTxt}
                >
                  {holiday.monthLabel}
                </AppText>
              </View>
              <View style={styles.calBotDay}>
                <AppText
                  variant="caption"
                  color="textBrand"
                  tabularNums
                  style={styles.calDayTxt}
                >
                  {holiday.day}
                </AppText>
              </View>
            </View>
            <Badge
              label={`Còn ${holiday.days} ngày`}
              tone="brand"
              style={styles.compactBadge}
            />
          </View>

          <View style={styles.bentoMidBlock}>
            <AppText variant="micro" color="textMuted">
              DỊP LỄ SẮP TỚI
            </AppText>
            <AppText variant="bodySemibold" color="textPrimary" numberOfLines={1}>
              {holiday.name}
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              tabularNums
              numberOfLines={1}
            >
              {holiday.dateStr} Dương lịch
            </AppText>
          </View>

          <Button
            label="Gợi ý quà →"
            variant="secondary"
            size="sm"
            fullWidth
            style={styles.sideCta}
            onPress={onHolidayPress}
          />
        </Card>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bentoRow: {
    flexDirection: 'row',
    gap: spacing[10],
  },
  ticketCard: {
    flex: 1.32,
    minHeight: 148,
    backgroundColor: colors.surface,
    borderColor: '#F2D2CA',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  ticketGradBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  ticketNotch: {
    position: 'absolute',
    top: 67,
    width: 14,
    height: 14,
    borderRadius: radius.pill,
    backgroundColor: colors.canvas,
    borderWidth: borderWidth.hairline,
    borderColor: '#F2D2CA',
  },
  notchLeft: {
    left: -8,
  },
  notchRight: {
    right: -8,
  },
  ticketInner: {
    flex: 1,
    padding: spacing[12],
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  ticketTitle: {
    fontSize: 13.5,
    lineHeight: 18,
  },
  ticketSub: {
    fontWeight: '400',
    lineHeight: 15,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  ticketDaysPill: {
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: '#F3D2CA',
  },
  ticketIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: '#F2DCD6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketCopy: {
    gap: spacing[2],
  },
  ticketCta: {
    alignSelf: 'flex-start',
    height: 28,
    paddingHorizontal: spacing[12],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    borderColor: '#F2C7BF',
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ticketCtaPressed: {
    opacity: 0.78,
  },
  bentoSideCard: {
    flex: 1,
    minHeight: 148,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  compactBadge: {
    paddingHorizontal: spacing[8],
  },
  bentoMidBlock: {
    gap: spacing[2],
  },
  calTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  calTopBand: {
    height: 14,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calMonthTxt: {
    fontSize: 8,
    lineHeight: 10,
    includeFontPadding: false,
  },
  calBotDay: {
    flex: 1,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calDayTxt: {
    fontSize: 12,
    lineHeight: 15,
    includeFontPadding: false,
  },
  avatarStack: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing[2],
  },
  stackCircle: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stackOverlap: {
    marginLeft: -4,
  },
  stackCoral: {
    backgroundColor: colors.borderBrandSoft,
  },
  stackCream: {
    backgroundColor: colors.primaryDisabled,
  },
  stackAdd: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderStyle: 'dashed',
    borderColor: colors.borderBrandDash,
  },
  sideCta: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
});
