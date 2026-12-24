import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Badge, Card, Icon } from '@/components';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { EventItem, Recipient } from '@/types';
import { fmtDaysLeft } from '@/utils';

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
      .join(' · ') || 'Danh sách người nhận';

  return (
    <View style={styles.bentoRow}>
      <Card padding={0} style={styles.ticketCard}>
        <View
          pointerEvents="none"
          style={[styles.ticketNotch, styles.notchLeft]}
        />
        <View
          pointerEvents="none"
          style={[styles.ticketNotch, styles.notchRight]}
        />

        <View style={styles.ticketInner}>
          <View style={styles.ticketTop}>
            <View style={styles.ticketIcon}>
              <Icon name="calendar" size="sm" color="iconBrand" />
            </View>
            {hasRec ? (
              <View style={styles.ticketDaysPill}>
                <AppText variant="micro" color="textBrand" tabularNums>
                  {fmtDaysLeft(eventDays)}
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
              pressed ? styles.ctaPressed : undefined,
            ]}
          >
            <AppText variant="micro" color="textBrand" numberOfLines={1}>
              {hasRec ? 'Chọn quà →' : '+ Thêm người nhận'}
            </AppText>
          </Pressable>
        </View>
      </Card>

      {hasRec ? (
        <Card padding={spacing[12]} style={styles.bentoSideCard}>
          <View style={styles.bentoTopRow}>
            <AppText variant="micro" color="textMuted">
              Người nhận
            </AppText>
            <Badge
              label={String(recipients.length)}
              tone="muted"
              style={styles.compactBadge}
            />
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
                style={[
                  styles.stackCircle,
                  styles.stackAdd,
                  styles.stackOverlap,
                ]}
              >
                <Icon name="plus" size={14} color="iconBrand" />
              </View>
            </View>
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {namesSummary}
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onRecipientsPress}
            style={({ pressed }) => [
              styles.sideCta,
              pressed ? styles.ctaPressed : undefined,
            ]}
          >
            <AppText variant="micro" color="textBrand" numberOfLines={1}>
              + Thêm hồ sơ
            </AppText>
          </Pressable>
        </Card>
      ) : (
        <Card padding={spacing[12]} style={styles.bentoSideCard}>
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
              label={fmtDaysLeft(holiday.days)}
              tone="brand"
              style={styles.compactBadge}
            />
          </View>

          <View style={styles.bentoMidBlock}>
            <AppText
              variant="micro"
              color="textMuted"
              style={styles.sideEyebrow}
            >
              {holiday.days <= 0 ? 'DỊP LỄ HÔM NAY' : 'DỊP LỄ SẮP TỚI'}
            </AppText>
            <AppText
              variant="bodySemibold"
              color="textPrimary"
              numberOfLines={1}
              style={styles.ticketTitle}
            >
              {holiday.name}
            </AppText>
            <AppText
              variant="micro"
              color="textSecondary"
              tabularNums
              numberOfLines={1}
              style={styles.ticketSub}
            >
              {holiday.dateStr} Dương lịch
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onHolidayPress}
            style={({ pressed }) => [
              styles.sideCta,
              pressed ? styles.ctaPressed : undefined,
            ]}
          >
            <AppText variant="micro" color="textBrand" numberOfLines={1}>
              Gợi ý quà →
            </AppText>
          </Pressable>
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
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  ticketNotch: {
    position: 'absolute',
    top: 67,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.canvas,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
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
    borderColor: colors.borderBrandSoft,
  },
  ticketIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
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
    borderColor: colors.borderBrandDash,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaPressed: {
    opacity: 0.78,
  },
  bentoSideCard: {
    flex: 1,
    minHeight: 148,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: 22,
    justifyContent: 'space-between',
    gap: spacing[8],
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
  sideEyebrow: {
    fontSize: 9.5,
    lineHeight: 12,
  },
  calTile: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  calTopBand: {
    height: 12,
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
    borderRadius: 16,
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
    width: '100%',
    height: 28,
    paddingHorizontal: spacing[10],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
