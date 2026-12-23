import React, { useCallback, useMemo, useRef, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ConfirmModal,
  IconButton,
  ScreenContainer,
  SystemState,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  disableShare,
  enableShare,
  getMyWishlist,
  removeWishlistItem,
} from '@/services';
import {
  setWishlistItems,
  setWishlistShare,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, spacing } from '@/theme';
import type { RootStackParamList, WishlistItem } from '@/types';
import { openExternalUrl, parseApiErr, shareWishlistLink } from '@/utils';
import { calcTotalDrop, resolveShareUrl } from './wishlistHelpers';
import { WishlistItemCard } from './WishlistItemCard';
import {
  type WishlistFilterMode,
  WishlistShareHeader,
} from './WishlistShareHeader';
import { WishlistShareSheet } from './WishlistShareSheet';

type Props = NativeStackScreenProps<RootStackParamList, 'WishlistManage'>;

export function WishlistManageScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, showToast } = useUi();

  const items = useAppSelector(s => s.wishlist.items);
  const share = useAppSelector(s => s.wishlist.share);

  const [loading, setLoading] = useState(Boolean(user));
  const [refreshing, setRefreshing] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [filterMode, setFilterMode] = useState<WishlistFilterMode>('ALL');
  const [shareBusy, setShareBusy] = useState(false);
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [delTarget, setDelTarget] = useState<WishlistItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const hasItemsRef = useRef(items.length > 0);
  hasItemsRef.current = items.length > 0;
  const showToastRef = useRef(showToast);
  showToastRef.current = showToast;

  const fetchWishlist = useCallback(
    async (isPull = false) => {
      if (!user) {
        setLoading(false);
        return;
      }
      if (isPull) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrMsg('');
      try {
        const res = await getMyWishlist();
        dispatch(setWishlistItems(Array.isArray(res.items) ? res.items : []));
        dispatch(setWishlistShare(res.share ?? null));
      } catch (err) {
        const msg = parseApiErr(err).message;
        setErrMsg(msg);
        if (isPull || hasItemsRef.current) {
          showToastRef.current(msg);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user, dispatch],
  );

  useFocusEffect(
    useCallback(() => {
      fetchWishlist(false);
    }, [fetchWishlist]),
  );

  const dropItems = useMemo(
    () => items.filter(item => item.priceDrop > 0),
    [items],
  );
  const dropCount = dropItems.length;
  const totalDrop = useMemo(() => calcTotalDrop(dropItems), [dropItems]);
  const visibleItems =
    filterMode === 'DROP' && dropCount > 0 ? dropItems : items;
  const isShared = Boolean(share?.isActive);
  const shareUrl = useMemo(() => resolveShareUrl(share), [share]);

  const handleToggleShare = async (next: boolean) => {
    if (shareBusy) {
      return;
    }
    setShareBusy(true);
    try {
      const res = next
        ? await enableShare(share?.publicTitle ?? undefined)
        : await disableShare();
      dispatch(setWishlistShare(res));
      showToast(
        next ? 'Đã bật chia sẻ Wishlist' : 'Đã tắt chia sẻ Wishlist',
      );
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setShareBusy(false);
    }
  };

  const handleEnableFromSheet = async (publicTitle: string) => {
    setShareBusy(true);
    try {
      const res = await enableShare(publicTitle.trim());
      dispatch(setWishlistShare(res));
      showToast('Đã cập nhật liên kết chia sẻ');
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setShareBusy(false);
    }
  };

  const handleDisableFromSheet = async () => {
    setShareBusy(true);
    try {
      const res = await disableShare();
      dispatch(setWishlistShare(res));
      setShareSheetOpen(false);
      showToast('Đã tắt chia sẻ Wishlist');
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setShareBusy(false);
    }
  };

  const handleCopyLink = () => {
    if (!shareUrl) {
      return;
    }
    Clipboard.setString(shareUrl);
    showToast('Đã sao chép liên kết Wishlist');
  };

  const handleShareNative = async () => {
    if (!shareUrl) {
      return;
    }
    await shareWishlistLink(shareUrl, share?.publicTitle);
  };

  const handlePreviewPublic = () => {
    const token = share?.shareToken?.trim();
    if (!token) {
      return;
    }
    setShareSheetOpen(false);
    navigation.navigate('WishlistPublic', { token });
  };

  const handleBuy = async (url: string | null) => {
    const ok = await openExternalUrl(url);
    if (!ok) {
      showToast('Không mở được liên kết mua hàng.');
    }
  };

  const handleConfirmRemove = async () => {
    if (!delTarget) {
      return;
    }
    setDeleting(true);
    try {
      await removeWishlistItem(delTarget.productId);
      const nextList = items.filter(
        item => item.productId !== delTarget.productId,
      );
      dispatch(setWishlistItems(nextList));
      setDelTarget(null);
      showToast('Đã xóa khỏi Wishlist');
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setDeleting(false);
    }
  };

  const renderHeader = () => (
    <WishlistShareHeader
      share={share}
      shareUrl={shareUrl}
      shareBusy={shareBusy}
      totalCount={items.length}
      dropCount={dropCount}
      totalDrop={totalDrop}
      filterMode={filterMode}
      onToggleShare={handleToggleShare}
      onCopy={handleCopyLink}
      onShare={handleShareNative}
      onPreview={handlePreviewPublic}
      onOpenShareSheet={() => setShareSheetOpen(true)}
      onChangeFilter={setFilterMode}
    />
  );

  return (
    <ScreenContainer withBottomTabClearance={false}>
      <View style={styles.header}>
        <TopAppBar
          compact
          title="Wishlist của tôi"
          subtitle={user ? `${items.length} món đã lưu` : undefined}
          onBack={navigation.canGoBack() ? navigation.goBack : undefined}
          rightSlot={
            user ? (
              <View style={styles.headerRight}>
                <IconButton
                  icon="plus"
                  size={34}
                  accessibilityLabel="Thêm quà từ danh mục"
                  onPress={() => navigation.navigate('Catalog')}
                />
                <IconButton
                  icon="share"
                  size={34}
                  active={isShared}
                  accessibilityLabel="Chia sẻ Wishlist"
                  onPress={() => setShareSheetOpen(true)}
                />
              </View>
            ) : undefined
          }
        />
      </View>

      <View style={styles.flex1}>
        {!user ? (
          <View style={styles.statePad}>
            <SystemState
              state="empty"
              title="Đăng nhập để dùng Wishlist"
              message="Lưu những món bạn yêu thích, theo dõi giảm giá và chia sẻ cho bạn bè."
              actionLabel="Đăng nhập"
              onAction={() =>
                requireAuth(
                  'Đăng nhập để quản lý và chia sẻ Wishlist của bạn.',
                )
              }
            />
          </View>
        ) : loading && items.length === 0 ? (
          <View style={styles.statePad}>
            <SystemState
              state="loading"
              title="Đang tải Wishlist..."
              message="Vui lòng chờ trong giây lát."
            />
          </View>
        ) : errMsg && items.length === 0 ? (
          <View style={styles.statePad}>
            <SystemState
              state="error"
              title="Không tải được Wishlist"
              message={errMsg}
              actionLabel="Thử lại"
              onAction={() => fetchWishlist(false)}
            />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.statePad}>
            <SystemState
              state="empty"
              title="Wishlist của bạn đang trống"
              message="Khám phá danh mục quà tặng và nhấn trái tim để lưu món bạn muốn được tặng."
              actionLabel="Khám phá quà tặng"
              onAction={() => navigation.navigate('Catalog')}
            />
          </View>
        ) : (
          <FlatList
            data={visibleItems}
            keyExtractor={item => String(item.productId)}
            ListHeaderComponent={renderHeader}
            renderItem={({ item }) => (
              <WishlistItemCard
                productName={item.productName}
                thumbnailUrl={item.thumbnailUrl}
                merchantSource={item.merchantSource}
                affiliateUrl={item.affiliateUrl}
                currentPrice={item.currentPrice}
                savedPrice={item.savedPrice}
                priceDrop={item.priceDrop}
                priceSource={item.priceSource}
                mode="manage"
                removing={deleting && delTarget?.productId === item.productId}
                onPress={() =>
                  navigation.navigate('ProductDetail', {
                    productId: item.productId,
                  })
                }
                onBuyPress={() => handleBuy(item.affiliateUrl)}
                onRemovePress={() => setDelTarget(item)}
              />
            )}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchWishlist(true)}
                tintColor={colors.primary}
              />
            }
          />
        )}
      </View>

      <WishlistShareSheet
        visible={shareSheetOpen}
        share={share}
        shareUrl={shareUrl}
        itemCount={items.length}
        saving={shareBusy}
        onEnable={handleEnableFromSheet}
        onDisable={handleDisableFromSheet}
        onCopy={handleCopyLink}
        onShare={handleShareNative}
        onPreview={handlePreviewPublic}
        onClose={() => setShareSheetOpen(false)}
      />

      <ConfirmModal
        visible={delTarget !== null}
        title="Xóa khỏi Wishlist?"
        message={
          delTarget
            ? `Bạn có chắc muốn xóa "${delTarget.productName}" khỏi Wishlist của mình không?`
            : ''
        }
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        destructive
        loading={deleting}
        onConfirm={handleConfirmRemove}
        onCancel={() => setDelTarget(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  header: {
    paddingHorizontal: spacing.screenMargin,
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: colors.borderSubtle,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  statePad: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[16],
  },
  listContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[24],
    gap: spacing[12],
  },
});
