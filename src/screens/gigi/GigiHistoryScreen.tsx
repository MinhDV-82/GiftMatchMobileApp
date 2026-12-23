import React, { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Badge,
  Button,
  Card,
  ConfirmModal,
  Icon,
  Icon2D,
  IconButton,
  ScreenContainer,
  SystemState,
} from '@/components';
import { useAuth, useUi } from '@/context';
import { deleteSession, getSessions } from '@/services';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type { MatchingSession, RootStackParamList } from '@/types';
import {
  fmtBudgetShort,
  fmtRelativeDateVi,
  isFailedSessionStatus,
  mapMatchingErrorMsg,
} from '@/utils';

type Props = NativeStackScreenProps<RootStackParamList, 'GigiHistory'>;

export function GigiHistoryScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { requireAuth, showToast } = useUi();

  const [list, setList] = useState<MatchingSession[]>([]);
  const [filterKey, setFilterKey] = useState('ALL');
  const [loading, setLoading] = useState(Boolean(user));
  const [refreshing, setRefreshing] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [delTarget, setDelTarget] = useState<MatchingSession | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchHistory = useCallback(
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
        const res = await getSessions({ userId: user.id, page: 1, limit: 30 });
        setList(res);
      } catch (err) {
        setErrMsg(mapMatchingErrorMsg(err));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user],
  );

  useFocusEffect(
    useCallback(() => {
      fetchHistory(false);
    }, [fetchHistory]),
  );

  const filterTabs = useMemo(() => {
    const seen = new Map<string, string>();
    for (const s of list) {
      const code = (s.relationship ?? '').toUpperCase();
      if (code && !seen.has(code)) {
        seen.set(code, s.relationshipLabel || code);
      }
    }
    return [
      { key: 'ALL', label: `Tất cả (${list.length})` },
      ...Array.from(seen.entries()).map(([k, label]) => ({
        key: k,
        label: `Cho ${label}`,
      })),
    ];
  }, [list]);

  const filteredList = useMemo(() => {
    if (filterKey === 'ALL') {
      return list;
    }
    return list.filter(
      item => (item.relationship ?? '').toUpperCase() === filterKey,
    );
  }, [list, filterKey]);

  const handleConfirmDel = async () => {
    if (!delTarget) {
      return;
    }
    setDeleting(true);
    try {
      await deleteSession(delTarget.id);
      setList(prev => prev.filter(item => item.id !== delTarget.id));
      setDelTarget(null);
      showToast('Đã xóa lịch sử trò chuyện');
    } catch (err) {
      showToast(mapMatchingErrorMsg(err));
    } finally {
      setDeleting(false);
    }
  };

  const renderItem = ({ item }: { item: MatchingSession }) => {
    const relLabel = item.relationshipLabel || item.relationship || 'Người nhận';
    const nameLabel = item.recipientName || relLabel;
    const occLabel = item.occasionLabel || item.occasion || '';
    const budgetShort = fmtBudgetShort(item.budgetMin, item.budgetMax);
    const hasSaved = item.recommendations.some(r => r.isSavedToProfile);
    const failed = isFailedSessionStatus(item.status);
    const badgeLabel = failed
      ? 'Chưa hoàn tất'
      : hasSaved
      ? 'Đã lưu quà'
      : item.recommendations.length > 0
      ? `${item.recommendations.length} gợi ý`
      : `Cho ${relLabel}`;
    const badgeTone = failed ? 'warning' : hasSaved ? 'success' : 'brand';
    const titleParts = [
      occLabel ? `Quà ${occLabel} ${nameLabel}` : `Quà cho ${nameLabel}`,
      budgetShort,
    ].filter(Boolean);
    const quote =
      item.notes ||
      item.prompt ||
      item.recommendations[0]?.reasonSummary ||
      '';
    const thumbs = item.recommendations.slice(0, 3);

    return (
      <Card
        onPress={() =>
          navigation.navigate('GigiResults', {
            sessionId: item.id,
            initialSession: item,
          })
        }
        style={styles.itemCard}
      >
        <View style={styles.topRow}>
          <View style={styles.badgeLine}>
            <Badge label={badgeLabel} tone={badgeTone} />
            <AppText variant="micro" color="textMuted" tabularNums>
              {fmtRelativeDateVi(item.createdAt)}
            </AppText>
          </View>
          <IconButton
            icon="trash"
            size={30}
            accessibilityLabel="Xóa lịch sử trò chuyện"
            onPress={() => setDelTarget(item)}
          />
        </View>

        <AppText variant="bodySemibold" color="textPrimary" numberOfLines={1}>
          {titleParts.join(' · ')}
        </AppText>

        {quote ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            "{quote}"
          </AppText>
        ) : null}

        <View style={styles.bottomRow}>
          <View style={styles.thumbRow}>
            {thumbs.length > 0 ? (
              thumbs.map(rec => (
                <View
                  key={`${rec.productId}-${rec.id ?? 0}`}
                  style={styles.thumbBox}
                >
                  {rec.thumbnailUrl ? (
                    <Image
                      source={{ uri: rec.thumbnailUrl }}
                      style={styles.fillImg}
                    />
                  ) : (
                    <Icon2D name="luuTang" size={24} />
                  )}
                </View>
              ))
            ) : (
              <AppText variant="micro" color="textMuted">
                Chưa có sản phẩm
              </AppText>
            )}
          </View>
          <View style={styles.reopenPill}>
            <AppText variant="caption" color="textPrimary">
              Xem lại →
            </AppText>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <ScreenContainer withBottomTabClearance={false}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate('GigiChat')
          }
          style={styles.backLink}
        >
          <Icon name="back" size={16} color="iconPrimary" />
          <AppText variant="caption" color="textSecondary">
            Chat GiGi
          </AppText>
        </Pressable>
        <AppText
          variant="titleNav"
          color="textPrimary"
          numberOfLines={1}
          style={styles.flex1}
        >
          {`Lịch sử trò chuyện (${list.length})`}
        </AppText>
      </View>

      {user && list.length > 0 ? (
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterRow}
          >
            {filterTabs.map(tab => {
              const active = filterKey === tab.key;
              return (
                <Pressable
                  key={tab.key}
                  accessibilityRole="button"
                  onPress={() => setFilterKey(tab.key)}
                  style={[
                    styles.filterPill,
                    active ? styles.filterPillActive : styles.filterPillIdle,
                  ]}
                >
                  <AppText
                    variant="caption"
                    color={active ? 'textOnPrimary' : 'textSecondary'}
                  >
                    {tab.label}
                  </AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.flex1}>
        {!user ? (
          <View style={styles.bodyPad}>
            <SystemState
              state="empty"
              title="Đăng nhập để xem lịch sử"
              message="Lưu và xem lại các gợi ý đã hỏi GiGi trước đây."
              actionLabel="Đăng nhập"
              onAction={() =>
                requireAuth('Đăng nhập để xem lịch sử trò chuyện GiGi AI.')
              }
            />
          </View>
        ) : loading ? (
          <View style={styles.bodyPad}>
            <SystemState
              state="loading"
              title="Đang tải lịch sử trò chuyện..."
              message="Vui lòng chờ trong giây lát."
            />
          </View>
        ) : errMsg ? (
          <View style={styles.bodyPad}>
            <SystemState
              state="error"
              title="Không tải được lịch sử"
              message={errMsg}
              actionLabel="Thử lại"
              onAction={() => fetchHistory(false)}
            />
          </View>
        ) : filteredList.length === 0 ? (
          <View style={styles.bodyPad}>
            <SystemState
              state="empty"
              title="Chưa có cuộc trò chuyện nào"
              message="Bắt đầu hỏi GiGi để tìm món quà phù hợp nhất."
              actionLabel="Hỏi GiGi ngay"
              onAction={() =>
                navigation.navigate('GigiChat', { resetKey: Date.now() })
              }
            />
          </View>
        ) : (
          <FlatList
            data={filteredList}
            keyExtractor={item => String(item.id)}
            renderItem={renderItem}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => fetchHistory(true)}
                tintColor={colors.primary}
              />
            }
          />
        )}
      </View>

      <View style={styles.footer}>
        <Button
          label="Trò chuyện mới với GiGi"
          variant="primary"
          size="lg"
          fullWidth
          leftIcon={
            <Icon name="sparklesFilled" size="sm" color="iconOnBrand" />
          }
          onPress={() =>
            navigation.navigate('GigiChat', { resetKey: Date.now() })
          }
        />
      </View>

      <ConfirmModal
        visible={delTarget !== null}
        title="Xóa cuộc trò chuyện?"
        message="Bạn có chắc muốn xóa lịch sử gợi ý quà này khỏi danh sách không?"
        confirmLabel="Xóa"
        cancelLabel="Hủy"
        destructive
        loading={deleting}
        onConfirm={handleConfirmDel}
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    paddingHorizontal: spacing.screenMargin,
    paddingVertical: spacing[12],
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: colors.borderSubtle,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[4],
  },
  filterBar: {
    paddingVertical: spacing[8],
  },
  filterRow: {
    paddingHorizontal: spacing.screenMargin,
    gap: spacing[8],
  },
  filterPill: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
  },
  filterPillActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterPillIdle: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSubtle,
  },
  bodyPad: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[16],
  },
  listContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[20],
    gap: spacing[12],
  },
  itemCard: {
    gap: spacing[8],
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[10],
    paddingTop: spacing[4],
  },
  thumbRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[6],
  },
  thumbBox: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fillImg: {
    width: '100%',
    height: '100%',
  },
  reopenPill: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  footer: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[12],
    paddingBottom: spacing[12],
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
  },
});
