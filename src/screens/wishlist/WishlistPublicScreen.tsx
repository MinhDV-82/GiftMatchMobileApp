import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Avatar,
  Card,
  IconButton,
  ScreenContainer,
  SystemState,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { getPublicWishlist } from '@/services';
import { borderWidth, colors, spacing } from '@/theme';
import type { PublicWishlistRes, RootStackParamList } from '@/types';
import { openExternalUrl, parseApiErr } from '@/utils';
import { WishlistItemCard } from './WishlistItemCard';

type Props = NativeStackScreenProps<RootStackParamList, 'WishlistPublic'>;

export function WishlistPublicScreen({ navigation, route }: Props) {
  const token = route.params.token;
  const { user } = useAuth();
  const { openReport, openBlockUser, requireAuth, showToast } = useUi();

  const [data, setData] = useState<PublicWishlistRes | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [notShared, setNotShared] = useState(false);

  const loadWishlist = useCallback(
    async (isPull = false) => {
      if (isPull) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setErrMsg('');
      setNotShared(false);
      try {
        const res = await getPublicWishlist(token);
        setData(res);
      } catch (err) {
        const parsed = parseApiErr(err);
        if (
          parsed.errorCode === 'WISHLIST_NOT_SHARED' ||
          parsed.status === 404
        ) {
          setNotShared(true);
        } else {
          setErrMsg(parsed.message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    loadWishlist(false);
  }, [loadWishlist]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('MainTabs', { tab: 'Home' });
    }
  };

  const handleBuy = async (url: string | null) => {
    const ok = await openExternalUrl(url);
    if (!ok) {
      showToast('Không mở được liên kết mua hàng.');
    }
  };

  const canBlock = Boolean(
    data?.ownerId && user && data.ownerId !== user.id,
  );

  const handleBlock = () => {
    if (!data?.ownerId) {
      return;
    }
    openBlockUser({
      userId: data.ownerId,
      userName: data.ownerName,
      onBlocked: () =>
        navigation.canGoBack()
          ? navigation.goBack()
          : navigation.navigate('MainTabs', { tab: 'Home' }),
    });
  };

  const renderHero = () => {
    if (!data) {
      return null;
    }
    const heading =
      data.publicTitle?.trim() || `Wishlist của ${data.ownerName}`;
    return (
      <Card padding={spacing[14]} style={styles.heroCard}>
        <View style={styles.heroRow}>
          <Avatar name={data.ownerName} size="md" />
          <View style={styles.heroText}>
            <AppText variant="titleCard" color="textPrimary" numberOfLines={2}>
              {heading}
            </AppText>
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {`Chia sẻ bởi ${data.ownerName} · ${data.items.length} món quà`}
            </AppText>
          </View>
        </View>
        <AppText variant="micro" color="textMuted">
          Chọn một món bên dưới để xem chi tiết hoặc đặt mua tặng.
        </AppText>
      </Card>
    );
  };

  return (
    <ScreenContainer withBottomTabClearance={false}>
      <View style={styles.header}>
        <TopAppBar
          compact
          title="Wishlist chia sẻ"
          onBack={handleBack}
          rightSlot={
            data ? (
              <View style={styles.headerRight}>
                <IconButton
                  icon="flag"
                  size={34}
                  accessibilityLabel="Báo cáo Wishlist"
                  onPress={() => {
                    if (!requireAuth('Đăng nhập để gửi báo cáo Wishlist này.')) {
                      return;
                    }
                    openReport({
                      targetType: 'WISHLIST',
                      targetId: token,
                      targetLabel:
                        data.publicTitle || `Wishlist của ${data.ownerName}`,
                    });
                  }}
                />
                {canBlock ? (
                  <IconButton
                    icon="ban"
                    size={34}
                    accessibilityLabel="Chặn người dùng"
                    onPress={handleBlock}
                  />
                ) : null}
              </View>
            ) : undefined
          }
        />
      </View>

      <View style={styles.flex1}>
        {loading && !data ? (
          <View style={styles.statePad}>
            <SystemState
              state="loading"
              title="Đang tải Wishlist chia sẻ..."
              message="Vui lòng chờ trong giây lát."
            />
          </View>
        ) : notShared ? (
          <View style={styles.statePad}>
            <SystemState
              state="empty"
              title="Wishlist không khả dụng"
              message="Wishlist này không tồn tại hoặc chủ sở hữu đã tắt chia sẻ."
              actionLabel="Về trang chủ"
              onAction={() =>
                navigation.navigate('MainTabs', { tab: 'Home' })
              }
            />
          </View>
        ) : errMsg && !data ? (
          <View style={styles.statePad}>
            <SystemState
              state="error"
              title="Không tải được Wishlist"
              message={errMsg}
              actionLabel="Thử lại"
              onAction={() => loadWishlist(false)}
            />
          </View>
        ) : data && data.items.length === 0 ? (
          <View style={styles.statePad}>
            {renderHero()}
            <SystemState
              state="empty"
              title="Danh sách quà đang trống"
              message={`${data.ownerName} chưa thêm món quà nào vào Wishlist.`}
            />
          </View>
        ) : data ? (
          <FlatList
            data={data.items}
            keyExtractor={item => String(item.productId)}
            ListHeaderComponent={renderHero}
            renderItem={({ item }) => (
              <WishlistItemCard
                productName={item.productName}
                thumbnailUrl={item.thumbnailUrl}
                merchantSource={item.merchantSource}
                affiliateUrl={item.affiliateUrl}
                currentPrice={item.currentPrice}
                priceSource={item.priceSource}
                mode="public"
                onPress={() =>
                  navigation.navigate('ProductDetail', {
                    productId: item.productId,
                  })
                }
                onBuyPress={() => handleBuy(item.affiliateUrl)}
              />
            )}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => loadWishlist(true)}
                tintColor={colors.primary}
              />
            }
          />
        ) : null}
      </View>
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
    gap: spacing[14],
  },
  listContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[24],
    gap: spacing[12],
  },
  heroCard: {
    gap: spacing[8],
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  heroText: {
    flex: 1,
    gap: spacing[2],
  },
});
