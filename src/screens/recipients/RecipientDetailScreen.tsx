import React, { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Badge,
  BottomSheet,
  Button,
  Card,
  Chip,
  ConfirmModal,
  FormScreenTemplate,
  Icon,
  IconButton,
  Input,
  RecipientCard,
  SystemState,
  TextArea,
} from '@/components';
import { useUi } from '@/context';
import {
  deleteRecipient,
  getRecipient,
  getRecipientGifts,
  markGiftGifted,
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
  tabularNums,
  typography,
} from '@/theme';
import type { Recipient, RecipientGift, RootStackParamList } from '@/types';
import { calcCrmPct, fmtVnd, parseApiErr } from '@/utils';
import {
  birthdayText,
  budgetText,
  dateText,
  fullName,
  readDate,
  readPrice,
  relationName,
  sizeText,
  todayIso,
} from './recipientFormat';
import {
  Art,
  RecipientAvatar,
  Tag,
  styles as common,
} from './RecipientParts';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipientDetail'>;
const filters = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'SAVED', label: 'Dự định tặng' },
  { key: 'GIFTED', label: 'Đã tặng' },
] as const;

function Profile({ item }: { item: Recipient }) {
  const pct = item.completenessScore ?? calcCrmPct(item);
  const age = item.ageGroup?.toLowerCase();
  const range =
    age === 'under_18'
      ? 'Dưới 18'
      : age === 'over_60'
      ? 'Trên 60'
      : age?.replace('_', '–');
  const birthday = birthdayText(item);
  const info = [
    birthday ? 'Sinh nhật ' + birthday : '',
    range ? range + ' tuổi' : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const stats = [
    ['Ngân sách', budgetText(item)],
    ['Kích cỡ', sizeText(item.sizes)],
    ['Hồ sơ', pct === 100 ? 'Đầy đủ' : 'Chưa đủ'],
  ];
  return (
    <RecipientCard
      name={fullName(item)}
      upcomingText={info}
      avatarSlot={<RecipientAvatar relation={item.relationship} detail />}
      rightSlot={<Badge label={`✓ ${pct}%`} style={common.badge} />}
      style={styles.profile}
    >
      <Card subtle padding={spacing[8]} style={styles.stats}>
        {stats.map(([label, value], i) => (
          <View key={label} style={[styles.stat, i === 1 && styles.middle]}>
            <AppText variant="tabLabel" color="textSecondary">
              {label}
            </AppText>
            <AppText variant="caption" align="center" tabularNums>
              {value || '—'}
            </AppText>
          </View>
        ))}
      </Card>
      {item.interestSlugs?.length ? (
        <View style={common.tags}>
          <AppText variant="micro" color="textSecondary">
            Thích:
          </AppText>
          {item.interestSlugs.map(val => (
            <Tag key={val} value={val} />
          ))}
        </View>
      ) : null}
      {item.avoidSlugs?.length || item.avoidNotes ? (
        <View style={common.tags}>
          <AppText variant="micro" color="textSecondary">
            Kỵ:
          </AppText>
          {item.avoidSlugs?.map(val => (
            <Tag key={val} value={val} avoid />
          ))}
          {item.avoidNotes ? (
            <AppText variant="caption">{item.avoidNotes}</AppText>
          ) : null}
        </View>
      ) : null}
      {item.notes ? (
        <AppText variant="caption" color="textSecondary">
          {item.notes}
        </AppText>
      ) : null}
    </RecipientCard>
  );
}

function GiftImage({ gift, small }: { gift: RecipientGift; small?: boolean }) {
  const [failed, setFailed] = useState(false);
  const style = small ? styles.smallImage : styles.image;
  return gift.thumbnailUrl && !failed ? (
    <Image
      source={{ uri: gift.thumbnailUrl }}
      style={style}
      onError={() => setFailed(true)}
    />
  ) : (
    <View style={[style, baseStyles.center, styles.muted]}>
      <Icon name="gift" color="iconBrand" />
    </View>
  );
}

interface GiftSheetProps {
  gift: RecipientGift;
  item: Recipient;
  onClose: () => void;
  onSaved: (gift: RecipientGift) => void;
}

function GiftSheet({ gift, item, onClose, onSaved }: GiftSheetProps) {
  const [date, setDate] = useState(dateText(todayIso()));
  const [price, setPrice] = useState(fmtVnd(gift.price));
  const [note, setNote] = useState(
    [gift.occasion, gift.notes].filter(Boolean).join(' — '),
  );
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const close = () => {
    if (!busy) onClose();
  };
  async function save() {
    const giftedDate = readDate(date);
    const amount = readPrice(price);
    if (!giftedDate)
      return setErr(
        'Nhập ngày tặng hợp lệ theo DD/MM/YYYY, không sau hôm nay.',
      );
    if (price.trim() && amount === null)
      return setErr('Giá thực trả phải là số tiền hợp lệ.');
    const parts = note.trim().split(/\s+[—–-]\s+/);
    const hasOccasion = parts.length > 1 && parts[0].length <= 50;
    const occasion = hasOccasion
      ? parts.shift()
      : note.trim() === gift.occasion
      ? gift.occasion
      : undefined;
    const notes = parts.join(' — ').trim();
    setBusy(true);
    setErr('');
    try {
      const updated = await markGiftGifted(item.id, gift.id, {
        giftedDate,
        price: amount ?? undefined,
        occasion,
        notes: notes && notes !== occasion ? notes : undefined,
      });
      onSaved(updated);
    } catch (e) {
      setBusy(false);
      setErr(parseApiErr(e).message);
    }
  }
  return (
    <BottomSheet
      visible
      avoidKeyboard
      title="Xác nhận đã tặng quà"
      onClose={close}
      style={common.sheet}
      closeSlot={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng"
          style={common.close}
          onPress={close}
        >
          <Art name="close" />
        </Pressable>
      }
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.sheetBody}
      >
        <Card padding={spacing[10]} style={styles.giftRow}>
          <GiftImage gift={gift} small />
          <View style={baseStyles.flex1}>
            <AppText variant="bodySemibold">{gift.productName}</AppText>
            <AppText variant="caption" color="textSecondary">
              Người nhận: {fullName(item)}
            </AppText>
          </View>
        </Card>
        <View style={common.fields}>
          <Input
            compact
            required
            containerStyle={baseStyles.flex1}
            fieldStyle={common.field}
            label="Ngày tặng"
            placeholder="DD/MM/YYYY"
            value={date}
            onChangeText={setDate}
            maxLength={10}
            style={tabularNums}
          />
          <Input
            compact
            containerStyle={baseStyles.flex1}
            fieldStyle={common.field}
            label="Giá thực trả (VNĐ)"
            value={price}
            selectTextOnFocus
            onChangeText={setPrice}
            keyboardType="number-pad"
            style={[typography.bodySemibold, tabularNums]}
          />
        </View>
        <TextArea
          label={'Dịp tặng & Cảm nhận của ' + relationName(item.relationship)}
          value={note}
          onChangeText={setNote}
          placeholder="Sinh nhật — Cảm nhận khi nhận quà"
          fieldStyle={common.field}
          style={typography.bodyCompact}
          minHeight={componentTokens.recipient.noteHeight}
          maxLength={500}
        />
        <Card subtle padding={spacing[8]} style={styles.hint}>
          <AppText variant="tabLabel" color="textSecondary" align="center">
            GiGi sẽ ghi nhớ để không gợi ý trùng món này vào dịp sau.
          </AppText>
        </Card>
        {err ? (
          <AppText variant="caption" color="textError">
            {err}
          </AppText>
        ) : null}
      </ScrollView>
      <Button
        label="Lưu đã tặng"
        size="lg"
        loading={busy}
        onPress={save}
        style={common.action}
      />
    </BottomSheet>
  );
}

export function RecipientDetailScreen({ navigation, route }: Props) {
  const { recipientId } = route.params;
  const { openGigi, showToast } = useUi();
  const dispatch = useAppDispatch();
  const recList = useAppSelector(s => s.recipients.list);
  const [item, setItem] = useState<Recipient>();
  const [gifts, setGifts] = useState<RecipientGift[]>([]);
  const [selected, setSelected] = useState<RecipientGift>();
  const [filter, setFilter] = useState<'ALL' | RecipientGift['status']>('ALL');
  const [err, setErr] = useState('');
  const [retry, setRetry] = useState(0);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const focused = useIsFocused();
  useEffect(() => {
    if (!focused) return;
    let active = true;
    setErr('');
    Promise.all([getRecipient(recipientId), getRecipientGifts(recipientId)])
      .then(([profile, list]) => {
        if (active) {
          setItem(profile);
          setGifts(list);
        }
      })
      .catch(e => {
        if (active) setErr(parseApiErr(e).message);
      });
    return () => {
      active = false;
    };
  }, [recipientId, focused, retry]);

  const rel = item ? relationName(item.relationship) : '';
  const filtered = gifts.filter(g => filter === 'ALL' || g.status === filter);
  function handleSaved(updated: RecipientGift) {
    setGifts(prev => prev.map(g => (g.id === updated.id ? updated : g)));
    setSelected(undefined);
    if (filter === 'SAVED') setFilter('GIFTED');
    showToast('Đã lưu vào lịch sử tặng quà.');
  }

  async function handleDelete() {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteRecipient(recipientId);
      dispatch(setRecipients(recList.filter(r => r.id !== recipientId)));
      setConfirmDel(false);
      showToast('Đã xóa hồ sơ người thân.');
      if (navigation.canGoBack()) {
        navigation.goBack();
      } else {
        navigation.replace('MainTabs', { tab: 'Recipients' });
      }
    } catch (e) {
      setConfirmDel(false);
      showToast(parseApiErr(e).message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <FormScreenTemplate
      title={rel ? 'Hồ sơ của ' + rel : 'Hồ sơ người thân'}
      onBack={navigation.goBack}
      rightSlot={
        item ? (
          <View style={styles.headerActions}>
            <IconButton
              icon="edit"
              size={34}
              accessibilityLabel="Sửa hồ sơ người thân"
              disabled={deleting}
              onPress={() =>
                navigation.navigate('RecipientForm', { recipientId })
              }
            />
            <IconButton
              icon="trash"
              size={34}
              iconColor="textError"
              accessibilityLabel="Xóa hồ sơ người thân"
              disabled={deleting}
              onPress={() => setConfirmDel(true)}
            />
          </View>
        ) : null
      }
      style={styles.screen}
      contentContainerStyle={common.content}
      footer={
        item ? (
          <Button
            size="lg"
            style={common.action}
            label={`Nhờ GiGi tìm quà cho ${rel} →`}
            leftIcon={<Art name="gigi" />}
            onPress={() =>
              openGigi({
                recipientId,
                initialPrompt: 'Tìm quà cho ' + fullName(item),
              })
            }
          />
        ) : null
      }
    >
      {err ? (
        <SystemState
          state="error"
          title="Không thể tải hồ sơ"
          message={err}
          actionLabel="Thử lại"
          onAction={() => setRetry(n => n + 1)}
        />
      ) : !item ? (
        <SystemState state="loading" title="Đang tải hồ sơ…" />
      ) : (
        <>
          <Profile item={item} />
          <View style={baseStyles.rowBetween}>
            <AppText variant="bodySemibold" tabularNums>
              Quà tặng đã lưu ({gifts.length})
            </AppText>
            <AppText variant="tabLabel" color="textSecondary">
              Tránh trùng quà cũ
            </AppText>
          </View>
          <View style={styles.filters}>
            {filters.map(f => {
              const count =
                f.key === 'ALL'
                  ? gifts.length
                  : gifts.filter(g => g.status === f.key).length;
              const active = filter === f.key;
              return (
                <Chip
                  key={f.key}
                  label={`${f.label} (${count})`}
                  variant="criteria"
                  selected={active}
                  textVariant="tabLabel"
                  textColor={active ? 'textBrand' : 'textSecondary'}
                  style={[common.chip, active && common.active]}
                  onPress={() => setFilter(f.key)}
                />
              );
            })}
          </View>
          {!filtered.length ? (
            <SystemState
              state="empty"
              title={
                gifts.length
                  ? 'Chưa có quà trong mục này'
                  : 'Chưa lưu món quà nào'
              }
              actionLabel="Xem kho quà"
              onAction={() => navigation.navigate('Catalog')}
            />
          ) : null}
          {filtered.map(g => {
            const saved = g.status === 'SAVED';
            const score = g.matchScore;
            return (
              <Card
                key={g.id}
                padding={spacing[10]}
                style={styles.gift}
              >
                <Pressable
                  accessibilityRole="button"
                  onPress={() =>
                    navigation.navigate('ProductDetail', {
                      productId: g.productId,
                      recipientId,
                      recipientName: item.name,
                      matchScore: score ?? undefined,
                    })
                  }
                  style={styles.giftRow}
                >
                  <GiftImage gift={g} />
                  <View style={styles.giftText}>
                    <View style={styles.giftTop}>
                      <Badge
                        tone={saved ? 'brand' : 'muted'}
                        style={common.badge}
                        label={
                          saved
                            ? 'Dự định tặng'
                            : '✓ Đã tặng · ' + dateText(g.giftedDate)
                        }
                      />
                      {saved && score != null ? (
                        <AppText
                          variant="tabLabel"
                          color="textSecondary"
                          tabularNums
                        >
                          {Math.round(score <= 10 ? score * 10 : score)}% Hợp
                        </AppText>
                      ) : null}
                      {!saved ? (
                        <AppText
                          variant="caption"
                          tabularNums
                          style={styles.price}
                        >
                          {fmtVnd(g.price)}
                        </AppText>
                      ) : null}
                    </View>
                    <AppText variant="bodySemibold">{g.productName}</AppText>
                    {saved ? (
                      <AppText variant="caption" tabularNums>
                        {fmtVnd(g.price)}
                      </AppText>
                    ) : g.notes || g.occasion ? (
                      <AppText variant="tabLabel" color="textSecondary">
                        {g.notes || g.occasion}
                      </AppText>
                    ) : null}
                  </View>
                </Pressable>
                {saved ? (
                  <Button
                    label={'Đánh dấu đã tặng cho ' + rel}
                    variant="outline"
                    size="sm"
                    style={styles.mark}
                    leftIcon={<Art name="check" />}
                    onPress={() => setSelected(g)}
                  />
                ) : null}
              </Card>
            );
          })}
        </>
      )}
      {selected && item ? (
        <GiftSheet
          item={item}
          gift={selected}
          onClose={() => setSelected(undefined)}
          onSaved={handleSaved}
        />
      ) : null}
      <ConfirmModal
        visible={confirmDel}
        title="Xóa hồ sơ?"
        message="Hồ sơ và lịch sử quà tặng sẽ bị xóa. Bạn không thể hoàn tác thao tác này."
        destructive
        confirmLabel="Xóa hồ sơ"
        loading={deleting}
        onCancel={() => {
          if (!deleting) setConfirmDel(false);
        }}
        onConfirm={handleDelete}
      />
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.canvas },
  muted: { backgroundColor: colors.surfaceSubtle },
  headerActions: {
    ...baseStyles.row,
    gap: spacing[6],
  },
  profile: { padding: spacing[14], gap: spacing[10] },
  stats: { ...baseStyles.row, borderRadius: radius.md },
  stat: { ...baseStyles.center, flex: 1, gap: spacing[2] },
  middle: {
    borderLeftWidth: borderWidth.hairline,
    borderRightWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  filters: { ...common.tags, gap: spacing[6] },
  gift: { gap: spacing[8], borderRadius: componentTokens.recipient.addRadius },
  giftRow: { ...baseStyles.row, gap: spacing[10] },
  image: {
    width: icon2dSize.lg,
    height: icon2dSize.lg,
    borderRadius: componentTokens.recipient.inputRadius,
  },
  smallImage: {
    width: sizing.controlMd,
    height: sizing.controlMd,
    borderRadius: radius.sm,
  },
  giftText: { flex: 1, gap: spacing[2] },
  giftTop: { ...common.tags, gap: spacing[6] },
  price: { marginLeft: 'auto' },
  mark: {
    height: sizing.touchTarget,
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
    borderRadius: componentTokens.recipient.inputRadius,
  },
  sheetBody: { gap: spacing[12] },
  hint: { borderRadius: radius.sm },
});
