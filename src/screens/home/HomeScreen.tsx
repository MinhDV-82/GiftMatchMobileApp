import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { appImages } from '@/assets/images';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  CoinStreakCard,
  Icon,
  ProductCard,
  SearchBar,
  SkeletonCard,
  SystemState,
  TopAppBar,
  type MainTabKey,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { goTo } from '@/navigation/navRef';
import {
  getDiscountPct,
  getMeaningSlugList,
  getTagSlugList,
  pickFallbackImg,
} from '@/screens/catalog/CatalogSheets';
import {
  addWishlistItem,
  getDiscoveryHome,
  getMyWishlist,
  getRecipients,
  getUpcomingEvents,
  getWallet,
  removeWishlistItem,
} from '@/services';
import {
  setEvents,
  setRecipients,
  setWalletInfo,
  setWishlistItems,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, radius, sizing, spacing } from '@/theme';
import type { DiscoveryHomeRes, EventItem, GiftProduct } from '@/types';
import { calcDaysLeft, fmtVnd, parseApiErr } from '@/utils';

export interface HomeScreenProps {
  onSwitchTab?: (tab: MainTabKey) => void;
}

function getNextHoliday() {
  const now = new Date();
  const y = now.getFullYear();
  const today = new Date(y, now.getMonth(), now.getDate());
  const list = [
    { name: 'Tết Dương lịch', m: 1, d: 1, kw: 'lễ' },
    { name: 'Valentine', m: 2, d: 14, kw: 'nến' },
    { name: 'Quốc tế Phụ nữ', m: 3, d: 8, kw: 'lụa' },
    { name: 'Phụ nữ VN', m: 10, d: 20, kw: 'mẹ' },
    { name: 'Nhà giáo VN', m: 11, d: 20, kw: 'bút' },
    { name: 'Giáng sinh', m: 12, d: 24, kw: 'nến' },
  ];
  let best = list[0];
  let minDays = 999;
  for (const h of list) {
    let dt = new Date(y, h.m - 1, h.d);
    if (dt.getTime() < today.getTime()) {
      dt = new Date(y + 1, h.m - 1, h.d);
    }
    const diff = Math.round((dt.getTime() - today.getTime()) / 86400000);
    if (diff < minDays) {
      minDays = diff;
      best = h;
    }
  }
  const dd = String(best.d).padStart(2, '0');
  const mm = String(best.m).padStart(2, '0');
  return { name: best.name, dateStr: `${dd}/${mm}`, days: minDays, kw: best.kw };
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
  const dd = String(ev.day).padStart(2, '0');
  const mm = String(ev.month).padStart(2, '0');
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
    ...(data.heroProduct ? [data.heroProduct] : []),
    ...(data.products ?? []),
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
  const { requireAuth, openGigi, showToast } = useUi();

  const walletInfo = useAppSelector(s => s.wallet.info);
  const recipients = useAppSelector(s => s.recipients.list);
  const events = useAppSelector(s => s.events.list);
  const unreadCount = useAppSelector(s => s.events.unreadCount);
  const wishlistItems = useAppSelector(s => s.wishlist.items);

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
        console.log('home ok', res?.featuredDeals?.length);
        setHomeData(res);
      } catch (e) {
        setErr(parseApiErr(e).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }

      if (user) {
        const evReq =
          user.id > 0
            ? getUpcomingEvents({ userId: user.id })
            : Promise.resolve([]);
        const [wRes, rRes, eRes, wlRes] = await Promise.allSettled([
          getWallet(),
          getRecipients(),
          evReq,
          getMyWishlist(),
        ]);
        if (wRes.status === 'fulfilled' && wRes.value) {
          dispatch(setWalletInfo(wRes.value));
        }
        if (rRes.status === 'fulfilled' && Array.isArray(rRes.value)) {
          dispatch(setRecipients(rRes.value));
        }
        if (eRes.status === 'fulfilled' && Array.isArray(eRes.value)) {
          dispatch(setEvents(eRes.value));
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
  const eventDays = firstEvent?.daysRemaining ?? calcDaysLeft(firstEvent?.nextSolarDate) ?? 3;
  const holiday = getNextHoliday();
  const motherRec = recipients.find(r => mapRelToSlug(r.relationship) === 'mother');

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
    if (!requireAuth('Đăng nhập tài khoản để lưu món quà vào Wishlist của bạn.')) {
      return;
    }
    try {
      if (savedSet.has(item.id)) {
        await removeWishlistItem(item.id);
        dispatch(setWishlistItems(wishlistItems.filter(w => w.productId !== item.id)));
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
  const greetingSub = hasRec
    ? firstEvent
      ? `Sắp tới ${firstEvent.title} · ${fmtEvDate(firstEvent)}`
      : `Đã lưu ${recipients.length} người thân · Chọn quà cùng GiGi`
    : 'Chọn quà tinh tế cùng GiGi';

  const topPad: ViewStyle = { paddingTop: insets.top + spacing[4] };
  const scrollBottom: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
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
    ? getDiscountPct(spotItem.price, spotItem.originalPrice, spotItem.discountPercent)
    : 0;

  return (
    <View style={[styles.screen, topPad]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, scrollBottom]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getData(true)}
            tintColor={colors.primary}
          />
        }
      >
        <TopAppBar
          variant="homeGreeting"
          title={greetingTitle}
          subtitle={greetingSub}
          userName={user?.fullName || 'Khách'}
          avatarUri={user?.avatarUrl || undefined}
          avatarPreset={!user ? 'guest' : undefined}
          coinBalance={user ? walletInfo?.availableCoin ?? 0 : 0}
          hasUnreadNotif={unreadCount > 0}
          onAvatarPress={() => goTo('Profile')}
          onCoinPress={() =>
            requireAuth('Đăng nhập để điểm danh và tích lũy Gift Coin.', () =>
              goTo('Wallet'),
            )
          }
          onNotifPress={() =>
            onSwitchTab ? onSwitchTab('Events') : goTo('MainTabs', { tab: 'Events' })
          }
        />

        <Card elevated={false} padding={spacing[12]} style={styles.heroCard}>
          <Image
            source={appImages.gigiHeroFlipped}
            resizeMode="contain"
            pointerEvents="none"
            style={styles.heroMascot}
          />
          <View style={styles.heroBody}>
            <Badge label="✦ Trợ lý quà tặng GiGi" tone="brand" />
            <AppText variant="h2Section" color="textPrimary" style={styles.heroTitle}>
              Hôm nay chọn quà tặng ai?
            </AppText>
            <View style={styles.promptRow}>
              <Chip
                variant="criteria"
                label="Sinh nhật"
                leftIcon={<Icon name="gift" size={13} color="iconBrand" />}
                onPress={() => openGigi({ initialPrompt: 'Gợi ý quà sinh nhật tinh tế' })}
              />
              <Chip
                variant="criteria"
                label="Tặng Mẹ"
                leftIcon={<Icon name="heart" size={13} color="iconBrand" />}
                onPress={() =>
                  openGigi({
                    recipientId: motherRec?.id,
                    initialPrompt: 'Gợi ý quà tặng Mẹ ý nghĩa',
                  })
                }
              />
              <Chip
                variant="criteria"
                label="Biếu Sếp"
                leftIcon={<Icon name="sparkles" size={13} color="iconBrand" />}
                onPress={() => openGigi({ initialPrompt: 'Gợi ý quà biếu Sếp lịch sự' })}
              />
            </View>
            <SearchBar
              value=""
              onChangeText={() => {}}
              placeholder="Tìm quà trong Kho quà..."
              onPressBox={() => goTo('Catalog')}
              onFilterPress={() => goTo('Catalog', { openFilter: true })}
            />
          </View>
        </Card>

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
              <AppText variant="bodySemibold" color="textPrimary" numberOfLines={2}>
                {hasRec && firstRec
                  ? firstEvent?.title || `Sinh nhật ${firstRec.name}`
                  : 'Nhắc ngày quan trọng'}
              </AppText>
              <AppText variant="caption" color="textSecondary" numberOfLines={2}>
                {hasRec && firstRec
                  ? firstEvent
                    ? fmtEvDate(firstEvent)
                    : firstRec.birthDate || 'Nhắc sớm để chọn quà'
                  : 'Lưu sinh nhật, kỷ niệm để được nhắc sớm'}
              </AppText>
            </View>

            <Button
              label={hasRec ? 'Chọn quà →' : '+ Thêm người thân'}
              variant="outline"
              size="sm"
              onPress={() => {
                if (hasRec && firstRec) {
                  goTo('Catalog', {
                    recipient: mapRelToSlug(firstRec.relationship),
                    recipientLabel: firstRecName,
                  });
                  return;
                }
                requireAuth(
                  'Đăng nhập để lưu hồ sơ người thân và nhắc lịch quan trọng.',
                  () => goTo('RecipientForm'),
                );
              }}
            />
          </Card>

          <View style={styles.bentoRight}>
            {hasRec ? (
              <Card
                elevated={false}
                padding={spacing[12]}
                onPress={() =>
                  onSwitchTab ? onSwitchTab('Recipients') : goTo('RecipientForm')
                }
                style={styles.bentoTopCard}
              >
                <AppText variant="micro" color="textMuted">
                  NGƯỜI THÂN
                </AppText>
                <View style={styles.avatarRow}>
                  {recipients.slice(0, 3).map(rec => (
                    <Avatar key={rec.id} name={rec.name} size={26} />
                  ))}
                </View>
                <AppText variant="caption" color="textBrand" tabularNums>
                  {recipients.length}/{user?.maxRecipientsQuota ?? 3} · Thêm
                </AppText>
              </Card>
            ) : (
              <Card
                elevated={false}
                padding={spacing[12]}
                onPress={() => goTo('Catalog', { keyword: holiday.kw })}
                style={styles.bentoTopCard}
              >
                <AppText variant="micro" color="textMuted">
                  DỊP LỄ SẮP TỚI
                </AppText>
                <View style={styles.holidayRow}>
                  <Icon name="gift" size="xs" color="iconBrand" />
                  <AppText
                    variant="bodyCompactMedium"
                    color="textPrimary"
                    numberOfLines={1}
                    style={styles.flex1}
                  >
                    {holiday.name}
                  </AppText>
                </View>
                <AppText variant="micro" color="textSecondary" tabularNums>
                  {holiday.dateStr} · Còn {holiday.days} ngày
                </AppText>
              </Card>
            )}

            <CoinStreakCard
              coins={15}
              streakDays={walletInfo?.currentStreak ?? 1}
              checkedIn={Boolean(walletInfo?.checkedInToday)}
              subtitle={
                walletInfo?.checkedInToday ? 'Đã nhận hôm nay' : 'Nhận +15 Xu'
              }
              onPress={() =>
                requireAuth('Đăng nhập để điểm danh nhận Xu mỗi ngày.', () =>
                  goTo('DailyCheckin'),
                )
              }
            />
          </View>
        </View>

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
          <View style={styles.feedGap}>
            <SkeletonCard height={106} lines={3} />
            <SkeletonCard height={92} lines={2} />
          </View>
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
                    : `✦ ${(homeData?.todaysMeaning?.title || 'Quà ý nghĩa hôm nay').replace(/^Ý nghĩa hôm nay:\s*/i, '')}`
                }
                badgeTone="brand"
                quote={`“${spotItem.customMeaningText || homeData?.todaysMeaning?.quote || 'Món quà nhỏ trao đúng lúc luôn ấm áp.'}”`}
                imageUri={spotItem.thumbnailUrl || undefined}
                fallbackSource={pickFallbackImg(spotItem)}
                onPress={() => openDetail(spotItem, true)}
              />
            ) : null}

            <View style={styles.gridWrap}>
              {gridItems.map(item => {
                const disc = getDiscountPct(
                  item.price,
                  item.originalPrice,
                  item.discountPercent,
                );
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
    </View>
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
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    gap: spacing[12],
  },
  heroCard: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
    borderRadius: radius.hero,
    overflow: 'hidden',
    position: 'relative',
  },
  heroMascot: {
    position: 'absolute',
    right: -10,
    top: 4,
    width: 120,
    height: 126,
  },
  heroBody: {
    gap: spacing[8],
  },
  heroTitle: {
    maxWidth: '58%',
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  bentoRow: {
    flexDirection: 'row',
    gap: spacing[10],
  },
  ticketCard: {
    flex: 1.28,
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
    justifyContent: 'space-between',
    gap: spacing[8],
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
  bentoRight: {
    flex: 1,
    gap: spacing[8],
  },
  bentoTopCard: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing[4],
  },
  avatarRow: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  holidayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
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
