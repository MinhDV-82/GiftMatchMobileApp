import React, { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  AppText,
  Badge,
  Button,
  Card,
  Chip,
  FormScreenTemplate,
  Icon,
  RecipientCard,
  SystemState,
} from '@/components';
import { useUi } from '@/context';
import { getRecipient, getRecipientGifts } from '@/services';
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
import type { Recipient, RecipientGift, RootStackParamList } from '@/types';
import { calcCrmPct, fmtVnd, parseApiErr } from '@/utils';
import {
  birthdayText,
  budgetText,
  dateText,
  fullName,
  relationName,
  sizeText,
} from './recipientFormat';
import {
  Art,
  BackLink,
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
      elevated={false}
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

export function RecipientDetailScreen({ navigation, route }: Props) {
  const { recipientId } = route.params;
  const { openGigi } = useUi();
  const [item, setItem] = useState<Recipient>();
  const [gifts, setGifts] = useState<RecipientGift[]>([]);
  const [filter, setFilter] = useState<'ALL' | RecipientGift['status']>('ALL');
  const [err, setErr] = useState('');
  const [retry, setRetry] = useState(0);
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

  return (
    <FormScreenTemplate
      title={rel ? 'Hồ sơ của ' + rel : 'Hồ sơ người thân'}
      leftSlot={<BackLink label="Người thân" onPress={navigation.goBack} />}
      rightSlot={
        item ? (
          <Button
            size="sm"
            variant="outline"
            label="Sửa"
            leftIcon={<Art name="edit" />}
            style={styles.edit}
            onPress={() =>
              navigation.navigate('RecipientForm', { recipientId })
            }
          />
        ) : null
      }
      style={styles.muted}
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
                elevated={false}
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
              </Card>
            );
          })}
        </>
      )}
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  muted: { backgroundColor: colors.surfaceSubtle },
  edit: {
    height: sizing.touchTarget,
    borderRadius: radius.pill,
    paddingHorizontal: spacing[12],
    gap: spacing[4],
    borderColor: colors.borderSubtle,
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
});
