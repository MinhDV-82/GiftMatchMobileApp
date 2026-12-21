import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ViewStyle,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Badge,
  Button,
  Card,
  Chip,
  Icon,
  Icon2D,
  IconButton,
  SkeletonCard,
  SystemState,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  getDiscountPct,
  getMerchantName,
  pickFallbackImg,
} from '@/screens/catalog/CatalogSheets';
import {
  SaveGiftSheet,
  ScoreSheet,
  type SaveTarget,
} from '@/screens/catalog/ProductDetailSheets';
import {
  addWishlistItem,
  getMyWishlist,
  getProductDetail,
  getRecipients,
  getSavedGiftStatus,
  removeRecipientGift,
  removeWishlistItem,
  saveRecipientGift,
  trackAffiliateClick,
} from '@/services';
import {
  setRecipients,
  setWishlistItems,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { GiftProduct, RootStackParamList } from '@/types';
import { fmtVnd, openExternalUrl, parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetail'>;

function getAltMerchant(src?: string | null) {
  if ((src ?? '').toUpperCase() === 'SHOPEE') {
    return {
      name: 'TikTok Shop',
      buildUrl: (q: string) =>
        `https://www.tiktok.com/search?q=${encodeURIComponent(q)}`,
    };
  }
  return {
    name: 'Shopee Mall',
    buildUrl: (q: string) =>
      `https://shopee.vn/search?keyword=${encodeURIComponent(q)}`,
  };
}

function getMeaningHeading(item: GiftProduct): string {
  if (Array.isArray(item.meanings) && item.meanings.length > 0) {
    return item.meanings
      .slice(0, 2)
      .map(m => m.name)
      .join(' & ');
  }
  return item.meaning || 'Tinh tế & Chu đáo';
}

function getFitTagsText(item: GiftProduct, targetName: string): string {
  const labels: string[] = [];
  if (Array.isArray(item.tags)) {
    for (const t of item.tags) {
      labels.push(typeof t === 'string' ? t : t.name);
      if (labels.length >= 2) {
        break;
      }
    }
  }
  return labels.length > 0
    ? `Hợp tặng ${targetName} · ${labels.join(' · ')}`
    : `Hợp tặng ${targetName} · Dịu nhẹ, lịch sự`;
}

export function ProductDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, showToast } = useUi();

  const recipients = useAppSelector(s => s.recipients.list);
  const wishlistItems = useAppSelector(s => s.wishlist.items);
  const { productId, matchScore, recipientId, recipientName, occasion } =
    route.params;

  const [item, setItem] = useState<GiftProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [imgIdx, setImgIdx] = useState(0);
  const [galleryW, setGalleryW] = useState(358);
  const [badImgs, setBadImgs] = useState<Record<number, boolean>>({});
  const [showScore, setShowScore] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const [selTarget, setSelTarget] = useState<SaveTarget>(
    recipientId ?? 'wishlist',
  );
  const didInitTarget = useRef(false);
  const [saving, setSaving] = useState(false);
  const [savedByRec, setSavedByRec] = useState<Record<string, number>>({});
  const [giftedByRec, setGiftedByRec] = useState<Record<string, string>>({});

  const getData = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      setItem(await getProductDetail(productId));
    } catch (e) {
      setErr(parseApiErr(e).message);
    } finally {
      setLoading(false);
    }

    if (user) {
      const [statusRes, recRes, wlRes] = await Promise.allSettled([
        getSavedGiftStatus(productId),
        getRecipients(),
        getMyWishlist(),
      ]);
      if (statusRes.status === 'fulfilled' && statusRes.value) {
        setSavedByRec(statusRes.value.savedGiftIdByRecipient ?? {});
        setGiftedByRec(statusRes.value.lastGiftedDateByRecipient ?? {});
      }
      if (recRes.status === 'fulfilled' && Array.isArray(recRes.value)) {
        dispatch(setRecipients(recRes.value));
      }
      if (wlRes.status === 'fulfilled' && Array.isArray(wlRes.value?.items)) {
        dispatch(setWishlistItems(wlRes.value.items));
      }
    }
  }, [dispatch, productId, user]);

  useEffect(() => {
    getData();
  }, [getData]);

  useEffect(() => {
    if (didInitTarget.current) {
      return;
    }
    if (recipientId) {
      setSelTarget(recipientId);
      didInitTarget.current = true;
    } else if (recipients.length > 0) {
      setSelTarget(recipients[0].id);
      didInitTarget.current = true;
    }
  }, [recipientId, recipients]);

  const rawScore = matchScore ?? 9.6;
  const score10 = rawScore > 10 ? rawScore / 10 : rawScore;
  const targetRec =
    recipients.find(r => r.id === recipientId) ?? recipients[0] ?? null;
  const targetName = recipientName || targetRec?.name || 'Mẹ';
  const hasTarget = Boolean(recipientName || targetRec);
  const occasionText = occasion ? `Dịp ${occasion}` : 'Quà tặng ý nghĩa';
  const lastGifted = targetRec ? giftedByRec[String(targetRec.id)] : undefined;
  const inWishlist = wishlistItems.some(w => w.productId === productId);
  const isSavedAnywhere = inWishlist || Object.keys(savedByRec).length > 0;

  const imgs =
    item && Array.isArray(item.images) && item.images.length > 0
      ? item.images
      : item?.thumbnailUrl
      ? [item.thumbnailUrl]
      : [''];

  const handleGalleryLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== galleryW) {
      setGalleryW(w);
    }
  };

  const handleGalleryScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const next = Math.round(e.nativeEvent.contentOffset.x / Math.max(1, galleryW));
    setImgIdx(Math.max(0, Math.min(imgs.length - 1, next)));
  };

  const handleOpenSave = () => {
    if (
      !requireAuth(
        'Đăng nhập để lưu món quà tặng người thân hoặc thêm vào Wishlist.',
      )
    ) {
      return;
    }
    setShowSave(true);
  };

  const handleConfirmSave = async () => {
    if (!item || saving) {
      return;
    }
    setSaving(true);
    try {
      if (selTarget === 'wishlist') {
        if (!inWishlist) {
          const added = await addWishlistItem(item.id);
          dispatch(setWishlistItems([added, ...wishlistItems]));
        }
        setShowSave(false);
        showToast('✓ Đã lưu vào Wishlist của tôi', {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            removeWishlistItem(item.id)
              .then(() =>
                dispatch(
                  setWishlistItems(wishlistItems.filter(w => w.productId !== item.id)),
                ),
              )
              .catch(() => {});
          },
        });
      } else {
        const rec = recipients.find(r => r.id === selTarget);
        let savedGiftId = savedByRec[String(selTarget)];
        if (!savedGiftId) {
          const saved = await saveRecipientGift(selTarget, {
            productId: item.id,
            source: 'CATALOG',
            matchScore: Number(score10.toFixed(1)),
          });
          savedGiftId = saved.id;
          setSavedByRec(prev => ({ ...prev, [String(selTarget)]: saved.id }));
        }
        setShowSave(false);
        showToast(`✓ Đã lưu quà tặng ${rec?.name ?? 'người thân'}`, {
          actionLabel: 'Hoàn tác',
          onAction: () => {
            if (!savedGiftId) {
              return;
            }
            removeRecipientGift(selTarget, savedGiftId)
              .then(() =>
                setSavedByRec(prev => {
                  const next = { ...prev };
                  delete next[String(selTarget)];
                  return next;
                }),
              )
              .catch(() => {});
          },
        });
      }
    } catch (e) {
      const parsed = parseApiErr(e);
      if (
        parsed.errorCode === 'WISHLIST_ITEM_ALREADY_EXISTS' ||
        parsed.errorCode === 'RECIPIENT_GIFT_ALREADY_SAVED'
      ) {
        setShowSave(false);
        showToast('Món quà này đã được lưu trước đó');
      } else {
        showToast(parsed.message);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleBuy = async () => {
    if (!item) {
      return;
    }
    let targetUrl = item.affiliateUrl ?? '';
    try {
      const res = await trackAffiliateClick(item.id, {
        ...(recipientId && recipientId > 0 ? { recipientId } : {}),
        sourceScreen: 'PRODUCT_DETAIL',
      });
      targetUrl = res.redirectUrl || res.affiliateUrl || res.url || targetUrl;
    } catch {
      targetUrl = item.affiliateUrl ?? '';
    }
    if (!(await openExternalUrl(targetUrl))) {
      showToast('Không thể mở đường dẫn gian hàng đối tác');
    }
  };

  const handleAltShop = async () => {
    if (!item) {
      return;
    }
    const alt = getAltMerchant(item.merchantSource);
    if (!(await openExternalUrl(alt.buildUrl(item.name)))) {
      showToast('Không thể mở trang đối tác ngoài ứng dụng');
    }
  };

  const topPad: ViewStyle = { paddingTop: insets.top + spacing[4] };
  const footerPad: ViewStyle = {
    paddingBottom: Math.max(insets.bottom, spacing[14]),
  };
  const slideWStyle: ViewStyle = { width: galleryW };

  const merchantName = getMerchantName(item?.merchantSource);
  const altShop = getAltMerchant(item?.merchantSource);
  const discPct = item
    ? getDiscountPct(item.price, item.originalPrice, item.discountPercent)
    : 0;
  const showOrig = Boolean(
    item && typeof item.originalPrice === 'number' && item.originalPrice > item.price,
  );

  return (
    <View style={[styles.screen, topPad]}>
      <View style={styles.topPadX}>
        <TopAppBar
          title="Chi tiết món quà"
          compact
          centerTitle
          onBack={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate('MainTabs', { tab: 'Home' })
          }
          rightSlot={
            <IconButton
              icon="home"
              size={40}
              accessibilityLabel="Về Trang chủ"
              onPress={() => navigation.navigate('MainTabs', { tab: 'Home' })}
            />
          }
        />
      </View>

      {loading ? (
        <View style={styles.statePad}>
          <SkeletonCard height={180} lines={3} />
          <SkeletonCard height={100} lines={2} />
        </View>
      ) : err || !item ? (
        <View style={styles.statePad}>
          <SystemState
            state="error"
            title="Chưa tải được chi tiết món quà"
            message={err || 'Không tìm thấy sản phẩm.'}
            actionLabel="Thử lại"
            onAction={getData}
          />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            <View style={styles.galleryBox} onLayout={handleGalleryLayout}>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={handleGalleryScroll}
              >
                {imgs.map((uri, idx) => (
                  <View key={`${idx}-${uri}`} style={[styles.slide, slideWStyle]}>
                    <Image
                      source={uri && !badImgs[idx] ? { uri } : pickFallbackImg(item)}
                      onError={() => setBadImgs(prev => ({ ...prev, [idx]: true }))}
                      style={styles.fullImg}
                    />
                  </View>
                ))}
              </ScrollView>
              <Badge label={merchantName} tone="muted" style={styles.merchantBadge} />
              <View style={styles.counterPill}>
                <AppText variant="micro" color="textOnPrimary" tabularNums>
                  {imgIdx + 1} / {imgs.length}
                </AppText>
              </View>
            </View>

            <View style={styles.infoBlock}>
              <View style={styles.scoreRow}>
                <Chip
                  variant="quickPick"
                  selected
                  label={`✦ ${score10.toFixed(1)}/10 ${hasTarget ? `Hợp với ${targetName}` : 'Điểm gợi ý'} · Xem lý do`}
                  onPress={() => setShowScore(true)}
                />
                <View style={styles.ratingBox}>
                  <Icon name="starFilled" size={12} color="iconGold" />
                  <AppText variant="caption" color="textPrimary" tabularNums>
                    {(item.rating ?? 4.9).toFixed(1)}
                  </AppText>
                  <AppText variant="caption" color="textSecondary" tabularNums>
                    ({item.reviewCount ?? 0})
                  </AppText>
                </View>
              </View>

              <AppText variant="h2Section" color="textPrimary">
                {item.name}
              </AppText>

              <View style={styles.priceRow}>
                <AppText variant="h1Screen" color="textPrimary" tabularNums>
                  {fmtVnd(item.price)}
                </AppText>
                {showOrig ? (
                  <AppText
                    variant="bodyCompact"
                    color="textMuted"
                    tabularNums
                    style={styles.strike}
                  >
                    {fmtVnd(item.originalPrice)}
                  </AppText>
                ) : null}
                {discPct > 0 ? <Badge label={`-${discPct}%`} tone="success" /> : null}
              </View>
            </View>

            <Card elevated={false} padding={spacing[14]} style={styles.meaningCard}>
              <View style={styles.meaningHead}>
                <Icon2D name="tangMe" size="sm" />
                <View style={styles.flex1}>
                  <AppText variant="bodyCompactMedium" color="textPrimary" numberOfLines={1}>
                    Ý nghĩa: {getMeaningHeading(item)}
                  </AppText>
                  <AppText variant="micro" color="textBrand" numberOfLines={1}>
                    {getFitTagsText(item, targetName)}
                  </AppText>
                </View>
              </View>
              <AppText variant="caption" color="textSecondary">
                {item.description ||
                  item.customMeaningText ||
                  'Món quà được tuyển chọn tinh tế, phù hợp gửi tặng những dịp đặc biệt.'}
              </AppText>
            </Card>

            <Card elevated={false} padding={spacing[14]} style={styles.storeCard}>
              <AppText variant="bodyCompactMedium" color="textPrimary">
                Nơi bán chính hãng
              </AppText>

              <Card
                elevated={false}
                padding={spacing[10]}
                onPress={handleBuy}
                style={styles.storeBest}
              >
                <View style={styles.flex1}>
                  <AppText variant="caption" color="textPrimary" numberOfLines={1}>
                    {merchantName} · Gian hàng chính hãng
                  </AppText>
                  <AppText variant="micro" color="textSecondary" tabularNums>
                    {fmtVnd(item.price)} · Freeship
                  </AppText>
                </View>
                <Badge label="Giá tốt" tone="success" />
              </Card>

              <Card
                subtle
                elevated={false}
                padding={spacing[10]}
                onPress={handleAltShop}
                style={styles.storeAlt}
              >
                <View style={styles.flex1}>
                  <AppText variant="caption" color="textPrimary" numberOfLines={1}>
                    {altShop.name} · Official Store
                  </AppText>
                  <AppText variant="micro" color="textSecondary">
                    Tham khảo giá & ưu đãi giao nhanh
                  </AppText>
                </View>
                <AppText variant="micro" color="textSecondary">
                  Mở shop
                </AppText>
              </Card>
            </Card>

            <Card muted elevated={false} padding={spacing[10]}>
              <AppText variant="micro" color="textSecondary">
                ⓘ Mở sàn đối tác ngoài app. GiftMatch chỉ gợi ý, không trực tiếp bán hàng.
              </AppText>
            </Card>
          </ScrollView>

          <View style={[styles.footerBar, footerPad]}>
            <Button
              label={isSavedAnywhere ? 'Đã lưu' : 'Lưu quà'}
              variant="secondary"
              size="md"
              leftIcon={
                <Icon
                  name={isSavedAnywhere ? 'heartFilled' : 'heart'}
                  size={16}
                  color="iconBrand"
                />
              }
              onPress={handleOpenSave}
            />
            <Button
              label={`Mua tại ${merchantName}`}
              variant="primary"
              size="md"
              onPress={handleBuy}
              style={styles.flex1}
            />
          </View>

          <ScoreSheet
            visible={showScore}
            item={item}
            score10={score10}
            targetName={targetName}
            occasionText={occasionText}
            lastGiftedDate={lastGifted}
            onClose={() => setShowScore(false)}
          />
          <SaveGiftSheet
            visible={showSave}
            item={item}
            recipients={recipients}
            savedByRec={savedByRec}
            inWishlist={inWishlist}
            selected={selTarget}
            saving={saving}
            imgBroken={Boolean(badImgs[0])}
            onSelect={setSelTarget}
            onAddRecipient={() => {
              setShowSave(false);
              navigation.navigate('RecipientForm');
            }}
            onConfirm={handleConfirmSave}
            onClose={() => setShowSave(false)}
          />
        </>
      )}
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
  topPadX: {
    paddingHorizontal: spacing.screenMargin,
  },
  statePad: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    gap: spacing[12],
  },
  scrollBody: {
    paddingHorizontal: spacing.screenMargin,
    paddingBottom: spacing[24],
    gap: spacing[12],
  },
  galleryBox: {
    height: 184,
    borderRadius: 22,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
    position: 'relative',
  },
  slide: {
    height: 184,
  },
  fullImg: {
    width: '100%',
    height: '100%',
  },
  merchantBadge: {
    position: 'absolute',
    left: spacing[12],
    top: spacing[12],
    backgroundColor: colors.surface,
  },
  counterPill: {
    position: 'absolute',
    right: spacing[12],
    bottom: spacing[10],
    backgroundColor: colors.textPrimary,
    borderRadius: radius.pill,
    paddingHorizontal: spacing[10],
    paddingVertical: spacing[2],
  },
  infoBlock: {
    gap: spacing[8],
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  strike: {
    textDecorationLine: 'line-through',
  },
  meaningCard: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
    gap: spacing[8],
  },
  meaningHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  storeCard: {
    gap: spacing[8],
  },
  storeBest: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[10],
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderRadius: radius.sm,
  },
  storeAlt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[10],
    borderRadius: radius.sm,
  },
  footerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[10],
  },
});
