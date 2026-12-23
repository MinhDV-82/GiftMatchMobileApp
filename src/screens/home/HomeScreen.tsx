import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Defs,
  LinearGradient,
  Rect,
  Stop,
  Svg,
  SvgXml,
} from 'react-native-svg';
import {
  AppText,
  Badge,
  Card,
  Chip,
  GigiMascot,
  Icon,
  ProductCard,
  SearchBar,
  SeasonalOverlay,
  SystemState,
  TopAppBar,
  type MainTabKey,
} from '@/components';
import { HomeBentoRow } from '@/screens/home/HomeBentoRow';
import { useAuth, useTheme, useUi } from '@/context';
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
  removeWishlistItem,
} from '@/services';
import {
  setRecipients,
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
  return {
    name: best.name,
    day: dd,
    monthLabel: `T${best.m}`,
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
  const eventDays = firstEvent?.daysLeft ?? calcDaysLeft(firstEvent?.nextOccurrenceSolar) ?? 3;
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
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[48],
  };
  const quickThemeBtnStyle: ViewStyle = {
    backgroundColor: theme.accentSoft,
    borderColor: theme.accentBorder,
  };
  const heroSurfaceStyle: ViewStyle | undefined = isSeasonal
    ? { backgroundColor: theme.heroBg, borderColor: theme.heroBorder }
    : undefined;
  const scrimGradId = `hero-scrim-${theme.id}`;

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
          subtitle={greetingSub}
          userName={user?.fullName || 'Khách'}
          avatarUri={user?.avatarUrl || undefined}
          hasUnreadNotif={events.length > 0}
          onAvatarPress={() => goTo('Profile')}
          onNotifPress={() =>
            onSwitchTab ? onSwitchTab('Events') : goTo('MainTabs', { tab: 'Events' })
          }
          rightSlot={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chọn giao diện theo mùa"
              onPress={openPicker}
              style={[styles.themeQuickBtn, quickThemeBtnStyle]}
            >
              <SvgXml xml={theme.quickIconSvg} width={18} height={18} />
            </Pressable>
          }
        />

        {isSeasonal && theme.banner ? (
          <Card
            elevated={false}
            padding={0}
            style={[styles.seasonalHeroCard, heroSurfaceStyle]}
          >
            <Image
              source={theme.banner}
              resizeMode="cover"
              style={styles.seasonalHeroBg}
            />
            <View pointerEvents="none" style={styles.seasonalScrim}>
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient id={scrimGradId} x1="0" y1="0" x2="1" y2="0">
                    <Stop
                      offset="0"
                      stopColor={theme.scrimColor}
                      stopOpacity="0.72"
                    />
                    <Stop
                      offset="0.52"
                      stopColor={theme.scrimColor}
                      stopOpacity="0.36"
                    />
                    <Stop
                      offset="1"
                      stopColor={theme.scrimColor}
                      stopOpacity="0"
                    />
                  </LinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill={`url(#${scrimGradId})`}
                />
              </Svg>
            </View>
            <View style={[styles.heroBody, styles.seasonalHeroPad]}>
              <View style={styles.seasonalBadge}>
                <AppText variant="micro" color="textOnPrimary" numberOfLines={1}>
                  {theme.badgeText}
                </AppText>
              </View>
              <AppText
                variant="titleCard"
                color="textOnPrimary"
                numberOfLines={1}
              >
                {theme.headline}
              </AppText>
              <View style={styles.promptRow}>
                {theme.chips.map(ch => (
                  <Pressable
                    key={ch.label}
                    accessibilityRole="button"
                    onPress={() => openGigi({ initialPrompt: ch.prompt })}
                    style={styles.seasonalChip}
                  >
                    <AppText variant="micro" color={theme.accent}>
                      {ch.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
              <SearchBar
                value=""
                onChangeText={() => {}}
                placeholder={theme.searchPlaceholder}
                onPressBox={() => goTo('Catalog')}
                onFilterPress={() => goTo('Catalog', { openFilter: true })}
                style={styles.seasonalSearchBar}
              />
            </View>
          </Card>
        ) : (
          <Card elevated={false} padding={0} style={styles.heroCard}>
            <View pointerEvents="none" style={styles.seasonalScrim}>
              <Svg width="100%" height="100%" preserveAspectRatio="none">
                <Defs>
                  <LinearGradient
                    id="defaultHeroGrad"
                    x1="0"
                    y1="0"
                    x2="0.85"
                    y2="1"
                  >
                    <Stop offset="0" stopColor="#FFEAE4" />
                    <Stop offset="0.5" stopColor="#FFF7F5" />
                    <Stop offset="1" stopColor="#FFFFFF" />
                  </LinearGradient>
                </Defs>
                <Rect
                  x="0"
                  y="0"
                  width="100%"
                  height="100%"
                  fill="url(#defaultHeroGrad)"
                />
              </Svg>
            </View>
            <View pointerEvents="none" style={styles.heroMascot}>
              <GigiMascot variant="default" size={110} />
            </View>
            <View style={[styles.heroBody, styles.defaultHeroPad]}>
              <Badge label="✦ Trợ lý quà tặng GiGi" tone="brand" />
              <AppText
                variant="titleCard"
                color="textPrimary"
                numberOfLines={1}
                style={styles.heroTitle}
              >
                Hôm nay chọn quà tặng ai?
              </AppText>
              <View style={styles.promptRow}>
                <Chip
                  variant="criteria"
                  label="Sinh nhật"
                  leftIcon={<Icon name="gift" size={12} color="iconBrand" />}
                  style={styles.promptChip}
                  onPress={() => openGigi({ initialPrompt: 'Gợi ý quà sinh nhật tinh tế' })}
                />
                <Chip
                  variant="criteria"
                  label="Tặng Mẹ"
                  leftIcon={<Icon name="heart" size={12} color="iconBrand" />}
                  style={styles.promptChip}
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
                  leftIcon={<Icon name="sparkles" size={12} color="iconBrand" />}
                  style={styles.promptChip}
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
        )}

        <HomeBentoRow
          hasRec={hasRec}
          firstRec={firstRec}
          firstEvent={firstEvent}
          eventDays={eventDays}
          eventDateText={firstEvent ? fmtEvDate(firstEvent) : ''}
          recipients={recipients}
          maxQuota={user?.maxRecipientsQuota ?? 3}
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
              'Đăng nhập để lưu hồ sơ người thân và nhắc lịch quan trọng.',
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
  themeQuickBtn: {
    width: sizing.controlSm,
    height: sizing.controlSm,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    gap: spacing[12],
  },
  heroCard: {
    backgroundColor: colors.surface,
    borderColor: '#F2CFC7',
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
  },
  defaultHeroPad: {
    padding: spacing[12],
  },
  seasonalHeroCard: {
    borderRadius: radius.card,
    overflow: 'hidden',
    position: 'relative',
  },
  seasonalHeroBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  seasonalHeroPad: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
  },
  seasonalScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  seasonalBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: borderWidth.hairline,
    borderColor: 'rgba(255, 255, 255, 0.38)',
  },
  seasonalChip: {
    height: 24,
    paddingHorizontal: spacing[10],
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seasonalSearchBar: {
    height: 40,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  heroMascot: {
    position: 'absolute',
    right: 4,
    top: -2,
    width: 110,
    height: 110,
  },
  heroBody: {
    gap: spacing[8],
  },
  heroTitle: {
    maxWidth: '72%',
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  promptChip: {
    height: 30,
    paddingHorizontal: spacing[8],
    gap: spacing[4],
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
