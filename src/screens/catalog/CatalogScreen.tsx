import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Button,
  Card,
  Chip,
  GigiMascot,
  IconButton,
  ProductCard,
  SearchBar,
  SystemState,
  TextLink,
  TopAppBar,
} from '@/components';
import { useUi } from '@/context';
import {
  BUDGET_OPTS,
  EMPTY_FILTER,
  FilterSheet,
  OCCASION_OPTS,
  RECIPIENT_OPTS,
  SORT_LIST,
  SortSheet,
  filterLocalList,
  getBudgetLabel,
  getDiscountPct,
  getMeaningLabel,
  getMerchantName,
  getTagLabel,
  pickFallbackImg,
  type FilterVal,
} from '@/screens/catalog/CatalogSheets';
import {
  addWishlistItem,
  getProducts,
  removeWishlistItem,
  type ProductQuery,
  type ProductSort,
} from '@/services';
import { setWishlistItems, useAppDispatch, useAppSelector } from '@/store';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { GiftProduct, RootStackParamList } from '@/types';
import { fmtVnd, parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'Catalog'>;

const PAGE_SIZE = 8;

const THEME_CHIPS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'u300', label: 'Dưới 300K' },
  { key: 'bday', label: 'Sinh nhật' },
  { key: 'health', label: 'Sức khỏe' },
  { key: 'mom', label: 'Tặng Mẹ' },
] as const;

function buildInitFilter(params?: RootStackParamList['Catalog']): FilterVal {
  if (!params) {
    return EMPTY_FILTER;
  }
  const bFound = BUDGET_OPTS.find(
    b => b.minPrice === params.minPrice && b.maxPrice === params.maxPrice,
  );
  const rFound = RECIPIENT_OPTS.find(r => r.slug === params.recipient);
  const oFound = OCCASION_OPTS.find(o => o.key === params.occasion);
  return {
    budgetKey: bFound?.key ?? '',
    minPrice: params.minPrice,
    maxPrice: params.maxPrice,
    recipient: params.recipient ?? '',
    recipientLabel: params.recipientLabel ?? rFound?.label ?? params.recipient ?? '',
    occasion: params.occasion ?? '',
    occasionLabel: oFound?.label ?? params.occasion ?? '',
    meaning: params.meaning ?? '',
    merchantSource: params.merchantSource ?? '',
    tag: params.tag ?? '',
  };
}

function countActiveFilters(f: FilterVal): number {
  return [
    Boolean(f.budgetKey || f.minPrice != null || f.maxPrice != null),
    Boolean(f.recipient),
    Boolean(f.occasion),
    Boolean(f.meaning),
    Boolean(f.merchantSource),
    Boolean(f.tag),
  ].filter(Boolean).length;
}

export function CatalogScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { requireAuth, openGigi, showToast } = useUi();
  const wishlistItems = useAppSelector(s => s.wishlist.items);

  const [kw, setKw] = useState(route.params?.keyword ?? '');
  const [sort, setSort] = useState<ProductSort>('popular');
  const [filter, setFilter] = useState<FilterVal>(() => buildInitFilter(route.params));
  const [list, setList] = useState<GiftProduct[]>([]);
  const [allItems, setAllItems] = useState<GiftProduct[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState('');
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(Boolean(route.params?.openFilter));

  useEffect(() => {
    let active = true;
    getProducts({ limit: 100 })
      .then(raw => {
        if (active && Array.isArray(raw)) {
          setAllItems(raw);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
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
        const query: ProductQuery = { sort, limit: 100 };
        const qParts: string[] = [];
        if (kw.trim()) {
          qParts.push(kw.trim());
        }
        if (filter.minPrice != null) {
          query.minPrice = filter.minPrice;
        }
        if (filter.maxPrice != null) {
          query.maxPrice = filter.maxPrice;
        }
        if (filter.recipient === 'custom') {
          if (filter.recipientLabel.trim()) {
            qParts.push(filter.recipientLabel.trim());
          }
        } else if (filter.recipient) {
          query.recipient = filter.recipient;
        }
        if (filter.tag) {
          query.tag = filter.tag;
        }
        if (filter.merchantSource) {
          query.merchantSource = filter.merchantSource;
        }
        if (filter.occasion === 'custom') {
          if (filter.occasionLabel.trim()) {
            qParts.push(filter.occasionLabel.trim());
          }
        } else if (filter.occasion === 'cam-on') {
          query.meaning = filter.meaning ? `${filter.meaning},biet-on` : 'biet-on';
        } else if (filter.occasion === 'le-tet') {
          query.occasion = 'tet';
        } else if (filter.occasion) {
          query.occasion = filter.occasion;
        }
        if (filter.meaning && !query.meaning) {
          query.meaning = filter.meaning;
        }
        if (qParts.length > 0) {
          query.q = qParts.join(' ');
        }

        const arr = await getProducts(query);
        setList(Array.isArray(arr) ? arr : []);
        setPage(1);
      } catch (e) {
        setErr(parseApiErr(e).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, kw, sort],
  );

  useEffect(() => {
    getData(false);
  }, [getData]);

  const activeCount = countActiveFilters(filter);
  const isFiltering = Boolean(kw.trim().length > 0 || activeCount > 0);
  const hasBudget = Boolean(
    filter.budgetKey || filter.minPrice != null || filter.maxPrice != null,
  );
  const relaxedCount = hasBudget
    ? filterLocalList(
        allItems,
        { ...filter, budgetKey: '', minPrice: undefined, maxPrice: undefined },
        kw,
      ).length
    : allItems.length;

  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const visibleList = list.slice(0, page * PAGE_SIZE);
  const sortLabel = SORT_LIST.find(s => s.val === sort)?.shortLabel ?? 'Phổ biến nhất';
  const savedSet = new Set(wishlistItems.map(w => w.productId));
  const budgetLabel = getBudgetLabel(filter);
  const occLabel =
    filter.occasionLabel ||
    OCCASION_OPTS.find(o => o.key === filter.occasion)?.label ||
    filter.occasion;

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { tab: 'Home' });
    }
  };

  const clearAll = () => {
    setKw('');
    setFilter(EMPTY_FILTER);
  };

  const relaxBudget = () => {
    setFilter(prev => ({
      ...prev,
      budgetKey: '',
      minPrice: undefined,
      maxPrice: undefined,
    }));
  };

  const handleThemeChip = (key: (typeof THEME_CHIPS)[number]['key']) => {
    if (key === 'all') {
      setFilter(EMPTY_FILTER);
    } else if (key === 'u300') {
      setFilter({ ...EMPTY_FILTER, budgetKey: 'u300', maxPrice: 300000 });
    } else if (key === 'bday') {
      setFilter({ ...EMPTY_FILTER, occasion: 'sinh-nhat' });
    } else if (key === 'health') {
      setFilter({ ...EMPTY_FILTER, meaning: 'suc-khoe' });
    } else {
      setFilter({ ...EMPTY_FILTER, recipient: 'mother', recipientLabel: 'Mẹ' });
    }
  };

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

  const topPad: ViewStyle = { paddingTop: insets.top + spacing[4] };
  const bottomPad: ViewStyle = { paddingBottom: insets.bottom + spacing[24] };

  return (
    <View style={[styles.screen, topPad]}>
      <View style={styles.headerWrap}>
        {!isFiltering ? (
          <>
            <TopAppBar
              title="Kho quà"
              compact
              centerTitle
              onBack={handleBack}
              rightSlot={
                <Chip
                  variant="criteria"
                  selected
                  label="✦ Hỏi GiGi"
                  onPress={() => openGigi()}
                />
              }
            />
            <SearchBar
              value={kw}
              onChangeText={setKw}
              placeholder="Tìm tên quà, dịp tặng..."
              onFilterPress={() => setShowFilter(true)}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipsRow}
            >
              {THEME_CHIPS.map(c => (
                <Chip
                  key={c.key}
                  variant={c.key === 'all' ? 'recipient' : 'criteria'}
                  selected={c.key === 'all'}
                  label={c.label}
                  onPress={() => handleThemeChip(c.key)}
                />
              ))}
            </ScrollView>
          </>
        ) : (
          <>
            <View style={styles.compactSearchRow}>
              <IconButton
                icon="back"
                size={40}
                accessibilityLabel="Quay lại"
                onPress={handleBack}
              />
              <SearchBar
                value={kw}
                onChangeText={setKw}
                placeholder="Tìm tên quà, dịp tặng..."
                filterLabel={activeCount > 0 ? `Lọc (${activeCount})` : 'Lọc'}
                filterActive={activeCount > 0}
                onFilterPress={() => setShowFilter(true)}
                style={styles.flex1}
              />
            </View>

            {activeCount > 0 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}
              >
                {filter.recipient ? (
                  <Chip
                    variant="recipient"
                    selected
                    label={`Cho: ${filter.recipientLabel || filter.recipient} ×`}
                    onPress={() =>
                      setFilter(prev => ({ ...prev, recipient: '', recipientLabel: '' }))
                    }
                  />
                ) : null}
                {budgetLabel ? (
                  <Chip
                    variant="criteria"
                    selected
                    label={`${budgetLabel} ×`}
                    onPress={relaxBudget}
                  />
                ) : null}
                {filter.occasion ? (
                  <Chip
                    variant="criteria"
                    selected
                    label={`${occLabel} ×`}
                    onPress={() =>
                      setFilter(prev => ({ ...prev, occasion: '', occasionLabel: '' }))
                    }
                  />
                ) : null}
                {filter.meaning ? (
                  <Chip
                    variant="criteria"
                    selected
                    label={`${getMeaningLabel(filter.meaning)} ×`}
                    onPress={() => setFilter(prev => ({ ...prev, meaning: '' }))}
                  />
                ) : null}
                {filter.merchantSource ? (
                  <Chip
                    variant="criteria"
                    selected
                    label={`${getMerchantName(filter.merchantSource)} ×`}
                    onPress={() => setFilter(prev => ({ ...prev, merchantSource: '' }))}
                  />
                ) : null}
                {filter.tag ? (
                  <Chip
                    variant="criteria"
                    selected
                    label={`${getTagLabel(filter.tag)} ×`}
                    onPress={() => setFilter(prev => ({ ...prev, tag: '' }))}
                  />
                ) : null}
                <TextLink
                  label="Xóa lọc"
                  textVariant="caption"
                  style={styles.clearLink}
                  onPress={clearAll}
                />
              </ScrollView>
            ) : null}
          </>
        )}

        <View style={styles.metaBar}>
          <AppText variant="bodyCompactMedium" color="textSecondary" tabularNums>
            {isFiltering ? `${list.length} món phù hợp` : `${list.length} món quà`}
          </AppText>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Chọn kiểu sắp xếp"
            onPress={() => setShowSort(true)}
            style={styles.sortPill}
          >
            <AppText variant="caption" color="textPrimary">
              {sortLabel} ▾
            </AppText>
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollBody, bottomPad]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getData(true)}
            tintColor={colors.primary}
          />
        }
      >
        {loading ? (
          <SystemState state="loading" title="Đang tải Kho quà..." />
        ) : err ? (
          <SystemState
            state="error"
            title="Không tải được Kho quà"
            message={err}
            actionLabel="Thử lại"
            onAction={() => getData(false)}
          />
        ) : list.length === 0 ? (
          <View style={styles.emptyBox}>
            <GigiMascot variant="empty" size={88} />
            <AppText variant="titleCard" color="textPrimary" align="center">
              {filter.maxPrice
                ? `Chưa có món nào dưới ${Math.round(filter.maxPrice / 1000)}k`
                : 'Chưa có quà phù hợp bộ lọc này'}
            </AppText>
            <AppText variant="bodyCompact" color="textSecondary" align="center">
              {hasBudget && relaxedCount > 0
                ? `Có ${relaxedCount} món quà phù hợp ở mức ngân sách cao hơn. Bạn muốn xem thử không?`
                : 'Thử nới nhẹ tiêu chí tìm kiếm hoặc nhờ GiGi AI tìm gợi ý sát ý hơn.'}
            </AppText>
            <View style={styles.emptyBtns}>
              {hasBudget ? (
                <Button
                  label="Xem quà nới ngân sách"
                  variant="primary"
                  size="md"
                  fullWidth
                  onPress={relaxBudget}
                />
              ) : null}
              <Button
                label="✦ Nhờ GiGi gợi ý khác"
                variant="secondary"
                size="md"
                fullWidth
                onPress={() =>
                  openGigi({
                    initialPrompt: kw.trim()
                      ? `Tìm quà tương tự ${kw.trim()}`
                      : 'Gợi ý món quà tinh tế khác giúp tôi',
                  })
                }
              />
              <Button label="Xóa bộ lọc" variant="ghost" size="sm" fullWidth onPress={clearAll} />
            </View>
          </View>
        ) : (
          <>
            <View style={styles.gridWrap}>
              {visibleList.map((item, idx) => {
                const disc = getDiscountPct(item.price, item.originalPrice);
                const matchPct = Math.max(85, 96 - (idx % 6));
                const showOrig =
                  typeof item.originalPrice === 'number' && item.originalPrice > item.price;
                return (
                  <ProductCard
                    key={item.id}
                    variant="grid2Col"
                    title={item.name}
                    priceText={fmtVnd(item.price)}
                    originalPriceText={showOrig ? fmtVnd(item.originalPrice) : undefined}
                    badgeLabel={
                      filter.recipient
                        ? `${matchPct}% hợp`
                        : disc > 0
                        ? `-${disc}%`
                        : undefined
                    }
                    badgeTone={filter.recipient ? 'brand' : 'success'}
                    merchantText={getMerchantName(item.merchantSource)}
                    ratingText={(item.rating ?? 4.8).toFixed(1)}
                    imageUri={item.thumbnailUrl || undefined}
                    fallbackSource={pickFallbackImg(item)}
                    saved={savedSet.has(item.id)}
                    onToggleSave={() => handleHeart(item)}
                    onPress={() =>
                      navigation.navigate('ProductDetail', {
                        productId: item.id,
                        matchScore: filter.recipient ? matchPct / 10 : undefined,
                        recipientName: filter.recipientLabel || undefined,
                        occasion: occLabel || undefined,
                      })
                    }
                    style={styles.colCard}
                  />
                );
              })}
            </View>

            <Card padding={spacing[12]} style={styles.pageBar}>
              <AppText variant="caption" color="textSecondary" tabularNums>
                Trang {page} / {totalPages}
              </AppText>
              {page < totalPages ? (
                <TextLink
                  label="Xem thêm quà →"
                  onPress={() => setPage(p => Math.min(totalPages, p + 1))}
                />
              ) : (
                <AppText variant="caption" color="textMuted">
                  Đã hiển thị hết
                </AppText>
              )}
            </Card>
          </>
        )}
      </ScrollView>

      <SortSheet
        visible={showSort}
        value={sort}
        onSelect={setSort}
        onClose={() => setShowSort(false)}
      />
      <FilterSheet
        visible={showFilter}
        value={filter}
        baseItems={allItems}
        kw={kw}
        onApply={setFilter}
        onClose={() => setShowFilter(false)}
      />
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
  headerWrap: {
    paddingHorizontal: spacing.screenMargin,
    paddingBottom: spacing[8],
    gap: spacing[8],
  },
  compactSearchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  chipsRow: {
    gap: spacing[8],
    alignItems: 'center',
    paddingVertical: spacing[2],
  },
  clearLink: {
    alignSelf: 'center',
    paddingHorizontal: spacing[4],
  },
  metaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sortPill: {
    height: 36,
    paddingHorizontal: spacing[12],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: spacing.screenMargin,
    gap: spacing[12],
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: spacing[32],
    paddingHorizontal: spacing[12],
    gap: spacing[10],
  },
  emptyBtns: {
    width: '100%',
    gap: spacing[8],
    marginTop: spacing[6],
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
  pageBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
