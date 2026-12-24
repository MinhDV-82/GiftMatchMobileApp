import React, { useCallback, useEffect, useState } from 'react';
import {
  AppState,
  Linking,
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
  Icon,
  IconButton,
  SystemState,
} from '@/components';
import { STORAGE_KEYS } from '@/config';
import { useAuth, useUi } from '@/context';
import { EventCalendarCard } from '@/screens/events/EventCalendarCard';
import { EventCreateSheet } from '@/screens/events/EventCreateSheet';
import {
  buildFallbackHolidays,
  checkOsNotifGranted,
  getEventSolarParts,
  getInitialOsNotifStatus,
  normHoliday,
  pad2,
  requestOsNotifPermission,
  sortEvents,
  type HolidayItem,
} from '@/screens/events/eventHelpers';
import {
  EventListCard,
  HolidayListCard,
} from '@/screens/events/EventListCards';
import {
  NotifSettingsSheet,
  type OsNotifStatus,
} from '@/screens/events/NotifSettingsSheet';
import {
  getEvents,
  getHolidays,
  getNotifSettings,
  updateEvent,
  updateNotifSettings,
} from '@/services';
import {
  borderWidth,
  colors,
  defaultHitSlop,
  radius,
  sizing,
  spacing,
} from '@/theme';
import type { EventItem, NotifSettings } from '@/types';
import { parseApiErr } from '@/utils';

const notifOptInKey = (userId: number) =>
  `${STORAGE_KEYS.notifOptInPrefix}${userId}`;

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
  const [notifSettings, setNotifSettings] = useState<NotifSettings>({
    channelInApp: true,
    channelWebPush: true,
    channelEmail: true,
    remindEvent7Days: true,
    remindEvent3Days: true,
    remindEvent1Day: true,
    remindSpecialHolidays: true,
  });
  const [osNotifStatus, setOsNotifStatus] = useState<OsNotifStatus>(
    getInitialOsNotifStatus,
  );
  const [notifDismissed, setNotifDismissed] = useState(false);
  const [enablingNotif, setEnablingNotif] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [togglingId, setTogglingId] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const userId = user?.id ?? 0;

  const checkOsPermission = useCallback(async () => {
    const ok = await checkOsNotifGranted();
    if (ok === null) {
      return;
    }
    setOsNotifStatus(prev =>
      ok ? 'granted' : prev === 'blocked' ? 'blocked' : 'denied',
    );
  }, []);

  useEffect(() => {
    checkOsPermission();
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') {
        checkOsPermission();
      }
    });
    return () => sub.remove();
  }, [checkOsPermission]);

  const requestOsPermission = useCallback(async (): Promise<OsNotifStatus> => {
    const status = await requestOsNotifPermission();
    setOsNotifStatus(status);
    return status;
  }, []);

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
            AsyncStorage.getItem(notifOptInKey(userId)),
          ]);

          if (holRes.status === 'fulfilled' && Array.isArray(holRes.value)) {
            setHolidays(holRes.value.map((item, idx) => normHoliday(item, idx)));
          }
          if (evRes.status === 'fulfilled' && Array.isArray(evRes.value)) {
            setEvents(sortEvents(evRes.value));
          } else if (evRes.status === 'rejected') {
            setErr(parseApiErr(evRes.reason).message);
          }
          if (setRes.status === 'fulfilled' && setRes.value) {
            setNotifSettings(prev => ({ ...prev, ...setRes.value }));
          }
          const localOpt =
            optRes.status === 'fulfilled' && optRes.value === '1';
          setPushEnabled(localOpt);
        } else {
          setEvents([]);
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

  const handleOpenSettings = () => {
    requireAuth('Đăng nhập để cài đặt thông báo nhắc lịch.', () =>
      setSettingsOpen(true),
    );
  };

  const handleEnableNotif = async () => {
    if (!user) {
      requireAuth('Đăng nhập để bật thông báo nhắc các ngày quan trọng.');
      return;
    }
    setEnablingNotif(true);
    try {
      const status = await requestOsPermission();
      const next: Partial<NotifSettings> = {
        channelWebPush: true,
        channelInApp: true,
        channelEmail: true,
        remindEvent7Days: true,
        remindEvent3Days: true,
        remindEvent1Day: true,
        remindSpecialHolidays: true,
      };
      const saved = await updateNotifSettings(next, user.id);
      setNotifSettings(prev => ({ ...prev, ...next, ...saved }));
      await AsyncStorage.setItem(notifOptInKey(user.id), '1').catch(() => {});
      setPushEnabled(true);
      if (status === 'granted') {
        showToast('Đã bật nhắc sự kiện trên app & qua Email.');
      } else {
        showToast('Đã bật nhắc qua Email. Cấp quyền máy để nhận trên app.', {
          actionLabel: 'Cài đặt',
          onAction: () => {
            Linking.openSettings().catch(() => {});
          },
        });
      }
    } catch (e) {
      showToast(parseApiErr(e).message);
    } finally {
      setEnablingNotif(false);
    }
  };

  const handleUpdateNotifSettings = async (patch: Partial<NotifSettings>) => {
    if (!user || savingSettings) {
      return;
    }
    const prev = notifSettings;
    setNotifSettings({ ...prev, ...patch });
    setSavingSettings(true);
    try {
      let osResult = osNotifStatus;
      if (patch.channelInApp === true && osNotifStatus !== 'granted') {
        osResult = await requestOsPermission();
      }
      const saved = await updateNotifSettings(patch, user.id);
      setNotifSettings(cur => ({ ...cur, ...saved }));
      if (patch.channelInApp === true && osResult !== 'granted') {
        showToast('Hãy bật quyền Thông báo trong Cài đặt thiết bị.', {
          actionLabel: 'Mở Cài đặt',
          onAction: () => {
            Linking.openSettings().catch(() => {});
          },
        });
      } else {
        showToast('Đã lưu cài đặt thông báo.');
      }
    } catch (e) {
      setNotifSettings(prev);
      showToast(parseApiErr(e).message);
    } finally {
      setSavingSettings(false);
    }
  };

  const handleRequestOsInSheet = async () => {
    setSavingSettings(true);
    try {
      const status = await requestOsPermission();
      if (status === 'granted') {
        showToast('Đã cấp quyền thông báo trên thiết bị.');
      } else if (status === 'blocked') {
        showToast('Quyền thông báo đang bị chặn trong Cài đặt máy.', {
          actionLabel: 'Mở Cài đặt',
          onAction: () => {
            Linking.openSettings().catch(() => {});
          },
        });
      }
    } finally {
      setSavingSettings(false);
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
      const updated = await updateEvent(item.id, { isActive: next }, user.id);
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

  const openEventGigi = (item: EventItem) => {
    const prompt = item.recipientNameSnapshot
      ? `Gợi ý quà ${item.title} cho ${item.recipientNameSnapshot}`
      : `Gợi ý quà cho dịp ${item.title}`;
    openGigi({
      recipientId: item.recipientId ?? undefined,
      initialPrompt: prompt,
    });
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
  const showBanner =
    !notifDismissed && (!pushEnabled || osNotifStatus !== 'granted');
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

        <View style={styles.headerActions}>
          <IconButton
            icon={osNotifStatus === 'granted' ? 'bellFilled' : 'bell'}
            iconColor={
              osNotifStatus === 'granted' ? 'iconBrand' : 'iconPrimary'
            }
            accessibilityLabel="Cài đặt thông báo nhắc lịch"
            onPress={handleOpenSettings}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Thêm sự kiện nhắc nhở"
            hitSlop={defaultHitSlop}
            onPress={handleOpenAdd}
            style={styles.addBtn}
          >
            <AppText variant="caption" color="textBrand">
              + Thêm
            </AppText>
          </Pressable>
        </View>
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
          <Card padding={spacing[10]} style={styles.notifStrip}>
            <View style={styles.notifLeft}>
              <View style={styles.bellTile}>
                <Icon name="bell" size="sm" color="iconBrand" />
              </View>
              <View style={styles.flex1}>
                <AppText variant="bodyCompactMedium" color="textPrimary">
                  Bật nhắc qua App & Email
                </AppText>
                <AppText variant="micro" color="textSecondary">
                  Nhắc trước 7 · 3 · 1 ngày · Chỉ xin quyền Thông báo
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
                hitSlop={defaultHitSlop}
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
                <HolidayListCard
                  key={item.id}
                  item={item}
                  fallbackMonth={monthNum}
                  onPress={() =>
                    openGigi({
                      initialPrompt: `Gợi ý quà cho dịp ${item.title}`,
                    })
                  }
                />
              ))}

              {monthEvents.map(item => (
                <EventListCard
                  key={item.id}
                  item={item}
                  disabled={togglingId !== null}
                  onToggle={next => handleToggleEvent(item, next)}
                  onSuggest={() => openEventGigi(item)}
                />
              ))}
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
              {otherEvents.map(item => (
                <EventListCard
                  key={item.id}
                  item={item}
                  disabled={togglingId !== null}
                  onToggle={next => handleToggleEvent(item, next)}
                  onSuggest={() => openEventGigi(item)}
                />
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>

      {user ? (
        <>
          <EventCreateSheet
            visible={sheetOpen}
            userId={user.id}
            userEmail={user.email ?? undefined}
            onClose={() => setSheetOpen(false)}
            onCreated={handleCreated}
          />
          <NotifSettingsSheet
            visible={settingsOpen}
            email={user.email}
            osStatus={osNotifStatus}
            settings={notifSettings}
            saving={savingSettings}
            onRequestOsPermission={handleRequestOsInSheet}
            onUpdate={handleUpdateNotifSettings}
            onClose={() => setSettingsOpen(false)}
          />
        </>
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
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
});
