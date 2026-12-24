import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import {
  Chip,
  IconButton,
  ProductCard,
  SeasonalOverlay,
  SystemState,
  TopAppBar,
  type MainTabKey,
} from '@/components';
import { HomeBentoRow } from '@/screens/home/HomeBentoRow';
import { HomeHeroCard } from '@/screens/home/HomeHeroCard';
import { useAuth, useTheme, useUi } from '@/context';
import { goTo } from '@/navigation/navRef';
import {
  getDiscountPct,
  getMeaningSlugList,
  getTagSlugList,
  pickFallbackImg,
} from '@/screens/catalog/catalogHelpers';
import {
  addWishlistItem,
  getDiscoveryHome,
  getMyWishlist,
  getRecipients,
  getUpcomingEvents,
  removeWishlistItem,
} from '@/services';
import {
  setRecipients,
  setWishlistItems,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { colors, sizing, spacing } from '@/theme';
import {
  BASE_HOLIDAYS,
  calcRecurringDaysLeft,
  pad2,
} from '@/screens/events/eventHelpers';
import type { DiscoveryHomeRes, EventItem, GiftProduct } from '@/types';
import { calcDaysLeft, fmtVnd, parseApiErr } from '@/utils';

export interface HomeScreenProps {
  onSwitchTab?: (tab: MainTabKey) => void;
}

function getNextHoliday() {
  let best: (typeof BASE_HOLIDAYS)[number] = BASE_HOLIDAYS[0];
  let minDays = 999;
  for (const h of BASE_HOLIDAYS) {
    const diff = calcRecurringDaysLeft(h.day, h.month);
    if (diff < minDays) {
      minDays = diff;
      best = h;
    }
  }
  const dd = pad2(best.day);
  const mm = pad2(best.month);
  return {
    name: best.shortTitle,
    day: dd,
    monthLabel: `T${best.month}`,
    dateStr: `${dd}/${mm}`,
    days: minDays,
    kw: best.kw,
  };
}

function mapRelToSlug(rel?: string | null): string {
  const txt = (rel ?? '').toLowerCase();
  if (
    txt.includes('sếp') ||
    txt.includes('sep') ||
    txt.includes('boss') ||
    txt.includes('cap-tren') ||
    txt.includes('cấp trên')
  ) {
    return 'boss';
  }
  if (
    txt.includes('mẹ') ||
    txt.includes('mother') ||
    /(^|[\s_-])me($|[\s_-])/.test(txt)
  ) {
    return 'mother';
  }
  if (
    txt.includes('bố') ||
    txt.includes('cha') ||
    txt.includes('father') ||
    /(^|[\s_-])bo($|[\s_-])/.test(txt)
  ) {
    return 'father';
  }
  if (
    txt.includes('người yêu') ||
    txt.includes('nguoi-yeu') ||
    txt.includes('vợ') ||
    txt.includes('vo-chong') ||
    txt.includes('chồng') ||
    txt.includes('lover') ||
    txt.includes('partner')
  ) {
    return 'partner';
  }
  return 'friend';
}

function fmtEvDate(ev: EventItem): string {
  const dd = String(ev.eventDay).padStart(2, '0');
  const mm = String(ev.eventMonth).padStart(2, '0');
  return ev.calendarType === 'LUNAR' ? `${dd}/${mm} Âm lịch` : `${dd}/${mm}`;
}

function getShortName(raw?: string | null): string {
  if (!raw || !raw.trim()) {
    return 'bạn';
  }
  const parts = raw.trim().split(/\s+/);
  return parts.length <= 2 ? raw.trim() : parts.slice(-2).join(' ');
}

function collectHomeProducts(data: DiscoveryHomeRes | null): GiftProduct[] {
  if (!data) {
    return [];
  }
  const raw = [
    ...(data.todaysMeaning?.featuredProducts ?? []),
    ...(data.featuredDeals ?? []),
    ...(data.trendingProducts ?? []),
    ...(data.dailyGiftIdeas ?? []),
    ...(data.under100kCollection ?? []),
    ...(data.under500kCollection ?? []),
  ];
  const seen = new Set<number>();
  return raw.filter(item => {
    if (!item || seen.has(item.id)) {
      return false;
    }
    seen.add(item.id);
    return true;
  });
}

export function HomeScreen({ onSwitchTab }: HomeScreenProps) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { theme, isSeasonal, fxOn, openPicker } = useTheme();
  const { requireAuth, openGigi, showToast } = useUi();

  const recipients = useAppSelector(s => s.recipients.list);
  const wishlistItems = useAppSelector(s => s.wishlist.items);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [homeData, setHomeData] = useState<DiscoveryHomeRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState('');
  const [chipKey, setChipKey] = useState('default');

  const getData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErr('');
      try {
        const res = await getDiscoveryHome();
        setHomeData(res);
      } catch (e) {
        setErr(parseApiErr(e).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }

      if (user) {
        const evReq =
          user.id > 0 ? getUpcomingEvents(user.id) : Promise.resolve([]);
        const [rRes, eRes, wlRes] = await Promise.allSettled([
          getRecipients(),
          evReq,
          getMyWishlist(),
        ]);
        if (rRes.status === 'fulfilled' && Array.isArray(rRes.value)) {
          dispatch(setRecipients(rRes.value));
        }
        if (eRes.status === 'fulfilled' && Array.isArray(eRes.value)) {
          setEvents(eRes.value);
        }
        if (wlRes.status === 'fulfilled' && Array.isArray(wlRes.value?.items)) {
          dispatch(setWishlistItems(wlRes.value.items));
        }
      }
    },
    [dispatch, user],
  );

  useEffect(() => {
    getData(false);
  }, [getData]);

  const hasRec = Boolean(user && recipients.length > 0);
  const firstRec = hasRec ? recipients[0] : null;
  const firstRecName = firstRec ? getShortName(firstRec.name) : 'Mẹ';
  const firstEvent = hasRec && events.length > 0 ? events[0] : null;
  const eventDays =
    firstEvent?.daysLeft ?? calcDaysLeft(firstEvent?.nextOccurrenceSolar) ?? 3;
  const holiday = getNextHoliday();
  const motherRec = recipients.find(
    r => mapRelToSlug(r.relationship) === 'mother',
  );

  const allProds = collectHomeProducts(homeData);
  const filteredProds = (() => {
    if (chipKey === 'u300') {
      const sub = allProds.filter(p => p.price <= 300000);
      return sub.length > 0 ? sub : allProds;
    }
    if (chipKey === 'u500') {
      const sub = allProds.filter(p => p.price <= 500000);
      return sub.length > 0 ? sub : allProds;
    }
    if (chipKey === 'health') {
      const sub = allProds.filter(
        p =>
          getTagSlugList(p).includes('tra-thao-moc') ||
          getMeaningSlugList(p).includes('suc-khoe'),
      );
      return sub.length > 0 ? sub : allProds;
    }
    if (chipKey === 'partner') {
      const sub = allProds.filter(p => {
        const slugs = getTagSlugList(p);
        return (
          slugs.includes('partner') ||
          slugs.includes('nguoi-yeu') ||
          slugs.includes('vo-chong')
        );
      });
      return sub.length > 0 ? sub : allProds;
    }
    return allProds;
  })();

  const spotItem = filteredProds[0] ?? null;
  const gridItems = filteredProds.slice(1, 5);
  const savedSet = new Set(wishlistItems.map(w => w.productId));

  const handleHeart = async (item: GiftProduct) => {
    if (
      !requireAuth('Đăng nhập tài khoản để lưu món quà vào Wishlist của bạn.')
    ) {
      return;
    }
    try {
      if (savedSet.has(item.id)) {
        await removeWishlistItem(item.id);
        dispatch(
          setWishlistItems(wishlistItems.filter(w => w.productId !== item.id)),
        );
        showToast('Đã bỏ lưu khỏi Wishlist');
      } else {
        const added = await addWishlistItem(item.id);
        dispatch(setWishlistItems([added, ...wishlistItems]));
        showToast('Đã lưu vào Wishlist của tôi');
      }
    } catch (e) {
      showToast(parseApiErr(e).message);
    }
  };

  const quickChips = hasRec
    ? [
        { key: 'default', label: `✦ Cho ${firstRecName}` },
        { key: 'partner', label: 'Người yêu' },
        { key: 'u500', label: 'Dưới 500K' },
        { key: 'catalog', label: 'Kho quà →' },
      ]
    : [
        { key: 'default', label: '✦ Xu hướng' },
        { key: 'u300', label: 'Dưới 300K' },
        { key: 'health', label: 'Trà & Sức khỏe' },
        { key: 'catalog', label: 'Kho quà →' },
      ];

  const greetingTitle = user
    ? `Chào ${getShortName(user.fullName || user.firstName)}`
    : 'Chào bạn';

  const topPad: ViewStyle = { paddingTop: insets.top + spacing[4] };
  const scrollBottom: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[48],
  };

  const openDetail = (item: GiftProduct, isSpot = false) => {
    goTo('ProductDetail', {
      productId: item.id,
      matchScore: hasRec && isSpot ? 9.6 : undefined,
      recipientId: firstRec?.id,
      recipientName: hasRec ? firstRecName : undefined,
    });
  };

  const spotDisc = spotItem
    ? getDiscountPct(spotItem.price, spotItem.originalPrice)
    : 0;

  return (
    <View style={[styles.screen, topPad]}>
      {isSeasonal && theme.garlandSvg ? (
        <View pointerEvents="none" style={styles.garlandWrap}>
          <SvgXml
            xml={theme.garlandSvg}
            width="100%"
            height={22}
            preserveAspectRatio="xMidYMin slice"
          />
        </View>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, scrollBottom]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getData(true)}
            tintColor={theme.accent}
          />
        }
      >
        <TopAppBar
          variant="homeGreeting"
          title={greetingTitle}
          userName={user?.fullName || 'Bạn'}
          avatarUri={user?.avatarUrl || undefined}
          hasUnreadNotif={events.length > 0}
          onAvatarPress={() => goTo('Profile')}
          onNotifPress={() =>
            onSwitchTab
              ? onSwitchTab('Events')
              : goTo('MainTabs', { tab: 'Events' })
          }
          rightSlot={
            <IconButton
              icon="palette"
              iconColor={isSeasonal ? theme.accent : 'iconPrimary'}
              accessibilityLabel="Chọn giao diện theo mùa"
              onPress={openPicker}
            />
          }
        />

        <HomeHeroCard
          theme={theme}
          isSeasonal={isSeasonal}
          motherRecipientId={motherRec?.id}
          onOpenGigi={openGigi}
          onOpenCatalog={openFilter =>
            goTo('Catalog', openFilter ? { openFilter: true } : undefined)
          }
        />

        <HomeBentoRow
          hasRec={hasRec}
          firstRec={firstRec}
          firstEvent={firstEvent}
          eventDays={eventDays}
          eventDateText={firstEvent ? fmtEvDate(firstEvent) : ''}
          recipients={recipients}
          holiday={holiday}
          onTicketPress={() => {
            if (hasRec && firstRec) {
              goTo('Catalog', {
                recipient: mapRelToSlug(firstRec.relationship),
                recipientLabel: firstRecName,
              });
              return;
            }
            requireAuth(
              'Đăng nhập để lưu hồ sơ người nhận và nhắc lịch quan trọng.',
              () => goTo('RecipientForm'),
            );
          }}
          onRecipientsPress={() =>
            onSwitchTab ? onSwitchTab('Recipients') : goTo('RecipientForm')
          }
          onHolidayPress={() => goTo('Catalog', { keyword: holiday.kw })}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {quickChips.map(c => (
            <Chip
              key={c.key}
              label={c.label}
              selected={chipKey === c.key}
              onPress={() => {
                if (c.key === 'catalog') {
                  goTo('Catalog');
                  return;
                }
                setChipKey(c.key);
              }}
            />
          ))}
        </ScrollView>

        {loading && !spotItem ? (
          <SystemState state="loading" title="Đang tải gợi ý quà..." />
        ) : err && !spotItem ? (
          <SystemState
            state="error"
            title="Chưa tải được gợi ý quà"
            message={err}
            actionLabel="Thử lại"
            onAction={() => getData(false)}
            style={styles.errState}
          />
        ) : (
          <View style={styles.feedGap}>
            {spotItem ? (
              <ProductCard
                variant="topMatchHero"
                title={spotItem.name}
                priceText={fmtVnd(spotItem.price)}
                discountText={spotDisc > 0 ? `-${spotDisc}%` : undefined}
                badgeLabel={
                  hasRec
                    ? `✦ Hợp nhất cho ${firstRecName} · 96%`
                    : `✦ ${(
                        homeData?.todaysMeaning?.title || 'Quà ý nghĩa hôm nay'
                      ).replace(/^Ý nghĩa hôm nay:\s*/i, '')}`
                }
                badgeTone="brand"
                quote={`“${
                  spotItem.customMeaningText ||
                  homeData?.todaysMeaning?.quote ||
                  'Món quà nhỏ trao đúng lúc luôn ấm áp.'
                }”`}
                imageUri={spotItem.thumbnailUrl || undefined}
                fallbackSource={pickFallbackImg(spotItem)}
                onPress={() => openDetail(spotItem, true)}
              />
            ) : null}

            <View style={styles.gridWrap}>
              {gridItems.map(item => {
                const disc = getDiscountPct(item.price, item.originalPrice);
                return (
                  <ProductCard
                    key={item.id}
                    variant="grid2Col"
                    title={item.name}
                    priceText={fmtVnd(item.price)}
                    discountText={disc > 0 ? `-${disc}%` : undefined}
                    imageUri={item.thumbnailUrl || undefined}
                    fallbackSource={pickFallbackImg(item)}
                    saved={savedSet.has(item.id)}
                    onToggleSave={() => handleHeart(item)}
                    onPress={() => openDetail(item)}
                    style={styles.colCard}
                  />
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <SeasonalOverlay kind={theme.particleKind} enabled={isSeasonal && fxOn} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  garlandWrap: {
    width: '100%',
    height: 20,
    marginBottom: -4,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    gap: spacing[12],
  },
  chipsRow: {
    gap: spacing[8],
    paddingVertical: spacing[2],
  },
  feedGap: {
    gap: spacing[10],
  },
  errState: {
    paddingVertical: spacing[12],
  },
  gridWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing[10],
  },
  colCard: {
    width: '48.5%',
  },
});
