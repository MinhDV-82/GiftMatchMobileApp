import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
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
  Badge,
  Card,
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
import { borderWidth, colors, radius, shadows, spacing } from '@/theme';
import type { MatchingRec, MatchingSession, RootStackParamList } from '@/types';
import {
  buildSessionPayload,
  fmtBudgetShort,
  fmtVnd,
  isFailedSessionStatus,
  mapMatchingErrorMsg,
} from '@/utils';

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
      setErrMsg(mapMatchingErrorMsg(err));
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
  const budgetLabel = fmtBudgetShort(session?.budgetMin, session?.budgetMax);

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
      showToast(mapMatchingErrorMsg(err));
    } finally {
      setSavingId(null);
    }
  };

  const handleShowMore = () => {
    setVisibleCount(recs.length);
  };

  const handleAdjustBudget = async (dir: 'lower' | 'higher') => {
    if (!session || refining) {
      return;
    }
    if (!user) {
      requireAuth('Đăng nhập để tinh chỉnh gợi ý bằng GiGi AI.');
      return;
    }
    const curMax = session.budgetMax ?? 800000;
    const nextMin = dir === 'lower' ? 50000 : curMax;
    const nextMax =
      dir === 'lower'
        ? Math.max(100000, Math.round(curMax * 0.65))
        : Math.min(10000000, Math.round(curMax * 1.8));
    setRefining(true);
    try {
      const fresh = await createSession(
        buildSessionPayload({
          userId: user.id,
          recipientId: session.recipientId,
          recipientName: session.recipientName,
          relationship: session.relationship ?? 'FRIEND',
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
      );
      setSession(fresh);
      setRecs(fresh.recommendations);
      setVisibleCount(3);
      showToast(
        dir === 'lower'
          ? 'Đã tìm thêm lựa chọn tiết kiệm hơn'
          : 'Đã tìm thêm lựa chọn cao cấp hơn',
      );
    } catch (err) {
      showToast(mapMatchingErrorMsg(err));
    } finally {
      setRefining(false);
    }
  };

  const handleRefineSend = async (customText?: string) => {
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
    setRefining(true);
    try {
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
      const fresh = await createSession(
        buildSessionPayload({
          userId: user.id,
          recipientId: c?.recipientId ?? session.recipientId,
          recipientName: c?.recipientName ?? session.recipientName,
          relationship: (c?.relationship ?? session.relationship ?? 'FRIEND').toUpperCase(),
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
              : session.budgetMin ?? 50000,
          budgetMax:
            typeof c?.budgetMax === 'number'
              ? c.budgetMax
              : session.budgetMax ?? 800000,
        }),
      );
      setSession(fresh);
      setRecs(fresh.recommendations);
      setVisibleCount(3);
      showToast('GiGi đã cập nhật gợi ý mới');
    } catch (err) {
      showToast(mapMatchingErrorMsg(err));
    } finally {
      setRefining(false);
    }
  };

  const displayedRecs = recs.slice(0, visibleCount);
  const topOne = displayedRecs.length > 0 ? displayedRecs[0] : null;
  const restRecs = displayedRecs.length > 1 ? displayedRecs.slice(1) : [];
  const remainingCount = Math.max(0, recs.length - visibleCount);
  const canShowMore = remainingCount > 0;
  const failed = isFailedSessionStatus(session?.status);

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
                <View style={styles.topOneCard}>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => handleOpenDetail(topOne)}
                    style={styles.topOneBody}
                  >
                    <View style={styles.topOneThumb}>
                      {topOne.thumbnailUrl ? (
                        <Image
                          source={{ uri: topOne.thumbnailUrl }}
                          style={styles.fillImg}
                        />
                      ) : (
                        <Icon2D name="luuTang" size="md" />
                      )}
                    </View>
                    <View style={styles.recInfo}>
                      <AppText
                        variant="titleCard"
                        color="textPrimary"
                        numberOfLines={2}
                      >
                        {topOne.productName}
                      </AppText>
                      <View style={styles.priceLine}>
                        <AppText
                          variant="bodySemibold"
                          color="textBrand"
                          tabularNums
                        >
                          {fmtVnd(topOne.price)}
                        </AppText>
                        {topOne.merchantSource ? (
                          <Badge label={topOne.merchantSource} tone="muted" />
                        ) : null}
                      </View>
                      {topOne.reasonSummary ? (
                        <AppText
                          variant="caption"
                          color="textSecondary"
                          numberOfLines={2}
                        >
                          {topOne.reasonSummary}
                        </AppText>
                      ) : null}
                    </View>
                  </Pressable>

                  <View style={styles.otherActions}>
                    <IconButton
                      icon={
                        savedIds.has(topOne.productId) ? 'heartFilled' : 'heart'
                      }
                      active={savedIds.has(topOne.productId)}
                      size={34}
                      disabled={savingId === topOne.productId}
                      accessibilityLabel="Lưu quà yêu thích"
                      onPress={() => handleToggleSave(topOne)}
                    />
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleOpenDetail(topOne)}
                      style={styles.detailSoftBtn}
                    >
                      <AppText variant="caption" color="textBrand">
                        Xem chi tiết ›
                      </AppText>
                    </Pressable>
                  </View>
                </View>
              ) : null}

              {restRecs.map((rec, idx) => {
                const isSaved = savedIds.has(rec.productId);
                return (
                  <Card
                    key={`${rec.productId}-${rec.id ?? idx}`}
                    padding={spacing[12]}
                    style={styles.otherCard}
                  >
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => handleOpenDetail(rec)}
                      style={styles.otherBody}
                    >
                      <View style={styles.otherThumb}>
                        {rec.thumbnailUrl ? (
                          <Image
                            source={{ uri: rec.thumbnailUrl }}
                            style={styles.fillImg}
                          />
                        ) : (
                          <Icon2D name="luuTang" size="sm" />
                        )}
                      </View>
                      <View style={styles.recInfo}>
                        <AppText
                          variant="bodySemibold"
                          color="textPrimary"
                          numberOfLines={2}
                        >
                          {rec.productName}
                        </AppText>
                        <AppText
                          variant="bodyCompactMedium"
                          color="textPrimary"
                          tabularNums
                        >
                          {fmtVnd(rec.price)}
                        </AppText>
                        {rec.reasonSummary ? (
                          <AppText
                            variant="micro"
                            color="textSecondary"
                            numberOfLines={2}
                          >
                            {rec.reasonSummary}
                          </AppText>
                        ) : null}
                      </View>
                    </Pressable>

                    <View style={styles.otherActions}>
                      <IconButton
                        icon={isSaved ? 'heartFilled' : 'heart'}
                        active={isSaved}
                        size={34}
                        disabled={savingId === rec.productId}
                        accessibilityLabel="Lưu quà yêu thích"
                        onPress={() => handleToggleSave(rec)}
                      />
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => handleOpenDetail(rec)}
                        style={styles.detailSoftBtn}
                      >
                        <AppText variant="caption" color="textBrand">
                          Xem chi tiết ›
                        </AppText>
                      </Pressable>
                    </View>
                  </Card>
                );
              })}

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
  topOneCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.card,
    borderWidth: 1.5,
    borderColor: colors.borderPrimary,
    padding: spacing[14],
    gap: spacing[12],
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 16,
    elevation: 8,
  },
  topOneBody: {
    flexDirection: 'row',
    gap: spacing[12],
  },
  topOneThumb: {
    width: 84,
    height: 84,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surfaceSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otherCard: {
    gap: spacing[10],
    ...shadows.card,
  },
  otherBody: {
    flexDirection: 'row',
    gap: spacing[10],
  },
  otherThumb: {
    width: 66,
    height: 66,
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
  recInfo: {
    flex: 1,
    gap: spacing[4],
  },
  priceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  otherActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing[8],
  },
  detailSoftBtn: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[8],
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderBrandSoft,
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
