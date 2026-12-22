import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import {
  AppText,
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Divider,
  Icon,
  Icon2D,
  ListRow,
  TextLink,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  getBlockedUsers,
  getMyWishlist,
  getRecipients,
} from '@/services';
import {
  setRecipients,
  setWishlistItems,
  setWishlistShare,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import { borderWidth, colors, radius, sizing, spacing } from '@/theme';
import type { RootStackParamList } from '@/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { user, blockedIds, signOut } = useAuth();
  const { showToast } = useUi();

  const recList = useAppSelector(s => s.recipients.list);
  const wishItems = useAppSelector(s => s.wishlist.items);
  const wishShare = useAppSelector(s => s.wishlist.share);

  const [showLogout, setShowLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [remoteBlocked, setRemoteBlocked] = useState<number | null>(null);

  const userId = user?.id ?? null;

  useEffect(() => {
    if (!userId) {
      setRemoteBlocked(null);
      return;
    }

    let active = true;

    async function getData() {
      const [recRes, wishRes, blockRes] = await Promise.allSettled([
        getRecipients(),
        getMyWishlist(),
        getBlockedUsers(),
      ]);

      if (!active) {
        return;
      }

      if (recRes.status === 'fulfilled') {
        dispatch(setRecipients(recRes.value));
      }
      if (wishRes.status === 'fulfilled') {
        dispatch(setWishlistItems(wishRes.value.items));
        dispatch(setWishlistShare(wishRes.value.share));
      }
      if (blockRes.status === 'fulfilled') {
        setRemoteBlocked(blockRes.value.length);
      }
    }

    getData();
    const unsub =
      typeof navigation.addListener === 'function'
        ? navigation.addListener('focus', () => {
            getData();
          })
        : undefined;

    return () => {
      active = false;
      unsub?.();
    };
  }, [dispatch, navigation, userId]);

  const recCount = recList.length;
  const maxQuota = user?.maxRecipientsQuota || 3;
  const wishCount = wishItems.length;
  const shareActive = Boolean(wishShare?.isActive);
  const blockedCount =
    remoteBlocked !== null ? remoteBlocked : blockedIds.length;
  const showChangePw = Boolean(
    user && (!user.provider || user.provider === 'email'),
  );

  const bottomPadStyle: ViewStyle = {
    paddingBottom: Math.max(insets.bottom, spacing[16]) + spacing[24],
  };

  async function handleLogout() {
    if (loggingOut) {
      return;
    }
    setLoggingOut(true);
    try {
      await signOut();
      setShowLogout(false);
      showToast('Đã đăng xuất tài khoản.');
      navigation.navigate('MainTabs', { tab: 'Home' });
    } finally {
      setLoggingOut(false);
    }
  }

  function handleCloseLogout() {
    if (!loggingOut) {
      setShowLogout(false);
    }
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.headerWrap}>
        <TopAppBar
          title="Hồ sơ cá nhân"
          compact
          centerTitle
          onBack={() => navigation.goBack()}
          rightSlot={
            user ? (
              <TextLink
                label="Sửa"
                onPress={() => navigation.navigate('ProfileEdit')}
              />
            ) : undefined
          }
        />
      </View>

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={[styles.content, bottomPadStyle]}
        showsVerticalScrollIndicator={false}
      >
        {!user ? (
          <>
            <Card style={styles.guestCard}>
              <Avatar preset="guest" size={sizing.navGigiOrbSize} />
              <AppText variant="h2Section" color="textPrimary" align="center">
                Bạn đang dùng chế độ Khách
              </AppText>
              <AppText
                variant="bodyCompact"
                color="textSecondary"
                align="center"
              >
                Đăng nhập để lưu hồ sơ người thân và Wishlist của bạn.
              </AppText>
              <Button
                label="Đăng nhập / Đăng ký"
                variant="primary"
                fullWidth
                onPress={() => navigation.navigate('Login')}
              />
            </Card>

            <View style={styles.sectionBlock}>
              <AppText variant="caption" color="textSecondary">
                An toàn & Quyền riêng tư
              </AppText>
              <Card padding={0} style={styles.groupCard}>
                <ListRow
                  title="Chính sách & Điều khoản"
                  leftIcon="info"
                  showChevron
                  flush
                  onPress={() =>
                    navigation.navigate('PrivacyTerms', { tab: 'privacy' })
                  }
                />
              </Card>
            </View>
          </>
        ) : (
          <>
            <Card style={styles.profileCard}>
              <Avatar
                name={user.fullName ?? undefined}
                uri={user.avatarUrl ?? undefined}
                size="lg"
                badgeText="✓"
              />
              <View style={styles.profileInfo}>
                <AppText
                  variant="h2Section"
                  color="textPrimary"
                  numberOfLines={1}
                >
                  {user.fullName || 'Thành viên GiftMatch'}
                </AppText>
                <AppText
                  variant="bodyCompact"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  {user.email || 'Tài khoản GiftMatch'}
                </AppText>
                <View style={styles.badgeWrap}>
                  <Badge label="Thành viên GiftMatch" tone="muted" />
                </View>
              </View>
            </Card>

            <View style={styles.statsRow}>
              <Card
                padding={spacing[12]}
                style={styles.kpiCard}
                onPress={() =>
                  navigation.navigate('MainTabs', { tab: 'Recipients' })
                }
              >
                <View style={styles.kpiIconTile}>
                  <Icon name="users" size="sm" color="textBrand" />
                </View>
                <View style={styles.kpiInfo}>
                  <AppText
                    variant="titleCard"
                    color="textPrimary"
                    tabularNums
                    numberOfLines={1}
                  >
                    {recCount}/{maxQuota}
                  </AppText>
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    numberOfLines={1}
                  >
                    Người thân
                  </AppText>
                </View>
                <Icon name="chevronRight" size="xs" color="textMuted" />
              </Card>

              <Card
                padding={spacing[12]}
                style={styles.kpiCard}
                onPress={() => navigation.navigate('WishlistManage')}
              >
                <View style={styles.kpiIconTile}>
                  <Icon name="heart" size="sm" color="textBrand" />
                </View>
                <View style={styles.kpiInfo}>
                  <AppText
                    variant="titleCard"
                    color="textPrimary"
                    tabularNums
                    numberOfLines={1}
                  >
                    {wishCount} món
                  </AppText>
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    numberOfLines={1}
                  >
                    Wishlist
                  </AppText>
                </View>
                <Icon name="chevronRight" size="xs" color="textMuted" />
              </Card>
            </View>

            <View style={styles.sectionBlock}>
              <AppText variant="caption" color="textSecondary">
                Tài khoản
              </AppText>
              <Card padding={0} style={styles.groupCard}>
                <ListRow
                  title="Chỉnh sửa thông tin"
                  leftIcon="edit"
                  showChevron
                  flush
                  onPress={() => navigation.navigate('ProfileEdit')}
                />
                {showChangePw ? (
                  <>
                    <Divider />
                    <ListRow
                      title="Đổi mật khẩu"
                      leftIcon="info"
                      showChevron
                      flush
                      onPress={() => navigation.navigate('ChangePassword')}
                    />
                  </>
                ) : null}
                <Divider />
                <ListRow
                  title="Wishlist của tôi"
                  leftIcon="heart"
                  rightSlot={
                    <Badge
                      label={shareActive ? 'Đang bật' : 'Riêng tư'}
                      tone={shareActive ? 'success' : 'muted'}
                    />
                  }
                  showChevron
                  flush
                  onPress={() => navigation.navigate('WishlistManage')}
                />
                <Divider />
                <ListRow
                  title="Lịch sử trò chuyện GiGi"
                  leftIcon="sparkles"
                  showChevron
                  flush
                  onPress={() => navigation.navigate('GigiHistory')}
                />
              </Card>
            </View>

            <View style={styles.sectionBlock}>
              <AppText variant="caption" color="textSecondary">
                An toàn & Quyền riêng tư
              </AppText>
              <Card padding={0} style={styles.groupCard}>
                <ListRow
                  title="Chính sách & Điều khoản"
                  leftIcon="info"
                  showChevron
                  flush
                  onPress={() =>
                    navigation.navigate('PrivacyTerms', { tab: 'privacy' })
                  }
                />
                <Divider />
                <ListRow
                  title="Người dùng đã chặn"
                  leftIcon="ban"
                  rightSlot={
                    blockedCount > 0 ? (
                      <Badge label={String(blockedCount)} tone="muted" />
                    ) : undefined
                  }
                  showChevron
                  flush
                  onPress={() => navigation.navigate('BlockedUsers')}
                />
                <Divider />
                <ListRow
                  title="Xóa tài khoản vĩnh viễn"
                  variant="danger"
                  leftIcon="trash"
                  showChevron
                  flush
                  onPress={() => navigation.navigate('DeleteAccount')}
                />
              </Card>
            </View>

            <View style={styles.logoutWrap}>
              <Button
                label="Đăng xuất"
                variant="secondary"
                fullWidth
                onPress={() => setShowLogout(true)}
              />
            </View>
          </>
        )}
      </ScrollView>

      <ConfirmModal
        visible={showLogout}
        title="Đăng xuất khỏi GiftMatch?"
        message="Dữ liệu người thân và Wishlist của bạn vẫn được giữ nguyên khi đăng nhập lại."
        confirmLabel="Xác nhận đăng xuất"
        cancelLabel="Ở lại ứng dụng"
        stackedActions
        loading={loggingOut}
        iconSlot={
          <View style={styles.mascotCircle}>
            <Icon2D name="gigiMascot" size="mdPlus" />
          </View>
        }
        onConfirm={handleLogout}
        onCancel={handleCloseLogout}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  flex1: {
    flex: 1,
  },
  headerWrap: {
    paddingHorizontal: spacing.screenMargin,
  },
  content: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    gap: spacing[16],
  },
  guestCard: {
    alignItems: 'center',
    gap: spacing[12],
    paddingVertical: spacing[24],
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[14],
  },
  profileInfo: {
    flex: 1,
    gap: spacing[4],
  },
  badgeWrap: {
    marginTop: spacing[2],
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing[10],
  },
  kpiCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  kpiIconTile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiInfo: {
    flex: 1,
    gap: spacing[2],
  },
  sectionBlock: {
    gap: spacing[8],
  },
  groupCard: {
    overflow: 'hidden',
  },
  logoutWrap: {
    paddingTop: spacing[4],
  },
  mascotCircle: {
    width: sizing.navGigiOrbSize,
    height: sizing.navGigiOrbSize,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
