import React from 'react';
import { StyleSheet, View } from 'react-native';
import {
  AppText,
  Badge,
  Card,
  Divider,
  TextLink,
  ToggleSwitch,
} from '@/components';
import {
  fmtEventDate,
  fmtRemindLabel,
  getEventSolarParts,
  pad2,
  type HolidayItem,
} from '@/screens/events/eventHelpers';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { EventItem } from '@/types';
import { fmtDaysLeft } from '@/utils';

function DateTile({
  month,
  day,
  isHoliday,
}: {
  month: number;
  day: number;
  isHoliday?: boolean;
}) {
  return (
    <View
      style={[
        styles.dateTile,
        isHoliday ? styles.dateTileHoliday : styles.dateTileEvent,
      ]}
    >
      <View
        style={[
          styles.tileBand,
          isHoliday ? styles.tileBandHoliday : styles.tileBandEvent,
        ]}
      >
        <AppText variant="micro" color="textOnPrimary" style={styles.tileMonth}>
          T{month}
        </AppText>
      </View>
      <View style={styles.tileDayWrap}>
        <AppText
          variant="caption"
          color={isHoliday ? 'textWarning' : 'textBrand'}
          tabularNums
          style={styles.tileDay}
        >
          {pad2(day)}
        </AppText>
      </View>
    </View>
  );
}

export function HolidayListCard({
  item,
  fallbackMonth,
  onPress,
}: {
  item: HolidayItem;
  fallbackMonth: number;
  onPress: () => void;
}) {
  return (
    <Card
      padding={spacing[12]}
      style={styles.holidayCard}
      onPress={onPress}
    >
      <View style={styles.cardTopRow}>
        <View style={styles.cardLeft}>
          <DateTile
            month={item.month ?? fallbackMonth}
            day={item.day ?? 1}
            isHoliday
          />
          <View style={styles.flex1}>
            <AppText
              variant="bodySemibold"
              color="textPrimary"
              numberOfLines={1}
            >
              {item.title}
            </AppText>
            <AppText
              variant="caption"
              color="textWarning"
              tabularNums
              numberOfLines={1}
            >
              {item.dateLabel}
              {item.daysLeft !== null ? ` · ${fmtDaysLeft(item.daysLeft)}` : ''}
            </AppText>
          </View>
        </View>
        <Badge label="Dịp lễ" tone="warning" />
      </View>

      <Divider />

      <View style={styles.cardFoot}>
        <AppText variant="micro" color="textMuted">
          Dịp lễ sắp tới
        </AppText>
        <AppText variant="caption" color="textWarning">
          Gợi ý quà →
        </AppText>
      </View>
    </Card>
  );
}

export function EventListCard({
  item,
  disabled,
  onToggle,
  onSuggest,
}: {
  item: EventItem;
  disabled: boolean;
  onToggle: (next: boolean) => void;
  onSuggest: () => void;
}) {
  const parts = getEventSolarParts(item);
  const linkLabel = item.recipientNameSnapshot
    ? `Chọn quà cho ${item.recipientNameSnapshot} →`
    : 'Xem gợi ý quà →';

  return (
    <Card padding={spacing[12]} style={styles.eventCard}>
      <View style={styles.cardTopRow}>
        <View style={styles.cardLeft}>
          <DateTile month={parts.month} day={parts.day} />
          <View style={styles.flex1}>
            <AppText
              variant="bodySemibold"
              color="textPrimary"
              numberOfLines={1}
            >
              {item.title}
            </AppText>
            <AppText
              variant="caption"
              color="textBrand"
              tabularNums
              numberOfLines={1}
            >
              {fmtEventDate(item)}
            </AppText>
          </View>
        </View>

        <ToggleSwitch
          value={item.isActive !== false}
          disabled={disabled}
          onChange={onToggle}
        />
      </View>

      <Divider />

      <View style={styles.cardFoot}>
        <AppText variant="micro" color="textMuted">
          {fmtRemindLabel(item.remindDaysBefore)}
        </AppText>
        <TextLink label={linkLabel} onPress={onSuggest} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  eventCard: {
    borderRadius: radius.md,
    gap: spacing[8],
  },
  holidayCard: {
    borderRadius: radius.md,
    borderColor: colors.borderWarning,
    gap: spacing[8],
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[10],
  },
  cardLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  cardFoot: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  dateTile: {
    width: 38,
    height: 40,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    overflow: 'hidden',
  },
  dateTileEvent: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  dateTileHoliday: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.borderWarning,
  },
  tileBand: {
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileBandEvent: {
    backgroundColor: colors.primary,
  },
  tileBandHoliday: {
    backgroundColor: colors.borderWarning,
  },
  tileMonth: {
    fontSize: 8,
    lineHeight: 10,
    includeFontPadding: false,
  },
  tileDayWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileDay: {
    fontSize: 13,
    lineHeight: 16,
    includeFontPadding: false,
  },
});
