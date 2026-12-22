import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  AppText,
  Avatar,
  Button,
  Card,
  ConfirmModal,
  Icon,
  InlineAlert,
  SystemState,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { getBlockedUsers, unblockUser } from '@/services';
import { colors, spacing } from '@/theme';
import type { BlockedUser, RootStackParamList } from '@/types';
import { fmtDateVi, parseApiErr } from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'BlockedUsers'>;

export function BlockedUsersScreen({ navigation }: Props) {
  const { user, removeBlockedId } = useAuth();
  const { showToast } = useUi();
  const [list, setList] = useState<BlockedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [err, setErr] = useState('');
  const [selected, setSelected] = useState<BlockedUser | null>(null);
  const [saving, setSaving] = useState(false);

  const getData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setErr('');
    try {
      const res = await getBlockedUsers();
      setList(res);
    } catch (e) {
      setErr(parseApiErr(e).message);
    } finally {
      if (isRefresh) {
        setRefreshing(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      getData(false);
    }
  }, [user, getData]);

  const handleUnblock = async () => {
    if (!selected || saving) {
      return;
    }
    setSaving(true);
    try {
      await unblockUser(selected.blockedUserId);
      await removeBlockedId(selected.blockedUserId);
      setList(prev =>
        prev.filter(item => item.blockedUserId !== selected.blockedUserId),
      );
      setSelected(null);
      showToast('Đã bỏ chặn người dùng.');
    } catch (e) {
      const msg = parseApiErr(e).message;
      setErr(msg);
      setSelected(null);
      showToast(msg);
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.headerWrap}>
          <TopAppBar
            title="Người dùng đã chặn"
            compact
            centerTitle
            onBack={() => navigation.goBack()}
          />
        </View>
        <View style={styles.guestBody}>
          <SystemState
            state="empty"
            title="Cần đăng nhập"
            message="Đăng nhập tài khoản GiftMatch để xem và quản lý danh sách người dùng bạn đã chặn."
            actionLabel="Đăng nhập ngay"
            onAction={() => navigation.navigate('Login')}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.safe}>
      <View style={styles.headerWrap}>
        <TopAppBar
          title="Người dùng đã chặn"
          compact
          centerTitle
          onBack={() => navigation.goBack()}
        />
      </View>

      <ScrollView
        style={styles.flex1}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => getData(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        <Card muted elevated={false}>
          <AppText variant="bodyCompact" color="textSecondary">
            Các tài khoản dưới đây đã bị ẩn toàn bộ Wishlist công khai và nội
            dung chia sẻ khỏi ứng dụng của bạn.
          </AppText>
        </Card>

        {err && list.length > 0 ? (
          <InlineAlert tone="error" message={err} />
        ) : null}

        {loading && list.length === 0 ? (
          <SystemState
            state="loading"
            title="Đang tải danh sách"
            message="Đang đồng bộ danh sách người dùng đã chặn..."
          />
        ) : err && list.length === 0 ? (
          <SystemState
            state="error"
            title="Không thể tải danh sách"
            message={err}
            actionLabel="Thử lại"
            onAction={() => getData(false)}
          />
        ) : list.length === 0 ? (
          <SystemState
            state="empty"
            title="Chưa chặn người dùng nào"
            message="Khi bạn chặn ai đó, toàn bộ Wishlist công khai và nội dung liên quan của họ sẽ được ẩn tại đây."
          />
        ) : (
          <View style={styles.listWrap}>
            {list.map(item => {
              const dateTxt = fmtDateVi(item.createdAt);
              const subTxt = `Đã chặn ${dateTxt || 'gần đây'}${
                item.reason ? ` · Lý do: ${item.reason}` : ''
              }`;
              return (
                <Card key={item.id} elevated={false} style={styles.userCard}>
                  <View style={styles.userRow}>
                    <Avatar name={item.blockedUserName} size="md" />
                    <View style={styles.userInfo}>
                      <AppText
                        variant="bodySemibold"
                        color="textPrimary"
                        numberOfLines={1}
                      >
                        {item.blockedUserName}
                      </AppText>
                      <AppText
                        variant="caption"
                        color="textSecondary"
                        tabularNums
                        numberOfLines={2}
                      >
                        {subTxt}
                      </AppText>
                    </View>
                    <Button
                      label="Bỏ chặn"
                      variant="outline"
                      size="sm"
                      onPress={() => setSelected(item)}
                    />
                  </View>
                </Card>
              );
            })}
          </View>
        )}

        <Card elevated={false} style={styles.safetyCard}>
          <View style={styles.safetyHeader}>
            <Icon name="alertTriangle" size="sm" color="textError" />
            <AppText
              variant="titleCard"
              color="textError"
              style={styles.flex1}
            >
              Hỗ trợ an toàn cộng đồng ({'<'} 24h)
            </AppText>
          </View>
          <AppText variant="bodyCompact" color="textPrimary">
            Nếu phát hiện hành vi quấy rối hoặc nội dung vi phạm nghiêm trọng,
            hãy liên hệ support@giftmatch.vn — phản hồi trong 24 giờ.
          </AppText>
        </Card>
      </ScrollView>

      <ConfirmModal
        visible={selected !== null}
        title="Bỏ chặn người dùng?"
        message={
          selected
            ? `Nội dung công khai của ${selected.blockedUserName} có thể hiển thị lại với bạn.`
            : ''
        }
        confirmLabel="Bỏ chặn"
        cancelLabel="Giữ nguyên"
        loading={saving}
        onConfirm={handleUnblock}
        onCancel={() => {
          if (!saving) {
            setSelected(null);
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  safe: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  headerWrap: {
    paddingHorizontal: spacing.screenMargin,
  },
  guestBody: {
    flex: 1,
    justifyContent: 'center',
  },
  scrollBody: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[10],
    paddingBottom: spacing[32],
    gap: spacing[14],
  },
  listWrap: {
    gap: spacing[10],
  },
  userCard: {
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  userInfo: {
    flex: 1,
    gap: spacing[4],
  },
  safetyCard: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderError,
    gap: spacing[8],
    marginTop: spacing[4],
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
});
