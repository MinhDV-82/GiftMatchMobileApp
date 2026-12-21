import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  AppText,
  Avatar,
  Badge,
  Card,
  Chip,
  CoinStreakCard,
  Divider,
  Icon2D,
  ListRow,
  type MainTabKey,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  getMyWishlist,
  getRecipients,
  getSessions,
  getWallet,
} from '@/services';
import {
  setRecipients,
  setWalletInfo,
  setWishlistItems,
  setWishlistShare,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, radius, sizing, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

export interface DiscoverScreenProps {
  onSwitchTab?: (tab: MainTabKey) => void;
}

type NavProp = NativeStackNavigationProp<RootStackParamList>;

export function DiscoverScreen({ onSwitchTab }: DiscoverScreenProps) {
  const navigation = useNavigation<NavProp>();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, openGigi } = useUi();

  const walletInfo = useAppSelector(s => s.wallet.info);
  const recipients = useAppSelector(s => s.recipients.list);
  const wishlistItems = useAppSelector(s => s.wishlist.items);
  const wishlistShare = useAppSelector(s => s.wishlist.share);

  const [refreshing, setRefreshing] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  const userId = user?.id ?? 0;

  const getData = useCallback(
    async (isRefresh = false) => {
      if (userId <= 0) {
        setSessionCount(0);
        setRefreshing(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      }
      try {
        const [wRes, rRes, wlRes, sRes] = await Promise.allSettled([
          getWallet(),
          getRecipients(),
          getMyWishlist(),
          getSessions({ userId }),
        ]);

        if (wRes.status === 'fulfilled' && wRes.value) {
          dispatch(setWalletInfo(wRes.value));
        }
        if (rRes.status === 'fulfilled' && Array.isArray(rRes.value)) {
          dispatch(setRecipients(rRes.value));
        }
        if (wlRes.status === 'fulfilled' && wlRes.value) {
          dispatch(
            setWishlistItems(
              Array.isArray(wlRes.value.items) ? wlRes.value.items : [],
            ),
          );
          dispatch(setWishlistShare(wlRes.value.share ?? null));
        }
        if (sRes.status === 'fulfilled' && Array.isArray(sRes.value)) {
          setSessionCount(sRes.value.length);
        }
      } finally {
        setRefreshing(false);
      }
    },
    [dispatch, userId],
  );

  useEffect(() => {
    getData(false);
  }, [getData]);

  const coinCount = user ? walletInfo?.availableCoin ?? 0 : 0;
  const streakDays = user ? walletInfo?.currentStreak ?? 0 : 0;
  const checkedIn = Boolean(user && walletInfo?.checkedInToday);
  const freeSpins = user ? walletInfo?.freeSpinsRemaining ?? 0 : 0;
  const wishlistCount = user ? wishlistItems.length : 0;
  const isPublicWishlist = Boolean(user && wishlistShare?.isActive);
  const maxQuota = user?.maxRecipientsQuota ?? 3;
  const quotaText = `${user ? recipients.length : 0}/${maxQuota}`;
  const showChangePassword = !user || user.provider === 'email';

  const scrollBottomStyle: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
  };

  const handleOpenWallet = () => {
    requireAuth('Đăng nhập để xem Ví Gift Coin và lịch sử Xu.', () =>
      navigation.navigate('Wallet'),
    );
  };

  const handleOpenWishlist = () => {
    requireAuth('Đăng nhập để quản lý và chia sẻ Wishlist của bạn.', () =>
      navigation.navigate('WishlistManage'),
    );
  };

  const handleOpenCheckin = () => {
    requireAuth('Đăng nhập để điểm danh nhận Xu mỗi ngày.', () =>
      navigation.navigate('DailyCheckin'),
    );
  };

  const handleOpenSpin = () => {
    requireAuth('Đăng nhập để tham gia Vòng quay may mắn.', () =>
      navigation.navigate('LuckySpin'),
    );
  };

  const handleOpenRecipients = () => {
    if (onSwitchTab) {
      onSwitchTab('Recipients');
      return;
    }
    navigation.navigate('MainTabs', { tab: 'Recipients' });
  };

  const handleOpenGigiHistory = () => {
    if (user) {
      navigation.navigate('GigiHistory');
      return;
    }
    openGigi();
  };

  const handleOpenChangePw = () => {
    requireAuth('Đăng nhập để đổi mật khẩu tài khoản.', () =>
      navigation.navigate('ChangePassword'),
    );
  };

  const streakSub = checkedIn
    ? 'Đã điểm danh hôm nay'
    : `Ngày ${Math.max(streakDays + 1, 1)} · +15 Xu`;

  return (
    <SafeAreaView edges={['top']} style={styles.screen}>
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
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <AppText variant="h1Screen" color="textPrimary">
              Tiện ích
            </AppText>
            <AppText variant="bodyCompact" color="textSecondary">
              Quản lý quà yêu thích, Xu & tài khoản
            </AppText>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Mở Ví Gift Coin"
            onPress={handleOpenWallet}
            style={({ pressed }) => [
              styles.coinPill,
              pressed ? styles.pressed : undefined,
            ]}
          >
            <Icon2D name="giftCoin" size={sizing.iconMd} />
            <AppText variant="caption" color="textCoin" tabularNums>
              {coinCount} Xu
            </AppText>
          </Pressable>
        </View>

        {user ? (
          <Card
            elevated={false}
            padding={spacing[14]}
            onPress={() => navigation.navigate('Profile')}
          >
            <View style={styles.accountRow}>
              <Avatar
                name={user.fullName ?? undefined}
                uri={user.avatarUrl ?? undefined}
                size="badge"
                badgeText="✓"
              />
              <View style={styles.accountInfo}>
                <AppText
                  variant="titleNav"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  {user.fullName || 'Thành viên GiftMatch'}
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  {user.email || 'Tài khoản GiftMatch'}
                </AppText>
              </View>
              <Chip
                label="Hồ sơ ›"
                variant="quickPick"
                onPress={() => navigation.navigate('Profile')}
              />
            </View>
          </Card>
        ) : (
          <Card
            elevated={false}
            padding={spacing[14]}
            onPress={() => navigation.navigate('Login')}
          >
            <View style={styles.accountRow}>
              <Avatar preset="guest" size="badge" />
              <View style={styles.accountInfo}>
                <AppText
                  variant="titleNav"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  Khách tham quan
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  Đăng nhập để đồng bộ
                </AppText>
              </View>
              <Chip
                label="Đăng nhập ›"
                variant="quickPick"
                onPress={() => navigation.navigate('Login')}
              />
            </View>
          </Card>
        )}

        <View style={styles.bentoGrid}>
          <View style={styles.bentoRow}>
            <Card
              elevated={false}
              padding={spacing[12]}
              onPress={handleOpenWishlist}
              style={[styles.bentoCard, styles.wishlistCard]}
            >
              <View style={styles.bentoTopRow}>
                <Icon2D name="wishlist" size="sm" />
                <Badge
                  label={isPublicWishlist ? 'Công khai' : 'Riêng tư'}
                  tone={isPublicWishlist ? 'success' : 'muted'}
                />
              </View>
              <View style={styles.bentoTextBlock}>
                <AppText
                  variant="titleNav"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  Wishlist của tôi
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  tabularNums
                  numberOfLines={1}
                >
                  {wishlistCount} món đã lưu
                </AppText>
              </View>
            </Card>

            <Card
              elevated={false}
              padding={spacing[12]}
              onPress={handleOpenWallet}
              style={[styles.bentoCard, styles.walletCard]}
            >
              <View style={styles.bentoTopRow}>
                <Icon2D name="giftCoin" size="sm" />
                <Badge label={`${coinCount} Xu`} tone="coin" />
              </View>
              <View style={styles.bentoTextBlock}>
                <AppText
                  variant="titleNav"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  Ví Gift Coin
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  Xem số dư & lịch sử Xu
                </AppText>
              </View>
            </Card>
          </View>

          <View style={styles.bentoRow}>
            <View style={styles.bentoCell}>
              <CoinStreakCard
                coins={coinCount}
                streakDays={streakDays}
                checkedIn={checkedIn}
                subtitle={streakSub}
                onPress={handleOpenCheckin}
                style={styles.streakCard}
              />
            </View>

            <Card
              elevated={false}
              padding={spacing[10]}
              onPress={handleOpenSpin}
              style={styles.spinCard}
            >
              <Icon2D name="vongQuay" size={30} />
              <View style={styles.spinTextBlock}>
                <AppText
                  variant="bodySemibold"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  Vòng quay
                </AppText>
                <AppText
                  variant="caption"
                  color={freeSpins > 0 ? 'textSuccess' : 'textSecondary'}
                  tabularNums
                  numberOfLines={1}
                >
                  {freeSpins} lượt miễn phí
                </AppText>
              </View>
            </Card>
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <AppText variant="micro" color="textMuted" style={styles.sectionLabel}>
            DANH MỤC KHÁC
          </AppText>

          <Card elevated={false} padding={0} style={styles.groupCard}>
            <ListRow
              title="Người thân & Quà đã tặng"
              leftIcon="users"
              rightSlot={<Badge label={quotaText} tone="muted" />}
              showChevron
              flush
              onPress={handleOpenRecipients}
            />
            <Divider />
            <ListRow
              title="Lịch sử trò chuyện GiGi"
              leftIcon="sparkles"
              rightSlot={
                sessionCount > 0 ? (
                  <Badge label={String(sessionCount)} tone="brand" />
                ) : undefined
              }
              showChevron
              flush
              onPress={handleOpenGigiHistory}
            />
            <Divider />
            <ListRow
              title="Kho quà tặng"
              subtitle="Khám phá & lọc quà theo dịp"
              leftIcon="gift"
              showChevron
              flush
              onPress={() => navigation.navigate('Catalog')}
            />
            {showChangePassword ? (
              <>
                <Divider />
                <ListRow
                  title="Đổi mật khẩu"
                  leftIcon="edit"
                  showChevron
                  flush
                  onPress={handleOpenChangePw}
                />
              </>
            ) : null}
          </Card>
        </View>

        <Card elevated={false} padding={0} style={styles.groupCard}>
          <ListRow
            title="Chính sách bảo mật & An toàn"
            subtitle="Quyền riêng tư, EULA, Báo cáo & Chặn"
            leftIcon="info"
            showChevron
            flush
            onPress={() =>
              navigation.navigate('PrivacyTerms', { tab: 'privacy' })
            }
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  scrollContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[8],
    gap: spacing[12],
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
  },
  headerText: {
    flex: 1,
    gap: spacing[2],
  },
  coinPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
    backgroundColor: colors.coinSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderGold,
    borderRadius: radius.pill,
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[8],
  },
  pressed: {
    opacity: 0.85,
  },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  accountInfo: {
    flex: 1,
    gap: spacing[2],
  },
  bentoGrid: {
    gap: spacing[10],
  },
  bentoRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: spacing[10],
  },
  bentoCell: {
    flex: 1,
  },
  bentoCard: {
    flex: 1,
    justifyContent: 'space-between',
    gap: spacing[10],
  },
  bentoTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[6],
  },
  wishlistCard: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.borderBrandSoft,
  },
  walletCard: {
    backgroundColor: colors.coinSoft,
    borderColor: colors.borderGold,
  },
  bentoTextBlock: {
    gap: spacing[2],
  },
  streakCard: {
    flex: 1,
    flexDirection: 'row-reverse',
    justifyContent: 'flex-end',
    paddingVertical: spacing[10],
    paddingHorizontal: spacing[10],
    borderRadius: radius.card,
    gap: spacing[8],
  },
  spinCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    borderRadius: radius.card,
  },
  spinTextBlock: {
    flex: 1,
    gap: spacing[2],
  },
  sectionBlock: {
    gap: spacing[8],
  },
  sectionLabel: {
    paddingHorizontal: spacing[4],
  },
  groupCard: {
    overflow: 'hidden',
  },
});
