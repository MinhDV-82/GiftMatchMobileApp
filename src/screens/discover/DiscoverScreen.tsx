import React, { useCallback, useEffect, useState } from 'react';
import {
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
import { SvgXml } from 'react-native-svg';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  ConfirmModal,
  Divider,
  GigiMascot,
  Icon,
  ListRow,
  type MainTabKey,
} from '@/components';
import { useAuth, useTheme, useUi } from '@/context';
import { getMyWishlist, getRecipients, getSessions } from '@/services';
import {
  setRecipients,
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
  const { user, signOut } = useAuth();
  const { theme, openPicker } = useTheme();
  const { requireAuth, openGigi, showToast } = useUi();

  const recipients = useAppSelector(s => s.recipients.list);
  const wishlistItems = useAppSelector(s => s.wishlist.items);
  const wishlistShare = useAppSelector(s => s.wishlist.share);

  const [refreshing, setRefreshing] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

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
        const [rRes, wlRes, sRes] = await Promise.allSettled([
          getRecipients(),
          getMyWishlist(),
          getSessions({ userId }),
        ]);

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

  const wishlistCount = user ? wishlistItems.length : 0;
  const isPublicWishlist = Boolean(user && wishlistShare?.isActive);
  const maxQuota = user?.maxRecipientsQuota ?? 3;
  const quotaText = `${user ? recipients.length : 0}/${maxQuota}`;
  const showChangePassword = !user || user.provider === 'email';

  const scrollBottomStyle: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
  };
  const themeTileStyle: ViewStyle = {
    backgroundColor: theme.accentSoft,
    borderColor: theme.accentBorder,
  };
  const themeBadgeStyle: ViewStyle = {
    backgroundColor: theme.accentSoft,
    borderColor: theme.accentBorder,
  };

  const handleOpenWishlist = () => {
    requireAuth('Đăng nhập để quản lý và chia sẻ Wishlist của bạn.', () =>
      navigation.navigate('WishlistManage'),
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

  const handleLogout = async () => {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    try {
      await signOut();
      setShowLogout(false);
      showToast('Đã đăng xuất tài khoản.');
      if (onSwitchTab) {
        onSwitchTab('Home');
      } else {
        navigation.navigate('MainTabs', { tab: 'Home' });
      }
    } finally {
      setLoggingOut(false);
    }
  };

  const handleCloseLogout = () => {
    if (!loggingOut) {
      setShowLogout(false);
    }
  };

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
        <View style={styles.headerBlock}>
          <AppText variant="h1Screen" color="textPrimary">
            Tiện ích
          </AppText>
          <AppText variant="bodyCompact" color="textSecondary">
            Quản lý quà yêu thích & tài khoản
          </AppText>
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
                size="md"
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
                style={styles.accChip}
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
              <Avatar size="md" />
              <View style={styles.accountInfo}>
                <AppText
                  variant="titleNav"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  Chế độ Khách
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  Đăng nhập để lưu quà
                </AppText>
              </View>
              <Chip
                label="Đăng nhập ›"
                variant="quickPick"
                style={styles.accChip}
                onPress={() => navigation.navigate('Login')}
              />
            </View>
          </Card>
        )}

        <View style={styles.sectionBlock}>
          <AppText variant="micro" color="textMuted" style={styles.sectionLabel}>
            TIỆN ÍCH & DANH MỤC
          </AppText>

          <Card elevated={false} padding={0} style={styles.groupCard}>
            <ListRow
              title="Wishlist của tôi"
              subtitle={`${wishlistCount} món đã lưu`}
              leftSlot={
                <View style={styles.wishIconTile}>
                  <Icon name="heart" size="sm" color="iconBrand" />
                </View>
              }
              rightSlot={
                <Badge
                  label={isPublicWishlist ? 'Công khai' : 'Riêng tư'}
                  tone={isPublicWishlist ? 'success' : 'muted'}
                />
              }
              showChevron
              flush
              onPress={handleOpenWishlist}
            />
            <Divider />
            <ListRow
              title="Người thân & Quà tặng"
              subtitle="Sở thích & quà đã tặng"
              leftIcon="users"
              rightSlot={<Badge label={quotaText} tone="muted" />}
              showChevron
              flush
              onPress={handleOpenRecipients}
            />
            <Divider />
            <ListRow
              title="Lịch sử trò chuyện GiGi"
              subtitle="Xem lại các gợi ý trước đây"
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
              subtitle="Duyệt quà theo dịp & mức giá"
              leftIcon="gift"
              showChevron
              flush
              onPress={() => navigation.navigate('Catalog')}
            />
            <Divider />
            <ListRow
              title="Giao diện theo mùa lễ"
              subtitle="Tự động đổi theo lễ lớn Việt Nam"
              leftSlot={
                <View style={[styles.wishIconTile, themeTileStyle]}>
                  <SvgXml xml={theme.quickIconSvg} width={18} height={18} />
                </View>
              }
              rightSlot={
                <View style={[styles.themeBadge, themeBadgeStyle]}>
                  <AppText variant="micro" color={theme.accent} numberOfLines={1}>
                    {theme.name}
                  </AppText>
                </View>
              }
              showChevron
              flush
              onPress={openPicker}
            />
            {showChangePassword ? (
              <>
                <Divider />
                <ListRow
                  title="Đổi mật khẩu"
                  subtitle="Bảo mật tài khoản của bạn"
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
            subtitle="Quyền riêng tư, điều khoản & chặn"
            leftIcon="info"
            showChevron
            flush
            onPress={() =>
              navigation.navigate('PrivacyTerms', { tab: 'privacy' })
            }
          />
        </Card>

        {user ? (
          <View style={styles.logoutWrap}>
            <Button
              label="Đăng xuất"
              variant="secondary"
              fullWidth
              leftIcon={<Icon name="logout" size="sm" color="textBrand" />}
              style={styles.logoutBtn}
              onPress={() => setShowLogout(true)}
            />
          </View>
        ) : null}
      </ScrollView>

      <ConfirmModal
        visible={showLogout}
        title="Đăng xuất khỏi GiftMatch?"
        message="Dữ liệu người thân và Wishlist của bạn vẫn được giữ nguyên khi đăng nhập lại."
        confirmLabel="Xác nhận đăng xuất"
        cancelLabel="Ở lại ứng dụng"
        stackedActions
        loading={loggingOut}
        iconSlot={<GigiMascot variant="thinking" size={68} />}
        onConfirm={handleLogout}
        onCancel={handleCloseLogout}
      />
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
  headerBlock: {
    gap: spacing[2],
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
  accChip: {
    height: 32,
    paddingHorizontal: spacing[10],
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
  wishIconTile: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeBadge: {
    paddingHorizontal: spacing[8],
    paddingVertical: spacing[2],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  logoutWrap: {
    paddingTop: spacing[4],
  },
  logoutBtn: {
    backgroundColor: colors.errorSoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
});
