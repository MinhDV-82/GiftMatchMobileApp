import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AiChatComposer,
  AppText,
  Icon2D,
  IconButton,
  ScreenContainer,
  SystemState,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  addWishlistItem,
  createSession,
  getMyWishlist,
  getSessionDetail,
  parseIntent,
  removeWishlistItem,
  saveProduct,
} from '@/services';
import { setWishlistItems, useAppDispatch, useAppSelector } from '@/store';
import { borderWidth, colors, radius, spacing } from '@/theme';
import type {
  CreateSessionPayload,
  MatchingRec,
  MatchingSession,
  RootStackParamList,
} from '@/types';
import { parseApiErr } from '@/utils';
import {
  buildSessionPayload,
  DEFAULT_BUDGET_MAX,
  DEFAULT_BUDGET_MIN,
  fmtBudget,
  isFailedStatus,
} from './gigiHelpers';
import { GigiResultCard } from './GigiResultCard';

type Props = NativeStackScreenProps<RootStackParamList, 'GigiResults'>;

export function GigiResultsScreen({ navigation, route }: Props) {
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const { requireAuth, showToast } = useUi();
  const wishlistItems = useAppSelector(s => s.wishlist.items);

  const initialSession = route.params.initialSession ?? null;
  const [session, setSession] = useState<MatchingSession | null>(
    initialSession,
  );
  const [recs, setRecs] = useState<MatchingRec[]>(
    initialSession?.recommendations ?? [],
  );
  const [visibleCount, setVisibleCount] = useState(3);
  const [loading, setLoading] = useState(!initialSession);
  const [refining, setRefining] = useState(false);
  const [errMsg, setErrMsg] = useState('');
  const [refineText, setRefineText] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const savedIds = useMemo(
    () => new Set(wishlistItems.map(item => item.productId)),
    [wishlistItems],
  );

  const loadSession = useCallback(async () => {
    setLoading(true);
    setErrMsg('');
    try {
      const data = await getSessionDetail(route.params.sessionId);
      setSession(data);
      setRecs(data.recommendations ?? []);
      setVisibleCount(3);
    } catch (err) {
      setErrMsg(parseApiErr(err).message);
    } finally {
      setLoading(false);
    }
  }, [route.params.sessionId]);

  useEffect(() => {
    if (!initialSession) {
      loadSession();
    }
  }, [initialSession, loadSession]);

  useEffect(() => {
    if (!user) {
      return;
    }
    let active = true;
    getMyWishlist()
      .then(res => {
        if (active && Array.isArray(res.items)) {
          dispatch(setWishlistItems(res.items));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, dispatch]);

  const targetName =
    session?.recipientName ||
    session?.relationshipLabel ||
    session?.relationship ||
    'Người nhận';
  const occasionLabel = session?.occasionLabel || session?.occasion || '';
  const budgetLabel = fmtBudget(session?.budgetMin, session?.budgetMax);

  const subtitle = [targetName, occasionLabel, budgetLabel]
    .filter(Boolean)
    .join(' · ');

  const handleOpenDetail = (rec: MatchingRec) => {
    navigation.navigate('ProductDetail', {
      productId: rec.productId,
      matchScore: rec.matchScore,
      recipientId: session?.recipientId ?? undefined,
      recipientName: session?.recipientName ?? undefined,
      occasion: occasionLabel || undefined,
    });
  };

  const handleToggleSave = async (rec: MatchingRec) => {
    if (!requireAuth('Đăng nhập để lưu món quà tặng người thân.')) {
      return;
    }
    const isSaved = savedIds.has(rec.productId);
    setSavingId(rec.productId);
    try {
      if (isSaved) {
        await removeWishlistItem(rec.productId);
        dispatch(
          setWishlistItems(
            wishlistItems.filter(item => item.productId !== rec.productId),
          ),
        );
        showToast('Đã bỏ lưu món quà');
      } else {
        const added = await addWishlistItem(rec.productId);
        dispatch(setWishlistItems([added, ...wishlistItems]));
        if (user && session?.recipientId) {
          await saveProduct({
            userId: user.id,
            recipientId: session.recipientId,
            productId: rec.productId,
            sessionId: String(session.id),
            ...(rec.id !== undefined ? { recommendationId: rec.id } : {}),
            productName: rec.productName,
            price: rec.price,
            matchScore: rec.matchScore,
          });
        }
        showToast(`Đã lưu tặng ${targetName}`);
      }
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setSavingId(null);
    }
  };

  const handleShowMore = () => {
    setVisibleCount(recs.length);
  };

  const runSession = async (
    task: () => Promise<CreateSessionPayload>,
    toastMsg: string,
  ) => {
    setRefining(true);
    try {
      const payload = await task();
      const fresh = await createSession(payload);
      setSession(fresh);
      setRecs(fresh.recommendations);
      setVisibleCount(3);
      showToast(toastMsg);
    } catch (err) {
      showToast(parseApiErr(err).message);
    } finally {
      setRefining(false);
    }
  };

  const handleAdjustBudget = (dir: 'lower' | 'higher') => {
    if (!session || refining) {
      return;
    }
    if (!user) {
      requireAuth('Đăng nhập để tinh chỉnh gợi ý bằng GiGi AI.');
      return;
    }
    const curMax = session.budgetMax ?? DEFAULT_BUDGET_MAX;
    const nextMin = dir === 'lower' ? DEFAULT_BUDGET_MIN : curMax;
    const nextMax =
      dir === 'lower'
        ? Math.max(100000, Math.round(curMax * 0.65))
        : Math.min(10000000, Math.round(curMax * 1.8));
    runSession(
      async () =>
        buildSessionPayload({
          userId: user.id,
          recipientId: session.recipientId,
          recipientName: session.recipientName,
          relationship: session.relationship,
          occasionSlug: session.occasionSlug,
          meaningSlugs: session.meaningSlugs,
          interestSlugs: session.interestSlugs,
          avoidSlugs: session.avoidSlugs,
          avoidNotes: session.avoidNotes,
          notes:
            dir === 'lower'
              ? 'Gợi ý món tiết kiệm hơn'
              : 'Gợi ý món cao cấp hơn',
          budgetMin: nextMin,
          budgetMax: nextMax,
        }),
      dir === 'lower'
        ? 'Đã tìm thêm lựa chọn tiết kiệm hơn'
        : 'Đã tìm thêm lựa chọn cao cấp hơn',
    );
  };

  const handleRefineSend = (customText?: string) => {
    const text = (customText ?? refineText).trim();
    if (!text || !session) {
      return;
    }
    if (!user) {
      requireAuth('Đăng nhập để tinh chỉnh gợi ý bằng GiGi AI.');
      return;
    }
    if (!customText) {
      setRefineText('');
    }
    runSession(async () => {
      const parsed = await parseIntent(text, {
        userId: user.id,
        currentCriteria: {
          recipientId: session.recipientId ?? undefined,
          recipientName: session.recipientName ?? undefined,
          relationship: session.relationship ?? undefined,
          occasion: occasionLabel || undefined,
          budgetMin: session.budgetMin ?? undefined,
          budgetMax: session.budgetMax ?? undefined,
          interests: session.interestSlugs,
          avoidNotes: session.avoidNotes ?? undefined,
        },
      });
      const c = parsed.extractedCriteria;
      return buildSessionPayload({
        userId: user.id,
        recipientId: c?.recipientId ?? session.recipientId,
        recipientName: c?.recipientName ?? session.recipientName,
        relationship: (
          c?.relationship ??
          session.relationship ??
          'FRIEND'
        ).toUpperCase(),
        occasionSlug: c?.occasionSlug ?? session.occasionSlug,
        meaningSlugs: c?.meaningSlugs?.length
          ? c.meaningSlugs
          : session.meaningSlugs,
        interestSlugs: c?.interestSlugs?.length
          ? c.interestSlugs
          : session.interestSlugs,
        avoidSlugs: c?.avoidSlugs?.length ? c.avoidSlugs : session.avoidSlugs,
        avoidNotes: c?.avoidNotes ?? session.avoidNotes,
        notes: text,
        budgetMin:
          typeof c?.budgetMin === 'number'
            ? c.budgetMin
            : session.budgetMin ?? DEFAULT_BUDGET_MIN,
        budgetMax:
          typeof c?.budgetMax === 'number'
            ? c.budgetMax
            : session.budgetMax ?? DEFAULT_BUDGET_MAX,
      });
    }, 'GiGi đã cập nhật gợi ý mới');
  };

  const displayedRecs = recs.slice(0, visibleCount);
  const topOne = displayedRecs.length > 0 ? displayedRecs[0] : null;
  const restRecs = displayedRecs.length > 1 ? displayedRecs.slice(1) : [];
  const remainingCount = Math.max(0, recs.length - visibleCount);
  const canShowMore = remainingCount > 0;
  const failed = isFailedStatus(session?.status);

  return (
    <ScreenContainer withBottomTabClearance={false}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex1}
      >
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {navigation.canGoBack() ? (
              <IconButton
                icon="back"
                size={34}
                accessibilityLabel="Quay lại"
                onPress={navigation.goBack}
              />
            ) : null}
            <Icon2D name="gigiMascot" size={32} />
            <View style={styles.headerText}>
              <AppText variant="titleNav" color="textPrimary" numberOfLines={1}>
                Gợi ý từ GiGi
              </AppText>
              {subtitle ? (
                <AppText
                  variant="micro"
                  color="textSecondary"
                  numberOfLines={1}
                >
                  {subtitle}
                </AppText>
              ) : null}
            </View>
          </View>
          <IconButton
            icon="clock"
            size={34}
            accessibilityLabel="Lịch sử trò chuyện"
            onPress={() => navigation.navigate('GigiHistory')}
          />
        </View>

        <ScrollView
          style={styles.flex1}
          contentContainerStyle={styles.feedContent}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <SystemState
              state="loading"
              title="Đang chọn món quà phù hợp..."
              message="Vui lòng chờ trong giây lát."
            />
          ) : errMsg && recs.length === 0 ? (
            <SystemState
              state="error"
              title="Không tải được gợi ý"
              message={errMsg}
              actionLabel="Thử lại"
              onAction={loadSession}
            />
          ) : failed || recs.length === 0 ? (
            <SystemState
              state="empty"
              title="Chưa tìm thấy món quà phù hợp"
              message={
                session?.errorReason ??
                'Bạn thử mở rộng ngân sách hoặc nhắn GiGi điều chỉnh tiêu chí nhé.'
              }
              actionLabel="Thử tiêu chí khác"
              onAction={() => navigation.goBack()}
            />
          ) : (
            <View style={styles.listGap}>
              {refining ? (
                <View style={styles.refineRow}>
                  <ActivityIndicator size="small" color={colors.primary} />
                  <AppText variant="caption" color="textSecondary">
                    Đang cập nhật gợi ý mới...
                  </AppText>
                </View>
              ) : null}

              {topOne ? (
                <GigiResultCard
                  item={topOne}
                  featured
                  isSaved={savedIds.has(topOne.productId)}
                  saving={savingId === topOne.productId}
                  onPress={() => handleOpenDetail(topOne)}
                  onToggleSave={() => handleToggleSave(topOne)}
                />
              ) : null}

              {restRecs.map((rec, idx) => (
                <GigiResultCard
                  key={`${rec.productId}-${rec.id ?? idx}`}
                  item={rec}
                  isSaved={savedIds.has(rec.productId)}
                  saving={savingId === rec.productId}
                  onPress={() => handleOpenDetail(rec)}
                  onToggleSave={() => handleToggleSave(rec)}
                />
              ))}

              <View style={styles.moreRow}>
                {canShowMore ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={handleShowMore}
                    style={styles.moreBtn}
                  >
                    <AppText variant="caption" color="textBrand">
                      {`Xem thêm ${remainingCount} sản phẩm`}
                    </AppText>
                  </Pressable>
                ) : null}
                {visibleCount > 3 ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => setVisibleCount(3)}
                    style={styles.collapseBtn}
                  >
                    <AppText variant="caption" color="textSecondary">
                      Thu gọn
                    </AppText>
                  </Pressable>
                ) : null}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.dock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.quickRow}
          >
            <Pressable
              accessibilityRole="button"
              disabled={refining}
              onPress={() => handleAdjustBudget('lower')}
              style={styles.quickChip}
            >
              <AppText variant="caption" color="textPrimary">
                Rẻ hơn
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={refining}
              onPress={() => handleAdjustBudget('higher')}
              style={styles.quickChip}
            >
              <AppText variant="caption" color="textPrimary">
                Cao cấp hơn
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={refining}
              onPress={() =>
                handleRefineSend('Gợi ý hướng quà mới độc đáo hơn')
              }
              style={styles.quickChip}
            >
              <AppText variant="caption" color="textPrimary">
                Đổi hướng khác
              </AppText>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                navigation.navigate('GigiChat', { resetKey: Date.now() })
              }
              style={styles.quickChip}
            >
              <AppText variant="caption" color="textPrimary">
                Đổi người nhận
              </AppText>
            </Pressable>
          </ScrollView>

          <AiChatComposer
            value={refineText}
            onChangeText={setRefineText}
            onSend={handleRefineSend}
            placeholder="Nhắn GiGi tinh chỉnh thêm..."
            disabled={refining || loading}
          />
        </View>
      </KeyboardAvoidingView>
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
    justifyContent: 'space-between',
    paddingHorizontal: spacing.screenMargin,
    paddingVertical: spacing[10],
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: colors.borderSubtle,
    gap: spacing[8],
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  headerText: {
    flex: 1,
  },
  feedContent: {
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[14],
    paddingBottom: spacing[20],
  },
  listGap: {
    gap: spacing[14],
  },
  refineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  moreRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing[8],
    paddingTop: spacing[2],
  },
  moreBtn: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
  },
  collapseBtn: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  dock: {
    backgroundColor: colors.surface,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.borderSubtle,
    paddingHorizontal: spacing.screenMargin,
    paddingTop: spacing[10],
    paddingBottom: spacing[12],
    gap: spacing[8],
  },
  quickRow: {
    gap: spacing[8],
  },
  quickChip: {
    paddingHorizontal: spacing[12],
    paddingVertical: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
});
