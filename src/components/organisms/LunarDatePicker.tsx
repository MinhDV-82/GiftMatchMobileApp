import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { AppText, Icon } from '@/components/atoms';
import { Card, SegmentedTabs } from '@/components/molecules';
import { borderWidth, colors, defaultHitSlop, radius, spacing } from '@/theme';
import {
  convertLunarToSolar,
  convertSolarToLunar,
  getCanChiYear,
  getLunarMonthDays,
  getLunarMonthLabel,
  getLunarShortMonth,
  getSolarMonthDays,
} from '@/utils';

export type CalendarMode = 'solar' | 'lunar';

export interface LunarDateValue {
  mode: CalendarMode;
  day: number;
  month: number;
  year: number;
  isLeap?: boolean;
}

export interface LunarDatePickerProps {
  value: LunarDateValue;
  onChange: (next: LunarDateValue) => void;
  style?: StyleProp<ViewStyle>;
}

const CAL_TABS = [
  { key: 'solar', label: 'Dương lịch' },
  { key: 'lunar', label: 'Âm lịch' },
] as const;

const WEEKDAYS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;
const MONTHS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
const MIN_YEAR = 1940;
const MAX_YEAR = 2040;

type SubPanel = 'days' | 'months' | 'years';

function pad2(val: number): string {
  return String(val).padStart(2, '0');
}

function clampDay(mode: CalendarMode, day: number, month: number, year: number): number {
  const max =
    mode === 'lunar'
      ? getLunarMonthDays(month, year)
      : getSolarMonthDays(month, year);
  return Math.max(1, Math.min(max, day));
}

function buildSolarRows(year: number, month: number): Array<Array<number | null>> {
  const firstDow = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const totalDays = getSolarMonthDays(month, year);
  const slots: Array<number | null> = [];
  for (let i = 0; i < firstDow; i++) {
    slots.push(null);
  }
  for (let d = 1; d <= totalDays; d++) {
    slots.push(d);
  }
  while (slots.length % 7 !== 0) {
    slots.push(null);
  }
  const rows: Array<Array<number | null>> = [];
  for (let i = 0; i < slots.length; i += 7) {
    rows.push(slots.slice(i, i + 7));
  }
  return rows;
}

function buildLunarRows(maxDays: number): Array<Array<number | null>> {
  const slots: Array<number | null> = [];
  for (let d = 1; d <= maxDays; d++) {
    slots.push(d);
  }
  while (slots.length % 6 !== 0) {
    slots.push(null);
  }
  const rows: Array<Array<number | null>> = [];
  for (let i = 0; i < slots.length; i += 6) {
    rows.push(slots.slice(i, i + 6));
  }
  return rows;
}

export function LunarDatePicker({
  value,
  onChange,
  style,
}: LunarDatePickerProps) {
  const [panel, setPanel] = useState<SubPanel>('days');

  const isLunar = value.mode === 'lunar';
  const isLeap = Boolean(isLunar && value.isLeap);
  const maxDays = isLunar
    ? getLunarMonthDays(value.month, value.year, isLeap)
    : getSolarMonthDays(value.month, value.year);
  const safeDay = Math.max(1, Math.min(maxDays, value.day));

  const counterpart = isLunar
    ? convertLunarToSolar(safeDay, value.month, value.year, isLeap)
    : convertSolarToLunar(safeDay, value.month, value.year);

  const handleModeChange = (nextKey: string) => {
    const nextMode = nextKey as CalendarMode;
    if (nextMode === value.mode) {
      return;
    }
    setPanel('days');
    if (nextMode === 'lunar') {
      const lunar = convertSolarToLunar(safeDay, value.month, value.year);
      onChange({
        mode: 'lunar',
        day: lunar.day,
        month: lunar.month,
        year: lunar.year,
        isLeap: lunar.isLeap,
      });
      return;
    }
    const solar = convertLunarToSolar(safeDay, value.month, value.year, isLeap);
    onChange({
      mode: 'solar',
      day: solar.day,
      month: solar.month,
      year: solar.year,
      isLeap: false,
    });
  };

  const shiftMonth = (delta: number) => {
    let nextMonth = value.month + delta;
    let nextYear = value.year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear = Math.max(MIN_YEAR, nextYear - 1);
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear = Math.min(MAX_YEAR, nextYear + 1);
    }
    onChange({
      ...value,
      month: nextMonth,
      year: nextYear,
      isLeap: false,
      day: clampDay(value.mode, safeDay, nextMonth, nextYear),
    });
  };

  const handlePickMonth = (m: number) => {
    onChange({
      ...value,
      month: m,
      isLeap: false,
      day: clampDay(value.mode, safeDay, m, value.year),
    });
    setPanel('days');
  };

  const handlePickYear = (y: number) => {
    onChange({
      ...value,
      year: y,
      isLeap: false,
      day: clampDay(value.mode, safeDay, value.month, y),
    });
    setPanel('days');
  };

  const handlePickToday = () => {
    const now = new Date();
    setPanel('days');
    if (isLunar) {
      const lunar = convertSolarToLunar(
        now.getDate(),
        now.getMonth() + 1,
        now.getFullYear(),
      );
      onChange({
        mode: 'lunar',
        day: lunar.day,
        month: lunar.month,
        year: lunar.year,
        isLeap: lunar.isLeap,
      });
      return;
    }
    onChange({
      mode: 'solar',
      day: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      isLeap: false,
    });
  };

  const years: number[] = [];
  for (let y = MAX_YEAR; y >= MIN_YEAR; y--) {
    years.push(y);
  }

  const monthHeading = isLunar
    ? getLunarMonthLabel(value.month)
    : `Tháng ${value.month}`;
  const canChi = getCanChiYear(isLunar ? value.year : counterpart.year);

  const solarRows = isLunar ? [] : buildSolarRows(value.year, value.month);
  const lunarRows = isLunar ? buildLunarRows(maxDays) : [];

  return (
    <Card padding={spacing[12]} style={[styles.card, style]}>
      <SegmentedTabs
        items={CAL_TABS}
        activeKey={value.mode}
        onChange={handleModeChange}
      />

      <View style={styles.navBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tháng trước"
          hitSlop={defaultHitSlop}
          onPress={() => shiftMonth(-1)}
          style={styles.navBtn}
        >
          <Icon name="back" size={14} color="iconSecondary" />
        </Pressable>

        <View style={styles.navSelectors}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setPanel(p => (p === 'months' ? 'days' : 'months'))}
            style={[
              styles.selectorPill,
              panel === 'months' ? styles.selectorPillActive : undefined,
            ]}
          >
            <AppText
              variant="caption"
              color={panel === 'months' ? 'textBrand' : 'textPrimary'}
            >
              {monthHeading} ▾
            </AppText>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            onPress={() => setPanel(p => (p === 'years' ? 'days' : 'years'))}
            style={[
              styles.selectorPill,
              panel === 'years' ? styles.selectorPillActive : undefined,
            ]}
          >
            <AppText
              variant="caption"
              color={panel === 'years' ? 'textBrand' : 'textPrimary'}
              tabularNums
            >
              {value.year} ▾
            </AppText>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tháng sau"
          hitSlop={defaultHitSlop}
          onPress={() => shiftMonth(1)}
          style={styles.navBtn}
        >
          <Icon name="chevronRight" size={14} color="iconSecondary" />
        </Pressable>
      </View>

      {panel === 'months' ? (
        <View style={styles.pickerGrid3}>
          {MONTHS.map(m => {
            const active = m === value.month;
            return (
              <Pressable
                key={m}
                accessibilityRole="button"
                onPress={() => handlePickMonth(m)}
                style={[styles.gridPill, active ? styles.gridPillActive : undefined]}
              >
                <AppText
                  variant="caption"
                  color={active ? 'textOnPrimary' : 'textPrimary'}
                >
                  {isLunar ? getLunarShortMonth(m) : `Tháng ${m}`}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      ) : panel === 'years' ? (
        <ScrollView
          style={styles.yearScroll}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.pickerGrid3}
        >
          {years.map(y => {
            const active = y === value.year;
            return (
              <Pressable
                key={y}
                accessibilityRole="button"
                onPress={() => handlePickYear(y)}
                style={[styles.gridPill, active ? styles.gridPillActive : undefined]}
              >
                <AppText
                  variant="caption"
                  color={active ? 'textOnPrimary' : 'textPrimary'}
                  tabularNums
                >
                  {y}
                </AppText>
                {isLunar ? (
                  <AppText
                    variant="micro"
                    color={active ? 'textOnPrimary' : 'textMuted'}
                    style={styles.yearSubTxt}
                  >
                    {getCanChiYear(y)}
                  </AppText>
                ) : null}
              </Pressable>
            );
          })}
        </ScrollView>
      ) : isLunar ? (
        <View style={styles.lunarSection}>
          <AppText variant="micro" color="textMuted">
            Năm {canChi} · {maxDays === 30 ? 'Tháng đủ (30 ngày)' : 'Tháng thiếu (29 ngày)'}
          </AppText>

          <View style={styles.lunarGrid}>
            {lunarRows.map((row, rIdx) => (
              <View key={`lr-${rIdx}`} style={styles.gridRow}>
                {row.map((d, cIdx) => {
                  if (d === null) {
                    return <View key={`le-${rIdx}-${cIdx}`} style={styles.lunarCell} />;
                  }
                  const active = d === safeDay;
                  const special = d === 1 || d === 15;
                  return (
                    <Pressable
                      key={`ld-${d}`}
                      accessibilityRole="button"
                      onPress={() => onChange({ ...value, day: d })}
                      style={[
                        styles.lunarCell,
                        styles.lunarCellBox,
                        special && !active ? styles.lunarCellSpecial : undefined,
                        active ? styles.lunarCellActive : undefined,
                      ]}
                    >
                      <AppText
                        variant="caption"
                        color={
                          active
                            ? 'textOnPrimary'
                            : special
                            ? 'textBrand'
                            : 'textPrimary'
                        }
                        tabularNums
                      >
                        {d <= 10 ? `M${d}` : d === 15 ? 'Rằm' : String(d)}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.solarSection}>
          <View style={styles.gridRow}>
            {WEEKDAYS.map((w, idx) => (
              <View key={w} style={styles.weekHeadCell}>
                <AppText
                  variant="micro"
                  color={idx >= 5 ? 'textBrand' : 'textMuted'}
                >
                  {w}
                </AppText>
              </View>
            ))}
          </View>

          <View style={styles.solarGrid}>
            {solarRows.map((row, rIdx) => (
              <View key={`sr-${rIdx}`} style={styles.gridRow}>
                {row.map((d, cIdx) => {
                  if (d === null) {
                    return <View key={`se-${rIdx}-${cIdx}`} style={styles.solarCell} />;
                  }
                  const active = d === safeDay;
                  const lunar = convertSolarToLunar(d, value.month, value.year);
                  const isLunarKey = lunar.day === 1 || lunar.day === 15;
                  const lunarSub =
                    lunar.day === 1
                      ? `${lunar.day}/${lunar.month}`
                      : String(lunar.day);
                  return (
                    <Pressable
                      key={`sd-${d}`}
                      accessibilityRole="button"
                      onPress={() => onChange({ ...value, day: d })}
                      style={[
                        styles.solarCell,
                        active ? styles.solarCellActive : undefined,
                      ]}
                    >
                      <AppText
                        variant="caption"
                        color={active ? 'textOnPrimary' : 'textPrimary'}
                        tabularNums
                        style={styles.solarNum}
                      >
                        {d}
                      </AppText>
                      <AppText
                        variant="micro"
                        color={
                          active
                            ? 'textOnPrimary'
                            : isLunarKey
                            ? 'textBrand'
                            : 'textMuted'
                        }
                        tabularNums
                        style={styles.lunarTiny}
                      >
                        {lunarSub}
                      </AppText>
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.summaryBox}>
        <View style={styles.summaryMainRow}>
          <AppText variant="caption" color="textPrimary" tabularNums>
            {isLunar
              ? `${safeDay <= 10 ? `Mùng ${safeDay}` : `Ngày ${safeDay}`} ${getLunarMonthLabel(value.month)}${isLeap ? ' nhuận' : ''}, ${value.year} (Âm lịch)`
              : `${pad2(safeDay)}/${pad2(value.month)}/${value.year} (Dương lịch)`}
          </AppText>
          <Pressable
            accessibilityRole="button"
            hitSlop={defaultHitSlop}
            onPress={handlePickToday}
          >
            <AppText variant="micro" color="textBrand">
              Hôm nay
            </AppText>
          </Pressable>
        </View>
        <AppText variant="micro" color="textBrand" tabularNums>
          {isLunar
            ? `Quy đổi Dương lịch: ${pad2(counterpart.day)}/${pad2(counterpart.month)}/${counterpart.year} · Năm ${canChi}`
            : `Âm lịch VN: ${pad2(counterpart.day)}/${pad2(counterpart.month)}/${counterpart.year} (${canChi})`}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing[10],
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  navBtn: {
    width: 30,
    height: 30,
    borderRadius: radius.xs,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navSelectors: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[6],
  },
  selectorPill: {
    height: 30,
    paddingHorizontal: spacing[10],
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorPillActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  pickerGrid3: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  yearScroll: {
    maxHeight: 190,
  },
  gridPill: {
    width: '31.2%',
    minHeight: 36,
    paddingVertical: spacing[6],
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  yearSubTxt: {
    fontSize: 9.5,
    lineHeight: 12,
    fontWeight: '400',
  },
  solarSection: {
    gap: spacing[4],
  },
  solarGrid: {
    gap: spacing[2],
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[2],
  },
  weekHeadCell: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: 18,
  },
  solarCell: {
    flex: 1,
    height: 36,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  solarCellActive: {
    backgroundColor: colors.primary,
  },
  solarNum: {
    lineHeight: 15,
  },
  lunarTiny: {
    fontSize: 9,
    lineHeight: 11,
    fontWeight: '400',
  },
  lunarSection: {
    gap: spacing[8],
  },
  lunarGrid: {
    gap: spacing[4],
  },
  lunarCell: {
    flex: 1,
    height: 32,
  },
  lunarCellBox: {
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lunarCellSpecial: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  lunarCellActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  summaryBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[8],
    gap: spacing[2],
  },
  summaryMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
});
