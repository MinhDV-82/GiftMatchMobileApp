import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  AppText,
  Badge,
  Button,
  Card,
  RecipientCard,
  ScreenContainer,
  SearchBar,
  SystemState,
  TopAppBar,
} from '@/components';
import { useAuth, useUi } from '@/context';
import {
  getRecipientGifts,
  getRecipients,
  getUpcomingEvents,
} from '@/services';
import { setRecipients, useAppDispatch, useAppSelector } from '@/store';
import {
  baseStyles,
  borderWidth,
  colors,
  componentTokens,
  icon2dSize,
  radius,
  sizing,
  spacing,
} from '@/theme';
import type { EventItem, RootStackParamList } from '@/types';
import { calcCrmPct, parseApiErr } from '@/utils';
import { fullName, slug, tagName, upcoming } from './recipientFormat';
import {
  Art,
  QuotaModal,
  RecipientAvatar,
  Tag,
  styles as common,
} from './RecipientParts';

export function RecipientsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { requireAuth, showToast } = useUi();
  const dispatch = useAppDispatch();
  const list = useAppSelector(s => s.recipients.list);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [events, setEvents] = useState<EventItem[]>([]);
  const [kw, setKw] = useState('');
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [warning, setWarning] = useState('');
  const [retry, setRetry] = useState(0);
  const [limitOpen, setLimitOpen] = useState(false);
  const limit = user?.maxRecipientsQuota ?? 3;
  const userId = user?.id;

  const focused = useIsFocused();
  useEffect(() => {
    if (!userId || !focused) return;
    let active = true;
    setErr('');
    setWarning('');
    setLoading(true);
    getUpcomingEvents(userId)
      .then(res => {
        if (active) setEvents(res);
      })
      .catch(e => {
        if (active) setWarning(parseApiErr(e).message);
      });
    getRecipients()
      .then(res => {
        if (!active) return;
        dispatch(setRecipients(res));
        setLoading(false);
        setCounts({});
        res.forEach(item => {
          getRecipientGifts(item.id)
            .then(gifts => {
              if (active)
                setCounts(prev => ({ ...prev, [item.id]: gifts.length }));
            })
            .catch(e => {
              if (active) setWarning(parseApiErr(e).message);
            });
        });
      })
      .catch(e => {
        if (active) {
          setErr(parseApiErr(e).message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch, userId, focused, retry]);

  function add() {
    if (!requireAuth('Đăng nhập để lưu hồ sơ người thân.')) return;
    if (list.length >= limit) setLimitOpen(true);
    else navigation.navigate('RecipientForm');
  }

  const key = slug(kw);
  const filtered = list.filter(item =>
    [fullName(item), ...(item.interestSlugs ?? []).map(tagName)].some(val =>
      slug(val).includes(key),
    ),
  );
  const reload = () => setRetry(n => n + 1);

  return (
    <ScreenContainer style={styles.screen}>
      <TopAppBar
        compact
        titleVariant="h2Section"
        title="Người thân"
        subtitle="Lưu sở thích & ngày quan trọng"
        style={styles.header}
        rightSlot={
          <Button
            label="Thêm mới"
            size="sm"
            variant="secondary"
            leftIcon={<Art name="add" />}
            onPress={add}
            disabled={!!user && loading}
            style={styles.add}
          />
        }
      />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {!user ? (
          <SystemState
            state="empty"
            title="Lưu hồ sơ người thân"
            message="Đăng nhập để lưu sở thích và xem lịch sử quà đã tặng."
            actionLabel="Đăng nhập"
            onAction={() => navigation.navigate('Login')}
          />
        ) : err ? (
          <SystemState
            state="error"
            title="Không thể tải hồ sơ"
            message={err}
            actionLabel="Thử lại"
            onAction={reload}
          />
        ) : loading && !list.length ? (
          <SystemState state="loading" title="Đang tải hồ sơ…" />
        ) : (
          <>
            <Card elevated={false} padding={spacing[12]} style={styles.summary}>
              <View style={baseStyles.rowBetween}>
                <AppText variant="caption" tabularNums>
                  Đã lưu {list.length}/{limit} người thân
                </AppText>
                <Badge
                  label={
                    list.length >= limit
                      ? 'Đã đủ hồ sơ'
                      : `Còn ${limit - list.length} chỗ`
                  }
                  style={common.badge}
                />
              </View>
              <View style={styles.segments}>
                {Array.from({ length: limit }, (_, i) => (
                  <View
                    key={i}
                    style={[styles.segment, i < list.length && styles.filled]}
                  />
                ))}
              </View>
              <SearchBar
                compact
                value={kw}
                onChangeText={setKw}
                placeholder="Tìm tên hoặc sở thích..."
                searchIcon={<Art name="search" />}
                style={styles.search}
              />
            </Card>
            {warning ? (
              <AppText variant="caption" color="textError" onPress={reload}>
                {warning} · Thử lại
              </AppText>
            ) : null}
            {filtered.map(item => {
              const percent = item.completenessScore ?? calcCrmPct(item);
              const likes = item.interestSlugs?.slice(0, 2) ?? [];
              const avoid = item.avoidSlugs?.[0];
              const count = counts[item.id];
              return (
                <RecipientCard
                  key={item.id}
                  name={fullName(item)}
                  elevated={false}
                  upcomingText={upcoming(item, events)}
                  avatarSlot={<RecipientAvatar relation={item.relationship} />}
                  rightSlot={
                    <Badge
                      tone="muted"
                      label={
                        percent === 100
                          ? 'Đã hoàn thiện'
                          : `Đã điền ${percent}%`
                      }
                      style={common.badge}
                    />
                  }
                  style={styles.person}
                  onPress={() =>
                    navigation.navigate('RecipientDetail', {
                      recipientId: item.id,
                    })
                  }
                >
                  {likes.length || avoid || percent < 100 ? (
                    <View style={common.tags}>
                      {likes.map(t => (
                        <Tag key={t} value={t} />
                      ))}
                      {avoid ? <Tag value={avoid} avoid /> : null}
                      {percent < 100 ? (
                        <Badge
                          label="Còn thiếu thông tin"
                          style={common.badge}
                        />
                      ) : null}
                    </View>
                  ) : null}
                  {count > 0 ? (
                    <View style={styles.footer}>
                      <AppText variant="caption" color="textSecondary">
                        Đã lưu{' '}
                        <AppText variant="caption" tabularNums>
                          {count} món quà
                        </AppText>
                      </AppText>
                      <AppText variant="caption" color="textBrand">
                        Xem hồ sơ →
                      </AppText>
                    </View>
                  ) : null}
                </RecipientCard>
              );
            })}
            {key && !filtered.length ? (
              <SystemState
                state="empty"
                title="Không tìm thấy người thân"
                actionLabel="Xóa tìm kiếm"
                onAction={() => setKw('')}
              />
            ) : null}
            {list.length < limit ? (
              <Card elevated={false} onPress={add} style={styles.newCard}>
                <View style={styles.plus}>
                  <Art name="plus" />
                </View>
                <View style={baseStyles.flex1}>
                  <AppText variant="caption">
                    Thêm người thân thứ {list.length + 1}
                  </AppText>
                  <AppText variant="tabLabel" color="textSecondary">
                    Lưu sở thích và ngày sinh
                  </AppText>
                </View>
                <Art name="next" />
              </Card>
            ) : null}
          </>
        )}
      </ScrollView>
      {limitOpen ? (
        <QuotaModal
          limit={limit}
          onClose={() => setLimitOpen(false)}
          onManage={() => {
            setKw('');
            setLimitOpen(false);
            showToast('Chọn một hồ sơ rồi nhấn Sửa để cập nhật hoặc xóa.');
          }}
        />
      ) : null}
    </ScreenContainer>
  );
}

const dims = componentTokens.recipient;
const styles = StyleSheet.create({
  screen: {
    paddingHorizontal: spacing.screenMargin,
    backgroundColor: colors.surfaceSubtle,
  },
  header: { paddingTop: spacing[4], paddingBottom: spacing[6] },
  content: { ...common.content, paddingBottom: spacing[24] },
  add: {
    height: sizing.touchTarget,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    borderColor: colors.primary,
    gap: spacing[4],
  },
  summary: { gap: spacing[8] },
  segments: { ...baseStyles.row, gap: spacing[6] },
  segment: {
    flex: 1,
    height: spacing[6],
    borderRadius: radius.pill,
    backgroundColor: colors.borderSubtle,
  },
  filled: { backgroundColor: colors.primary },
  search: {
    height: dims.searchHeight,
    borderRadius: dims.inputRadius,
    backgroundColor: colors.surfaceSubtle,
    paddingLeft: spacing[12],
  },
  person: {
    padding: spacing[12],
    gap: spacing[8],
    borderRadius: dims.cardRadius,
  },
  footer: {
    ...baseStyles.rowBetween,
    borderTopWidth: borderWidth.hairline,
    borderTopColor: colors.surfaceMuted,
    paddingTop: spacing[8],
  },
  newCard: {
    ...baseStyles.row,
    gap: spacing[10],
    minHeight: icon2dSize.lg,
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
    borderRadius: dims.addRadius,
    borderStyle: 'dashed',
    borderColor: colors.borderControl,
  },
  plus: {
    ...baseStyles.center,
    width: dims.addSize,
    height: dims.addSize,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
});
