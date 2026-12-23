import React, { useCallback, useEffect, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  Button,
  Card,
  Divider,
  Icon,
  SystemState,
  TextLink,
  ToggleSwitch,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { EventCalendarCard } from '@/screens/events/EventCalendarCard';
import { EventCreateSheet } from '@/screens/events/EventCreateSheet';
import {
  getEvents,
  getHolidays,
  getNotifSettings,
  updateEvent,
  updateNotifSettings,
} from '@/services';
import { borderWidth, colors, radius, sizing, spacing } from '@/theme';
import type { EventItem } from '@/types';
import { calcDaysLeft, fmtDateVi, parseApiErr } from '@/utils';

interface HolidayItem {
  id: string;
  title: string;
  day: number | null;
  month: number | null;
  year: number | null;
  dateLabel: string;
  daysLeft: number | null;
}

const NOTIF_OPTIN_KEY = 'giftmatch.notifOptInDone';

const BASE_HOLIDAYS = [
  { key: 'tet-duong', title: 'Tết Dương lịch', day: 1, month: 1 },
  { key: 'valentine', title: 'Lễ Tình nhân Valentine', day: 14, month: 2 },
  { key: 'quoc-te-phu-nu', title: 'Quốc tế Phụ nữ', day: 8, month: 3 },
  { key: 'phu-nu-vn', title: 'Ngày Phụ nữ Việt Nam', day: 20, month: 10 },
  { key: 'nha-giao-vn', title: 'Ngày Nhà giáo Việt Nam', day: 20, month: 11 },
  { key: 'giang-sinh', title: 'Giáng sinh', day: 24, month: 12 },
] as const;

function pad2(val: number): string {
  return String(val).padStart(2, '0');
}

function sortEvents(list: EventItem[]): EventItem[] {
  return [...list].sort(
    (a, b) =>
      (a.daysLeft ?? Number.MAX_SAFE_INTEGER) -
      (b.daysLeft ?? Number.MAX_SAFE_INTEGER),
  );
}

function getEventSolarParts(item: EventItem): {
  day: number;
  month: number;
  year: number | null;
} {
  if (item.nextOccurrenceSolar) {
    const dt = new Date(item.nextOccurrenceSolar);
    if (!Number.isNaN(dt.getTime())) {
      return {
        day: dt.getDate(),
        month: dt.getMonth() + 1,
        year: dt.getFullYear(),
      };
    }
  }
  return {
    day: item.eventDay,
    month: item.eventMonth,
    year: item.eventYear ?? null,
  };
}

function fmtEventDate(item: EventItem): string {
  const parts = getEventSolarParts(item);
  const base =
    item.calendarType === 'LUNAR'
      ? `${pad2(item.eventDay)}/${pad2(item.eventMonth)} Âm lịch (${pad2(parts.day)}/${pad2(parts.month)})`
      : `${pad2(item.eventDay)}/${pad2(item.eventMonth)} Dương lịch`;
  const days = item.daysLeft ?? calcDaysLeft(item.nextOccurrenceSolar);
  if (days !== null && days !== undefined) {
    return `${base} · Còn ${Math.max(0, days)} ngày`;
  }
  return base;
}

function fmtRemindLabel(offsets?: number[]): string {
  const nums =
    Array.isArray(offsets) && offsets.length > 0 ? offsets : [7, 3, 1];
  return `Nhắc trước ${nums.join(' · ')} ngày`;
}

function calcRecurringDaysLeft(day: number, month: number): number {
  const now = new Date();
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  let target = new Date(y, month - 1, day);
  if (target.getTime() < today.getTime()) {
    target = new Date(y + 1, month - 1, day);
  }
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function normHoliday(raw: Record<string, unknown>, idx: number): HolidayItem {
  const id = String(raw.key ?? raw.id ?? raw.code ?? raw.slug ?? idx);
  const title = String(
    raw.title ?? raw.name ?? raw.holidayName ?? 'Ngày lễ nổi bật',
  );
  const cal = raw.calendarType === 'LUNAR' ? 'Âm lịch' : 'Dương lịch';
  const rawDate =
    typeof raw.nextOccurrenceSolar === 'string'
      ? raw.nextOccurrenceSolar
      : typeof raw.solarDate === 'string'
      ? raw.solarDate
      : typeof raw.date === 'string'
      ? raw.date
      : null;

  let day =
    typeof raw.day === 'number'
      ? raw.day
      : typeof raw.eventDay === 'number'
      ? raw.eventDay
      : null;
  let month =
    typeof raw.month === 'number'
      ? raw.month
      : typeof raw.eventMonth === 'number'
      ? raw.eventMonth
      : null;
  let year: number | null = null;

  if (rawDate) {
    const dt = new Date(rawDate);
    if (!Number.isNaN(dt.getTime())) {
      day = dt.getDate();
      month = dt.getMonth() + 1;
      year = dt.getFullYear();
    }
  }

  let dateLabel = '';
  if (day !== null && month !== null) {
    dateLabel = `${pad2(day)}/${pad2(month)} ${cal}`;
  } else if (rawDate) {
    dateLabel = fmtDateVi(rawDate) || rawDate;
  }

  const daysLeft =
    typeof raw.daysRemaining === 'number'
      ? raw.daysRemaining
      : typeof raw.daysLeft === 'number'
      ? raw.daysLeft
      : calcDaysLeft(rawDate);

  return { id, title, day, month, year, dateLabel, daysLeft };
}

function buildFallbackHolidays(): HolidayItem[] {
  return BASE_HOLIDAYS.map(h => {
    const daysLeft = calcRecurringDaysLeft(h.day, h.month);
    return {
      id: h.key,
      title: h.title,
      day: h.day,
      month: h.month,
      year: null,
      dateLabel: `${pad2(h.day)}/${pad2(h.month)} Dương lịch`,
      daysLeft,
    };
  });
}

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

export function EventsScreen() {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { requireAuth, openGigi, showToast } = useUi();

  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selDay, setSelDay] = useState<number | null>(null);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState('');
  const [pushEnabled, setPushEnabled] = useState(false);
  const [notifDismissed, setNotifDismissed] = useState(false);
  const [enablingNotif, setEnablingNotif] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const userId = user?.id ?? 0;

  const getData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErr('');

      try {
        if (userId > 0) {
          const [holRes, evRes, setRes, optRes] = await Promise.allSettled([
            getHolidays(userId),
            getEvents(userId),
            getNotifSettings(userId),
            AsyncStorage.getItem(NOTIF_OPTIN_KEY),
          ]);

          if (holRes.status === 'fulfilled' && Array.isArray(holRes.value)) {
            setHolidays(holRes.value.map((item, idx) => normHoliday(item, idx)));
          }
          if (evRes.status === 'fulfilled' && Array.isArray(evRes.value)) {
            setEvents(sortEvents(evRes.value));
          } else if (evRes.status === 'rejected') {
            setErr(parseApiErr(evRes.reason).message);
          }
          const localOpt =
            optRes.status === 'fulfilled' && optRes.value === '1';
          if (localOpt) {
            setPushEnabled(true);
          } else if (setRes.status === 'fulfilled' && setRes.value) {
            setPushEnabled(false);
          }
        } else {
          setPushEnabled(false);
          const holList = await getHolidays();
          setHolidays(
            Array.isArray(holList)
              ? holList.map((item, idx) => normHoliday(item, idx))
              : [],
          );
        }
      } catch (e) {
        setErr(parseApiErr(e).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [userId],
  );

  useEffect(() => {
    getData(false);
  }, [getData]);

  const handlePrevMonth = () => {
    setSelDay(null);
    if (viewMonth === 0) {
      setViewYear(y => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelDay(null);
    if (viewMonth === 11) {
      setViewYear(y => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth(m => m + 1);
    }
  };

  const handleToday = () => {
    const today = new Date();
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelDay(null);
  };

  const handleSelectDay = (day: number) => {
    setSelDay(prev => (prev === day ? null : day));
  };

  const handleOpenAdd = () => {
    requireAuth('Đăng nhập để tạo và đồng bộ lịch nhắc sự kiện.', () =>
      setSheetOpen(true),
    );
  };

  const handleEnableNotif = async () => {
    if (!user) {
      requireAuth('Đăng nhập để bật thông báo nhắc các ngày quan trọng.');
      return;
    }
    setEnablingNotif(true);
    try {
      if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
        const perm = PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS;
        if (perm) {
          await PermissionsAndroid.request(perm).catch(() => null);
        }
      }
      await updateNotifSettings(
        {
          channelWebPush: true,
          channelInApp: true,
          remindEvent7Days: true,
          remindEvent3Days: true,
          remindEvent1Day: true,
        },
        user.id,
      );
      await AsyncStorage.setItem(NOTIF_OPTIN_KEY, '1').catch(() => {});
      setPushEnabled(true);
      showToast('Đã bật nhắc sự kiện trước 7 · 3 · 1 ngày.');
    } catch (e) {
      showToast(parseApiErr(e).message);
    } finally {
      setEnablingNotif(false);
    }
  };

  const handleToggleEvent = async (item: EventItem, next: boolean) => {
    if (togglingId !== null) {
      return;
    }
    if (!user) {
      requireAuth('Đăng nhập để cập nhật lịch nhắc sự kiện.');
      return;
    }
    const prevList = events;
    const optimistic = events.map(ev =>
      ev.id === item.id ? { ...ev, isActive: next } : ev,
    );
    setEvents(optimistic);
    setTogglingId(item.id);
    try {
      const updated = await updateEvent(
        item.id,
        { isActive: next },
        user.id,
      );
      setEvents(optimistic.map(ev => (ev.id === item.id ? updated : ev)));
      showToast(next ? 'Đã bật nhắc sự kiện.' : 'Đã tạm tắt nhắc sự kiện.');
    } catch (e) {
      setEvents(prevList);
      showToast(parseApiErr(e).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreated = (created: EventItem) => {
    setSheetOpen(false);
    setEvents(sortEvents([created, ...events]));
    showToast('Đã thêm sự kiện nhắc nhở.');
    getData(true);
  };

  const monthNum = viewMonth + 1;
  const allHolidays = holidays.length > 0 ? holidays : buildFallbackHolidays();

  const eventDays = new Set<number>();
  for (const ev of events) {
    const p = getEventSolarParts(ev);
    if (p.month === monthNum && (p.year === null || p.year === viewYear)) {
      eventDays.add(p.day);
    }
  }

  const holidayDays = new Set<number>();
  for (const h of allHolidays) {
    if (h.month === monthNum && h.day !== null) {
      holidayDays.add(h.day);
    }
  }

  const monthHolidays = allHolidays.filter(h => {
    if (h.month !== monthNum || h.day === null) {
      return false;
    }
    return selDay === null ? true : h.day === selDay;
  });

  const monthEvents = events.filter(ev => {
    const p = getEventSolarParts(ev);
    if (p.month !== monthNum) {
      return false;
    }
    return selDay === null ? true : p.day === selDay;
  });

  const otherEvents = events.filter(ev => {
    const p = getEventSolarParts(ev);
    return p.month !== monthNum;
  });

  const monthTotalCount = monthHolidays.length + monthEvents.length;
  const showBanner = !notifDismissed && !pushEnabled;
  const scrollBottomStyle: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
  };

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <AppText variant="h1Screen" color="textPrimary">
            Lịch nhắc
          </AppText>
          <AppText variant="bodyCompact" color="textSecondary">
            Lịch tháng & sự kiện Âm/Dương
          </AppText>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thêm sự kiện nhắc nhở"
          onPress={handleOpenAdd}
          style={styles.addBtn}
        >
          <AppText variant="caption" color="textBrand">
            + Thêm
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, scrollBottomStyle]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getData(true)}
            tintColor={colors.primary}
          />
        }
      >
        <EventCalendarCard
          year={viewYear}
          month={viewMonth}
          selDay={selDay}
          eventDays={eventDays}
          holidayDays={holidayDays}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onToday={handleToday}
          onSelectDay={handleSelectDay}
        />

        {showBanner ? (
          <Card elevated={false} padding={spacing[10]} style={styles.notifStrip}>
            <View style={styles.notifLeft}>
              <View style={styles.bellTile}>
                <Icon name="bell" size="sm" color="iconBrand" />
              </View>
              <View style={styles.flex1}>
                <AppText variant="bodyCompactMedium" color="textPrimary">
                  Bật nhắc trước 7 · 3 · 1 ngày
                </AppText>
                <AppText variant="micro" color="textSecondary">
                  Chỉ xin quyền Thông báo · Không đọc Danh bạ
                </AppText>
              </View>
            </View>

            <View style={styles.notifActions}>
              <Button
                label="Bật"
                variant="primary"
                size="sm"
                loading={enablingNotif}
                onPress={handleEnableNotif}
                style={styles.enableBtn}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ẩn thông báo"
                disabled={enablingNotif}
                onPress={() => setNotifDismissed(true)}
                hitSlop={spacing[6]}
              >
                <Icon name="close" size={14} color="iconSecondary" />
              </Pressable>
            </View>
          </Card>
        ) : null}

        <View style={styles.section}>
          <View style={styles.secHeader}>
            <View style={styles.secTitleRow}>
              <AppText variant="titleNav" color="textPrimary">
                {selDay !== null
                  ? `Sự kiện ngày ${pad2(selDay)}/${pad2(monthNum)}`
                  : `Sự kiện sắp tới · Tháng ${monthNum}`}
              </AppText>
              <Badge label={String(monthTotalCount)} tone="brand" />
            </View>
            <AppText variant="micro" color="textMuted">
              Âm & Dương lịch
            </AppText>
          </View>

          {loading && events.length === 0 && holidays.length === 0 ? (
            <SystemState state="loading" title="Đang tải lịch nhắc..." />
          ) : err && events.length === 0 && monthHolidays.length === 0 ? (
            <SystemState
              state="error"
              title="Không tải được sự kiện"
              message={err}
              actionLabel="Thử lại"
              onAction={() => getData(false)}
            />
          ) : monthTotalCount === 0 ? (
            <SystemState
              state="empty"
              title={
                selDay !== null
                  ? `Ngày ${pad2(selDay)}/${pad2(monthNum)} chưa có lịch`
                  : `Tháng ${monthNum} chưa có sự kiện`
              }
              message="Thêm sinh nhật, ngày kỷ niệm Âm hoặc Dương lịch để GiGi nhắc sớm trước 7 · 3 · 1 ngày."
              actionLabel="+ Thêm sự kiện"
              onAction={handleOpenAdd}
            />
          ) : (
            <View style={styles.listGap}>
              {monthHolidays.map(item => (
                <Card
                  key={item.id}
                  elevated={false}
                  padding={spacing[12]}
                  style={styles.holidayCard}
                  onPress={() =>
                    openGigi({
                      initialPrompt: `Gợi ý quà cho dịp ${item.title}`,
                    })
                  }
                >
                  <View style={styles.cardTopRow}>
                    <View style={styles.cardLeft}>
                      <DateTile
                        month={item.month ?? monthNum}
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
                          {item.daysLeft !== null
                            ? ` · Còn ${Math.max(0, item.daysLeft)} ngày`
                            : ''}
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
              ))}

              {monthEvents.map(item => {
                const p = getEventSolarParts(item);
                const linkLabel = item.recipientNameSnapshot
                  ? `Chọn quà cho ${item.recipientNameSnapshot} →`
                  : 'Xem gợi ý quà →';
                const prompt = item.recipientNameSnapshot
                  ? `Gợi ý quà ${item.title} cho ${item.recipientNameSnapshot}`
                  : `Gợi ý quà cho dịp ${item.title}`;

                return (
                  <Card
                    key={item.id}
                    elevated={false}
                    padding={spacing[12]}
                    style={styles.eventCard}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.cardLeft}>
                        <DateTile month={p.month} day={p.day} />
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
                        disabled={togglingId !== null}
                        onChange={next => handleToggleEvent(item, next)}
                      />
                    </View>

                    <Divider />

                    <View style={styles.cardFoot}>
                      <AppText variant="micro" color="textMuted">
                        {fmtRemindLabel(item.remindDaysBefore)}
                      </AppText>
                      <TextLink
                        label={linkLabel}
                        onPress={() =>
                          openGigi({
                            recipientId: item.recipientId ?? undefined,
                            initialPrompt: prompt,
                          })
                        }
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
          )}
        </View>

        {selDay === null && otherEvents.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.secHeader}>
              <AppText variant="titleNav" color="textPrimary">
                Sự kiện các tháng khác
              </AppText>
              <Badge label={String(otherEvents.length)} tone="muted" />
            </View>

            <View style={styles.listGap}>
              {otherEvents.map(item => {
                const p = getEventSolarParts(item);
                const linkLabel = item.recipientNameSnapshot
                  ? `Chọn quà cho ${item.recipientNameSnapshot} →`
                  : 'Xem gợi ý quà →';
                const prompt = item.recipientNameSnapshot
                  ? `Gợi ý quà ${item.title} cho ${item.recipientNameSnapshot}`
                  : `Gợi ý quà cho dịp ${item.title}`;

                return (
                  <Card
                    key={item.id}
                    elevated={false}
                    padding={spacing[12]}
                    style={styles.eventCard}
                  >
                    <View style={styles.cardTopRow}>
                      <View style={styles.cardLeft}>
                        <DateTile month={p.month} day={p.day} />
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
                        disabled={togglingId !== null}
                        onChange={next => handleToggleEvent(item, next)}
                      />
                    </View>

                    <Divider />

                    <View style={styles.cardFoot}>
                      <AppText variant="micro" color="textMuted">
                        {fmtRemindLabel(item.remindDaysBefore)}
                      </AppText>
                      <TextLink
                        label={linkLabel}
                        onPress={() =>
                          openGigi({
                            recipientId: item.recipientId ?? undefined,
                            initialPrompt: prompt,
                          })
                        }
                      />
                    </View>
                  </Card>
                );
              })}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {user ? (
        <EventCreateSheet
          visible={sheetOpen}
          userId={user.id}
          onClose={() => setSheetOpen(false)}
          onCreated={handleCreated}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex1: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[8],
    paddingBottom: spacing[8],
    gap: spacing[12],
  },
  headerCopy: {
    flex: 1,
    gap: spacing[2],
  },
  addBtn: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[4],
    gap: spacing[12],
  },
  notifStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
    borderRadius: radius.md,
    gap: spacing[8],
  },
  notifLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  bellTile: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  enableBtn: {
    height: 32,
    paddingHorizontal: spacing[12],
    borderRadius: radius.pill,
  },
  section: {
    gap: spacing[10],
  },
  secHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  secTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
  },
  listGap: {
    gap: spacing[10],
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
