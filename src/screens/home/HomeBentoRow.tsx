import React from 'react';
import { StyleSheet, View } from 'react-native';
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
      <Card elevated={false} padding={spacing[12]} style={styles.ticketCard}>
        <View style={styles.ticketTop}>
          <View style={styles.ticketIcon}>
            <Icon name="calendar" size="sm" color="iconBrand" />
          </View>
          {hasRec ? (
            <Badge label={`Còn ${Math.max(0, eventDays)} ngày`} tone="brand" />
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
          <AppText variant="caption" color="textSecondary" numberOfLines={2}>
            {hasRec && firstRec
              ? firstEvent
                ? `${eventDateText} · Nhắc sớm`
                : firstRec.birthday || 'Nhắc sớm để chọn quà'
              : 'Lưu sinh nhật & kỷ niệm\nđể được nhắc sớm'}
          </AppText>
        </View>

        <Button
          label={hasRec ? 'Chọn quà →' : '+ Thêm người thân'}
          variant="outline"
          size="sm"
          style={styles.ticketCta}
          onPress={onTicketPress}
        />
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
    minHeight: 142,
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
    borderRadius: radius.card,
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  ticketTitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  ticketTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  ticketIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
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
    borderColor: colors.borderBrandDash,
    backgroundColor: colors.surface,
  },
  bentoSideCard: {
    flex: 1,
    minHeight: 142,
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
    borderRadius: radius.card,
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
