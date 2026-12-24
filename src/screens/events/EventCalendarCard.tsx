import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Card, Divider, Icon } from '@/components';
import { borderWidth, colors, defaultHitSlop, radius, spacing } from '@/theme';

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

export interface CalDayCell {
  key: string;
  day: number;
  month: number;
  year: number;
  inMonth: boolean;
}

export interface EventCalendarCardProps {
  year: number;
  month: number;
  selDay: number | null;
  eventDays: Set<number>;
  holidayDays: Set<number>;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onSelectDay: (day: number) => void;
}

function buildMonthCells(year: number, month: number): CalDayCell[] {
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const prevYear = month === 0 ? year - 1 : year;
  const prevMonth = month === 0 ? 11 : month - 1;
  const nextYear = month === 11 ? year + 1 : year;
  const nextMonth = month === 11 ? 0 : month + 1;

  const cells: CalDayCell[] = [];
  for (let i = startOffset - 1; i >= 0; i--) {
    const d = prevMonthDays - i;
    cells.push({
      key: `p-${prevYear}-${prevMonth}-${d}`,
      day: d,
      month: prevMonth,
      year: prevYear,
      inMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      key: `c-${year}-${month}-${d}`,
      day: d,
      month,
      year,
      inMonth: true,
    });
  }

  const totalSlots = Math.ceil(cells.length / 7) * 7;
  const remain = totalSlots - cells.length;
  for (let d = 1; d <= remain; d++) {
    cells.push({
      key: `n-${nextYear}-${nextMonth}-${d}`,
      day: d,
      month: nextMonth,
      year: nextYear,
      inMonth: false,
    });
  }
  return cells;
}

export function EventCalendarCard({
  year,
  month,
  selDay,
  eventDays,
  holidayDays,
  onPrevMonth,
  onNextMonth,
  onToday,
  onSelectDay,
}: EventCalendarCardProps) {
  const now = new Date();
  const curY = now.getFullYear();
  const curM = now.getMonth();
  const curD = now.getDate();

  const cells = buildMonthCells(year, month);
  const weeks: CalDayCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <Card padding={spacing[12]} style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.monthNav}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tháng trước"
            hitSlop={defaultHitSlop}
            onPress={onPrevMonth}
            style={styles.navBtn}
          >
            <Icon name="back" size={14} color="iconSecondary" />
          </Pressable>

          <AppText variant="bodySemibold" color="textPrimary" tabularNums>
            Tháng {month + 1}, {year}
          </AppText>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tháng sau"
            hitSlop={defaultHitSlop}
            onPress={onNextMonth}
            style={styles.navBtn}
          >
            <Icon name="chevronRight" size={14} color="iconSecondary" />
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Về hôm nay"
          onPress={onToday}
          style={styles.todayBtn}
        >
          <AppText variant="micro" color="textBrand">
            Hôm nay
          </AppText>
        </Pressable>
      </View>

      <View style={styles.weekRow}>
        {WEEKDAYS.map((lbl, idx) => (
          <View key={lbl} style={styles.weekCell}>
            <AppText
              variant="micro"
              color={idx >= 5 ? 'textBrand' : 'textMuted'}
            >
              {lbl}
            </AppText>
          </View>
        ))}
      </View>

      <View style={styles.grid}>
        {weeks.map((wk, wIdx) => (
          <View key={`wk-${wIdx}`} style={styles.weekRow}>
            {wk.map(cell => {
              const isToday =
                cell.inMonth &&
                cell.year === curY &&
                cell.month === curM &&
                cell.day === curD;
              const isSel = cell.inMonth && selDay === cell.day;
              const hasEv = cell.inMonth && eventDays.has(cell.day);
              const hasHol = cell.inMonth && holidayDays.has(cell.day);

              const circleStyle = isToday
                ? styles.circleToday
                : isSel
                ? styles.circleSel
                : hasHol
                ? styles.circleHoliday
                : hasEv
                ? styles.circleEvent
                : undefined;

              const txtColor = !cell.inMonth
                ? 'textMuted'
                : isToday
                ? 'textOnPrimary'
                : isSel || hasEv
                ? 'textBrand'
                : hasHol
                ? 'textWarning'
                : 'textPrimary';

              return (
                <Pressable
                  key={cell.key}
                  disabled={!cell.inMonth}
                  onPress={() => onSelectDay(cell.day)}
                  style={styles.dayCell}
                >
                  <View
                    style={[
                      styles.dayCircle,
                      circleStyle,
                      isToday && isSel && styles.circleTodaySel,
                    ]}
                  >
                    <AppText
                      variant={
                        isToday || isSel || hasEv || hasHol
                          ? 'caption'
                          : 'bodyCompact'
                      }
                      color={txtColor}
                      tabularNums
                      style={!cell.inMonth ? styles.mutedTxt : undefined}
                    >
                      {cell.day}
                    </AppText>
                  </View>
                  <View style={styles.dotsRow}>
                    {hasEv ? <View style={styles.dotEvent} /> : null}
                    {hasHol ? <View style={styles.dotHoliday} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <Divider />

      <View style={styles.legendRow}>
        <View style={styles.legendLeft}>
          <View style={styles.legendItem}>
            <View style={styles.dotEvent} />
            <AppText variant="micro" color="textSecondary">
              Hôm nay / Người thân
            </AppText>
          </View>
          <View style={styles.legendItem}>
            <View style={styles.dotHoliday} />
            <AppText variant="micro" color="textSecondary">
              Dịp lễ lớn
            </AppText>
          </View>
        </View>

        {selDay !== null ? (
          <Pressable
            accessibilityRole="button"
            hitSlop={defaultHitSlop}
            onPress={() => onSelectDay(selDay)}
          >
            <AppText variant="micro" color="textBrand">
              Bỏ lọc ngày
            </AppText>
          </Pressable>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[8],
    borderRadius: radius.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  navBtn: {
    width: 28,
    height: 28,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayBtn: {
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[4],
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 20,
  },
  grid: {
    gap: spacing[2],
  },
  dayCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 38,
    gap: 3,
  },
  dayCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleToday: {
    backgroundColor: colors.primary,
  },
  circleTodaySel: {
    borderWidth: borderWidth.focus,
    borderColor: colors.primaryPressed,
  },
  circleSel: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.active,
    borderColor: colors.primary,
  },
  circleEvent: {
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandDash,
  },
  circleHoliday: {
    backgroundColor: colors.warningSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderWarning,
  },
  mutedTxt: {
    opacity: 0.45,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 5,
    gap: 3,
  },
  dotEvent: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.primary,
  },
  dotHoliday: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.borderWarning,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  legendLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
});
