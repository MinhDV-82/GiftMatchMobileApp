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
import {
  AppText,
  Avatar,
  Button,
  Card,
  ConfirmModal,
  Divider,
  GigiMascot,
  Icon,
  ListRow,
  type MainTabKey,
} from '@/components';
import { useAuth, useTheme, useUi } from '@/context';
import { getMyWishlist } from '@/services';
import {
  setWishlistItems,
  setWishlistShare,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, sizing, spacing } from '@/theme';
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
  const { openPicker } = useTheme();
  const { requireAuth, openGigi, showToast } = useUi();

  const wishlistItems = useAppSelector(s => s.wishlist.items);

  const [refreshing, setRefreshing] = useState(false);
  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const userId = user?.id ?? 0;

  const getData = useCallback(
    async (isRefresh = false) => {
      if (userId <= 0) {
        setRefreshing(false);
        return;
      }
      if (isRefresh) {
        setRefreshing(true);
      }
      try {
        const wlRes = await getMyWishlist();
        if (wlRes) {
          dispatch(
            setWishlistItems(Array.isArray(wlRes.items) ? wlRes.items : []),
          );
          dispatch(setWishlistShare(wlRes.share ?? null));
        }
      } catch {
        // Keep cached wishlist state when refresh fails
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
  const showChangePassword = Boolean(
    user && (!user.provider || user.provider === 'email'),
  );

  const scrollBottomStyle: ViewStyle = {
    paddingBottom: insets.bottom + sizing.tabBarHeight + spacing[32],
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
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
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

        <Card padding={0} style={styles.groupCard}>
          <ListRow
            title={user?.fullName || 'Thành viên GiftMatch'}
            subtitle={user?.email || 'Tài khoản GiftMatch'}
            leftSlot={
              <Avatar
                name={user?.fullName ?? undefined}
                uri={user?.avatarUrl ?? undefined}
                size="md"
              />
            }
            showChevron
            flush
            onPress={() => navigation.navigate('Profile')}
          />
        </Card>

        <View style={styles.sectionBlock}>
          <AppText
            variant="micro"
            color="textMuted"
            style={styles.sectionLabel}
          >
            TIỆN ÍCH & DANH MỤC
          </AppText>

          <Card padding={0} style={styles.groupCard}>
            <ListRow
              title="Wishlist của tôi"
              subtitle={`${wishlistCount} món đã lưu`}
              leftIcon="heart"
              showChevron
              flush
              onPress={handleOpenWishlist}
            />
            <Divider />
            <ListRow
              title="Người nhận & Quà tặng"
              subtitle="Sở thích & quà đã tặng"
              leftIcon="users"
              showChevron
              flush
              onPress={handleOpenRecipients}
            />
            <Divider />
            <ListRow
              title="Lịch sử trò chuyện GiGi"
              subtitle="Xem lại các gợi ý trước đây"
              leftIcon="sparkles"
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
              leftIcon="palette"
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
                  leftIcon="lock"
                  showChevron
                  flush
                  onPress={handleOpenChangePw}
                />
              </>
            ) : null}
            <Divider />
            <ListRow
              title="Chính sách bảo mật & An toàn"
              subtitle="Quyền riêng tư & điều khoản sử dụng"
              leftIcon="shield"
              showChevron
              flush
              onPress={() =>
                navigation.navigate('PrivacyTerms', { tab: 'privacy' })
              }
            />
          </Card>
        </View>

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
        message="Dữ liệu người nhận và Wishlist của bạn vẫn được giữ nguyên khi đăng nhập lại."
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
  sectionBlock: {
    gap: spacing[8],
  },
  sectionLabel: {
    paddingHorizontal: spacing[4],
  },
  groupCard: {
    overflow: 'hidden',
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
