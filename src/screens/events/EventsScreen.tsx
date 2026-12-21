import React, { useCallback, useEffect, useState } from 'react';
import {
  PermissionsAndroid,
  Platform,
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
  EventCard,
  Icon,
  SkeletonCard,
  SystemState,
  TextLink,
  ToggleSwitch,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  getEvents,
  getHolidays,
  getNotifSettings,
  updateEvent,
  updateNotifSettings,
} from '@/services';
import { setEvents, useAppDispatch, useAppSelector } from '@/store';
import { colors, sizing, spacing } from '@/theme';
import type { EventItem } from '@/types';
import { calcDaysLeft, fmtDateVi, parseApiErr } from '@/utils';
import { EventCreateSheet } from './EventCreateSheet';

interface HolidayItem {
  id: string;
  title: string;
  dateLabel: string;
  daysLeft: number | null;
}

const NOTIF_OPTIN_KEY = 'giftmatch.notifOptInDone';

function sortEvents(list: EventItem[]): EventItem[] {
  return [...list].sort(
    (a, b) =>
      (a.daysRemaining ?? Number.MAX_SAFE_INTEGER) -
      (b.daysRemaining ?? Number.MAX_SAFE_INTEGER),
  );
}

function pad2(val: number): string {
  return String(val).padStart(2, '0');
}

function fmtEventDate(item: EventItem): string {
  const calText = item.calendarType === 'LUNAR' ? '(Âm lịch)' : '(Dương lịch)';
  const base = `${pad2(item.day)}/${pad2(item.month)} ${calText}`;
  const days = item.daysRemaining ?? calcDaysLeft(item.nextSolarDate);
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

function normHoliday(raw: Record<string, unknown>, idx: number): HolidayItem {
  const id = String(raw.key ?? raw.id ?? raw.code ?? raw.slug ?? idx);
  const title = String(
    raw.title ?? raw.name ?? raw.holidayName ?? 'Ngày lễ nổi bật',
  );
  const cal = raw.calendarType === 'LUNAR' ? '(Âm lịch)' : '(Dương lịch)';
  const day =
    typeof raw.day === 'number'
      ? raw.day
      : typeof raw.eventDay === 'number'
      ? raw.eventDay
      : null;
  const month =
    typeof raw.month === 'number'
      ? raw.month
      : typeof raw.eventMonth === 'number'
      ? raw.eventMonth
      : null;
  const rawDate =
    typeof raw.nextOccurrenceSolar === 'string'
      ? raw.nextOccurrenceSolar
      : typeof raw.solarDate === 'string'
      ? raw.solarDate
      : typeof raw.date === 'string'
      ? raw.date
      : null;

  let dateLabel = '';
  if (day !== null && month !== null) {
    dateLabel = `${pad2(day)}/${pad2(month)} ${cal}`;
  } else if (rawDate) {
    const formatted = fmtDateVi(rawDate);
    dateLabel = formatted || rawDate;
  }

  const daysLeft =
    typeof raw.daysRemaining === 'number'
      ? raw.daysRemaining
      : typeof raw.daysLeft === 'number'
      ? raw.daysLeft
      : calcDaysLeft(rawDate);

  return {
    id,
    title,
    dateLabel,
    daysLeft,
  };
}

export function EventsScreen() {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, openGigi, showToast } = useUi();

  const events = useAppSelector(s => s.events.list);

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
            getHolidays({ userId }),
            getEvents({ userId }),
            getNotifSettings({ userId }),
            AsyncStorage.getItem(NOTIF_OPTIN_KEY),
          ]);

          if (holRes.status === 'fulfilled' && Array.isArray(holRes.value)) {
            setHolidays(holRes.value.map((item, idx) => normHoliday(item, idx)));
          }
          if (evRes.status === 'fulfilled' && Array.isArray(evRes.value)) {
            dispatch(setEvents(sortEvents(evRes.value)));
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
    [dispatch, userId],
  );

  useEffect(() => {
    getData(false);
  }, [getData]);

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
        { pushEnabled: true, remindDaysBefore: [7, 3, 1] },
        { userId: user.id },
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
      ev.id === item.id ? { ...ev, isEnabled: next } : ev,
    );
    dispatch(setEvents(optimistic));
    setTogglingId(item.id);
    try {
      const updated = await updateEvent(
        item.id,
        { isActive: next },
        { userId: user.id },
      );
      dispatch(
        setEvents(optimistic.map(ev => (ev.id === item.id ? updated : ev))),
      );
      showToast(
        next ? 'Đã bật nhắc sự kiện.' : 'Đã tạm tắt nhắc sự kiện.',
      );
    } catch (e) {
      dispatch(setEvents(prevList));
      showToast(parseApiErr(e).message);
    } finally {
      setTogglingId(null);
    }
  };

  const handleCreated = (created: EventItem) => {
    setSheetOpen(false);
    dispatch(setEvents([created, ...events]));
    showToast('Đã thêm sự kiện nhắc nhở.');
    getData(true);
  };

  const scrollBottomStyle: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
  };

  const showBanner = !notifDismissed && !pushEnabled;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
      <View style={styles.topBarWrap}>
        <TopAppBar
          title="Lịch nhắc sự kiện"
          compact
          rightSlot={<TextLink label="+ Thêm" onPress={handleOpenAdd} />}
        />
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
        {showBanner ? (
          <Card elevated={false} padding={spacing[14]} style={styles.notifCard}>
            <View style={styles.notifHeader}>
              <Icon name="bellFilled" size="md" color="iconBrand" />
              <AppText
                variant="titleCard"
                color="textPrimary"
                style={styles.flex1}
              >
                Bật thông báo nhắc ngày quan trọng
              </AppText>
            </View>

            <AppText variant="bodyCompact" color="textSecondary">
              GiftMatch chỉ xin quyền Thông báo khi bạn chủ động bật (nhắc
              trước 7 · 3 · 1 ngày). Không truy cập Vị trí, Danh bạ hay Lịch hệ
              thống.
            </AppText>

            <View style={styles.notifActions}>
              <Button
                label="Cho phép thông báo"
                variant="primary"
                size="sm"
                loading={enablingNotif}
                onPress={handleEnableNotif}
                style={styles.flex1}
              />
              <Button
                label="Để sau"
                variant="outline"
                size="sm"
                disabled={enablingNotif}
                onPress={() => setNotifDismissed(true)}
                style={styles.flex1}
              />
            </View>
          </Card>
        ) : null}

        <View style={styles.section}>
          <AppText variant="titleCard" color="textPrimary">
            Sự kiện sắp tới (Âm & Dương lịch)
          </AppText>

          {loading && events.length === 0 ? (
            <SystemState state="loading" title="Đang tải lịch nhắc..." />
          ) : err && events.length === 0 ? (
            <SystemState
              state="error"
              title="Không tải được sự kiện"
              message={err}
              actionLabel="Thử lại"
              onAction={() => getData(false)}
            />
          ) : events.length === 0 ? (
            <SystemState
              state="empty"
              title="Chưa có sự kiện nào"
              message="Thêm sinh nhật, ngày kỷ niệm Âm hoặc Dương lịch để GiGi nhắc sớm trước 7 · 3 · 1 ngày."
              actionLabel="+ Thêm sự kiện"
              onAction={handleOpenAdd}
            />
          ) : (
            <View style={styles.listGap}>
              {events.map(item => {
                const linkLabel = item.recipientName
                  ? `Chọn quà cho ${item.recipientName} ›`
                  : 'Chọn quà với GiGi ›';
                const prompt = item.recipientName
                  ? `Gợi ý quà ${item.title} cho ${item.recipientName}`
                  : `Gợi ý quà cho dịp ${item.title}`;

                return (
                  <EventCard
                    key={item.id}
                    elevated={false}
                    title={item.title}
                    dateText={fmtEventDate(item)}
                    rightSlot={
                      <ToggleSwitch
                        value={item.isEnabled !== false}
                        disabled={togglingId !== null}
                        onChange={next => handleToggleEvent(item, next)}
                      />
                    }
                    footerSlot={
                      <View style={styles.eventMetaRow}>
                        <Badge
                          label={fmtRemindLabel(item.remindOffsets)}
                          tone="muted"
                        />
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
                    }
                  />
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <AppText variant="titleCard" color="textPrimary">
            Ngày lễ nổi bật
          </AppText>

          {loading && holidays.length === 0 ? (
            <View style={styles.listGap}>
              <SkeletonCard height={72} lines={2} />
              <SkeletonCard height={72} lines={2} />
            </View>
          ) : holidays.length > 0 ? (
            <View style={styles.listGap}>
              {holidays.map(item => (
                <EventCard
                  key={item.id}
                  elevated={false}
                  title={item.title}
                  dateText={item.dateLabel}
                  rightSlot={
                    item.daysLeft !== null ? (
                      <Badge
                        label={`Còn ${Math.max(0, item.daysLeft)} ngày`}
                        tone="brand"
                      />
                    ) : (
                      <Icon
                        name="chevronRight"
                        size="sm"
                        color="iconSecondary"
                      />
                    )
                  }
                  onPress={() =>
                    openGigi({
                      initialPrompt: `Gợi ý quà cho dịp ${item.title}`,
                    })
                  }
                />
              ))}
            </View>
          ) : (
            <Card elevated={false} subtle padding={spacing[14]}>
              <AppText variant="bodyCompact" color="textSecondary">
                Danh sách ngày lễ nổi bật sẽ được cập nhật khi có kết nối mạng.
              </AppText>
            </Card>
          )}
        </View>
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
  topBarWrap: {
    paddingHorizontal: spacing.screenMargin,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[8],
    gap: spacing[20],
  },
  notifCard: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderPrimary,
    gap: spacing[10],
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  notifActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    paddingTop: spacing[2],
  },
  section: {
    gap: spacing[12],
  },
  listGap: {
    gap: spacing[10],
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
});
