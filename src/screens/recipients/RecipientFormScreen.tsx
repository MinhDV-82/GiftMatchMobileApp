import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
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
  Input,
  LunarDatePicker,
  SystemState,
  TextLink,
  ToggleSwitch,
  type LunarDateValue,
} from '@/components';
import { useUi } from '@/context';
import {
  createRecipient,
  deleteRecipient,
  getRecipient,
  updateRecipient,
} from '@/services';
import { setRecipients, useAppDispatch, useAppSelector } from '@/store';
import {
  baseStyles,
  borderWidth,
  colors,
  componentTokens,
  defaultHitSlop,
  radius,
  spacing,
  tabularNums,
  typography,
} from '@/theme';
import type { Recipient, RootStackParamList } from '@/types';
import { calcCrmPct, parseApiErr } from '@/utils';
import {
  ageGroup,
  budgetText,
  dateText,
  pad,
  readBudget,
  readDate,
  readRelation,
  relationName,
  relations,
  slug,
  todayIso,
} from './recipientFormat';
import { Art, Tag, styles as common } from './RecipientParts';

type Props = NativeStackScreenProps<RootStackParamList, 'RecipientForm'>;

function RelationField({
  value,
  error,
  onChange,
}: {
  value: string;
  error?: string;
  onChange: (val: string) => void;
}) {
  const [customs, setCustoms] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const activeLabel = relationName(value);

  useEffect(() => {
    if (!value) return;
    const label = relationName(value);
    if (relations.some(r => r.label === label)) return;
    setCustoms(prev =>
      prev.some(c => slug(relationName(c)) === slug(label))
        ? prev
        : [...prev, value],
    );
  }, [value]);

  const extra =
    value &&
    !relations.some(r => r.label === activeLabel) &&
    !customs.some(c => slug(relationName(c)) === slug(activeLabel))
      ? [...customs, value]
      : customs;

  function add() {
    const next = readRelation(val);
    if (!next) return setErr('Vui lòng nhập mối quan hệ.');
    const label = relationName(next);
    const existing = extra.find(c => slug(relationName(c)) === slug(label));
    if (existing) {
      onChange(existing);
      setOpen(false);
      return;
    }
    if (!relations.some(r => r.label === label)) {
      setCustoms(prev => [...prev, next]);
    }
    onChange(next);
    setOpen(false);
  }

  return (
    <View style={styles.group}>
      <AppText variant="caption">
        Mối quan hệ{' '}
        <AppText color="primary" variant="caption">
          *
        </AppText>
      </AppText>
      <View style={styles.row}>
        {relations.map(r => {
          const active = activeLabel === r.label;
          return (
            <Chip
              key={r.key}
              label={(active ? '✓ ' : '') + r.label}
              selected={active}
              textVariant="caption"
              textColor={active ? 'textBrand' : 'textSecondary'}
              style={[common.chip, active && common.active]}
              onPress={() => onChange(r.key)}
            />
          );
        })}
        {extra.map(item => {
          const label = relationName(item);
          const active = Boolean(value) && slug(activeLabel) === slug(label);
          return (
            <Chip
              key={item}
              label={(active ? '✓ ' : '') + label}
              selected={active}
              textVariant="caption"
              textColor={active ? 'textBrand' : 'textSecondary'}
              style={[common.chip, active && common.active]}
              onPress={() => onChange(item)}
            />
          );
        })}
        <Chip
          label="+ Thêm"
          variant="addAction"
          textVariant="caption"
          textColor="textSecondary"
          style={[common.chip, common.avoid]}
          onPress={() => {
            setErr('');
            setVal('');
            setOpen(true);
          }}
        />
      </View>
      {error ? (
        <AppText color="textError" variant="caption">
          {error}
        </AppText>
      ) : null}
      {open ? (
        <BottomSheet
          visible
          avoidKeyboard
          title="Thêm mối quan hệ"
          onClose={() => setOpen(false)}
        >
          <Input
            autoFocus
            compact
            fieldStyle={common.field}
            accessibilityLabel="Mối quan hệ"
            value={val}
            onChangeText={text => {
              setVal(text);
              if (err) setErr('');
            }}
            error={err}
            placeholder="Ví dụ, Vợ chồng, Em gái, Đồng nghiệp"
            maxLength={50}
            returnKeyType="done"
            onSubmitEditing={add}
          />
          <Button label="Thêm" onPress={add} style={common.action} />
        </BottomSheet>
      ) : null}
    </View>
  );
}

function TagField({
  avoid = false,
  list,
  other,
  onChange,
}: {
  avoid?: boolean;
  list: string[];
  other: string[];
  onChange: (list: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [val, setVal] = useState('');
  const [err, setErr] = useState('');
  const label = avoid ? 'Không thích / Kiêng kỵ' : 'Sở thích';
  function add() {
    const key = slug(val);
    if (!key) return setErr('Vui lòng nhập nội dung.');
    if (list.includes(key) || other.includes(key))
      return setErr('Nội dung này đã có trong hồ sơ.');
    onChange([...list, key]);
    setOpen(false);
  }
  return (
    <View style={styles.group}>
      <AppText variant="caption">{label}</AppText>
      <View style={styles.row}>
        {list.map(t => (
          <Tag
            key={t}
            value={t}
            avoid={avoid}
            onPress={() => onChange(list.filter(v => v !== t))}
          />
        ))}
        {list.length < 30 ? (
          <Chip
            label="+ Thêm"
            variant="addAction"
            textVariant="tabLabel"
            textColor="textSecondary"
            style={[common.editTag, common.avoid]}
            onPress={() => {
              setErr('');
              setVal('');
              setOpen(true);
            }}
          />
        ) : null}
      </View>
      {open ? (
        <BottomSheet
          visible
          avoidKeyboard
          title={label}
          onClose={() => setOpen(false)}
        >
          <Input
            autoFocus
            compact
            fieldStyle={common.field}
            accessibilityLabel={label}
            value={val}
            onChangeText={setVal}
            error={err}
            placeholder={avoid ? 'Ví dụ, rượu mạnh' : 'Ví dụ, trà Ô Long'}
            maxLength={120}
            onSubmitEditing={add}
          />
          <Button label="Thêm" onPress={add} style={common.action} />
        </BottomSheet>
      ) : null}
    </View>
  );
}

export function RecipientFormScreen({ navigation, route }: Props) {
  const id = route.params?.recipientId;
  const { showToast } = useUi();
  const list = useAppSelector(s => s.recipients.list);
  const dispatch = useAppDispatch();
  const [original, setOriginal] = useState<Recipient>();
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [date, setDate] = useState('');
  const [lunar, setLunar] = useState(false);
  const [likes, setLikes] = useState<string[]>([]);
  const [avoid, setAvoid] = useState<string[]>([]);
  const [budget, setBudget] = useState('');
  const [notes, setNotes] = useState('');
  const [picker, setPicker] = useState<LunarDateValue>();
  const [err, setErr] = useState('');
  const [loadErr, setLoadErr] = useState('');
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoadErr('');
    getRecipient(id)
      .then(item => {
        if (!active) return;
        setOriginal(item);
        setName(item.name);
        setRelation(item.relationship);
        setDate(dateText(item.birthday));
        setLunar(!!item.isLunarBirthDate);
        setLikes(item.interestSlugs ?? []);
        setAvoid(item.avoidSlugs ?? []);
        setBudget(budgetText(item));
        setNotes(item.notes ?? '');
      })
      .catch(e => {
        if (active) setLoadErr(parseApiErr(e).message);
      });
    return () => {
      active = false;
    };
  }, [id, retry]);

  const birthday = readDate(date);
  const dateError =
    date.trim() && (!birthday || (lunar && Number(birthday.slice(-2)) > 30))
      ? 'Ngày sinh không hợp lệ.'
      : '';
  const amounts =
    original && budget === budgetText(original)
      ? { budgetMin: original.budgetMin, budgetMax: original.budgetMax }
      : readBudget(budget);
  const group =
    original && original.birthday === birthday
      ? original.ageGroup
      : ageGroup(birthday);
  const data = {
    name: name.trim(),
    relationship: relation,
    birthday,
    isLunarBirthDate: !!birthday && lunar,
    ageGroup: group,
    interestSlugs: likes,
    avoidSlugs: avoid,
    ...amounts,
    notes: notes.trim() || null,
  };
  const percent = calcCrmPct(data);
  const progress = { width: `${percent}%` as const };
  const loading = !!id && !original;

  function openCalendar() {
    const [year, month, day] = (birthday ?? todayIso()).split('-').map(Number);
    setPicker({
      day: lunar ? Math.min(day, 30) : day,
      month,
      year,
      mode: lunar ? 'lunar' : 'solar',
    });
  }

  async function save() {
    setTried(true);
    setErr('');
    if (!data.name || !relation || dateError || !amounts || busy) return;
    setBusy(true);
    try {
      const saved = id
        ? await updateRecipient(id, data)
        : await createRecipient(data);
      const next = list.some(r => r.id === saved.id)
        ? list.map(r => (r.id === saved.id ? saved : r))
        : [...list, saved];
      dispatch(setRecipients(next));
      showToast('Đã lưu hồ sơ người thân.');
      navigation.goBack();
    } catch (e) {
      setErr(parseApiErr(e).message);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!id || busy) return;
    setBusy(true);
    try {
      await deleteRecipient(id);
      dispatch(setRecipients(list.filter(r => r.id !== id)));
      showToast('Đã xóa hồ sơ.');
      navigation.popTo('MainTabs', { tab: 'Recipients' });
    } catch (e) {
      setErr(parseApiErr(e).message);
    } finally {
      setConfirm(false);
      setBusy(false);
    }
  }

  return (
    <FormScreenTemplate
      title={id ? 'Sửa hồ sơ người thân' : 'Tạo hồ sơ người thân'}
      onBack={navigation.goBack}
      style={styles.screen}
      contentContainerStyle={styles.content}
      footer={
        !loading ? (
          <Button
            label="Lưu hồ sơ"
            size="lg"
            style={common.action}
            loading={busy}
            onPress={save}
          />
        ) : null
      }
    >
      {loadErr ? (
        <SystemState
          state="error"
          title="Không thể tải hồ sơ"
          message={loadErr}
          actionLabel="Thử lại"
          onAction={() => setRetry(n => n + 1)}
        />
      ) : loading ? (
        <SystemState state="loading" title="Đang tải hồ sơ…" />
      ) : (
        <>
          <Card style={styles.summary}>
            <View style={baseStyles.rowBetween}>
              <AppText variant="caption" tabularNums>
                Đã điền {percent}% thông tin
              </AppText>
              <Badge
                label={percent === 100 ? 'Đã hoàn thiện' : 'Đang bổ sung'}
                style={common.badge}
              />
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, progress]} />
            </View>
          </Card>
          <Input
            label="Tên gọi"
            required
            compact
            fieldStyle={common.field}
            value={name}
            onChangeText={setName}
            placeholder="Tên người thân"
            maxLength={100}
            error={tried && !data.name ? 'Nhập tên người thân.' : undefined}
          />
          <RelationField
            value={relation}
            error={tried && !relation ? 'Chọn mối quan hệ.' : undefined}
            onChange={setRelation}
          />
          <View style={common.fields}>
            <Input
              label="Ngày sinh"
              compact
              fieldStyle={common.field}
              containerStyle={styles.date}
              value={date}
              onChangeText={setDate}
              style={tabularNums}
              maxLength={10}
              placeholder="DD/MM/YYYY"
              error={tried ? dateError : undefined}
              rightSlot={
                <Pressable
                  hitSlop={defaultHitSlop}
                  accessibilityLabel="Chọn ngày sinh"
                  accessibilityRole="button"
                  onPress={openCalendar}
                >
                  <Art name="calendar" />
                </Pressable>
              }
            />
            <View style={[baseStyles.flex1, styles.group]}>
              <AppText variant="caption">Lịch Âm</AppText>
              <ToggleSwitch
                compact
                label={lunar ? 'Âm lịch' : 'Dương lịch'}
                value={lunar}
                onChange={setLunar}
                style={styles.toggle}
              />
            </View>
          </View>
          <TagField list={likes} other={avoid} onChange={setLikes} />
          <TagField avoid list={avoid} other={likes} onChange={setAvoid} />
          <View style={common.fields}>
            <Input
              compact
              label="Ngân sách thường tặng"
              fieldStyle={common.field}
              containerStyle={baseStyles.flex1}
              value={budget}
              onChangeText={setBudget}
              placeholder="300k – 1.000k"
              style={[typography.bodyCompactMedium, tabularNums]}
              error={
                tried && !amounts
                  ? 'Nhập số tiền hoặc khoảng từ thấp đến cao.'
                  : undefined
              }
            />
            <Input
              compact
              label="Ghi chú thêm"
              fieldStyle={common.field}
              containerStyle={baseStyles.flex1}
              value={notes}
              onChangeText={setNotes}
              placeholder="Áo XL · Màu trầm"
              maxLength={500}
            />
          </View>
          {err ? (
            <AppText variant="caption" color="textError">
              {err}
            </AppText>
          ) : null}
          {id ? (
            <TextLink
              label="Xóa hồ sơ"
              textVariant="caption"
              onPress={() => setConfirm(true)}
              disabled={busy}
            />
          ) : null}
        </>
      )}
      {picker ? (
        <BottomSheet
          visible
          title="Ngày sinh"
          onClose={() => setPicker(undefined)}
          style={styles.pickerSheet}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.pickerBody}
          >
            <LunarDatePicker value={picker} onChange={setPicker} />
            <Button
              label="Chọn ngày"
              onPress={() => {
                setDate(
                  pad(picker.day) + '/' + pad(picker.month) + '/' + picker.year,
                );
                setLunar(picker.mode === 'lunar');
                setPicker(undefined);
              }}
            />
          </ScrollView>
        </BottomSheet>
      ) : null}
      <ConfirmModal
        visible={confirm}
        title="Xóa hồ sơ?"
        message="Hồ sơ và lịch sử quà tặng sẽ bị xóa. Bạn không thể hoàn tác thao tác này."
        destructive
        confirmLabel="Xóa hồ sơ"
        onCancel={() => {
          if (!busy) setConfirm(false);
        }}
        loading={busy}
        onConfirm={remove}
      />
    </FormScreenTemplate>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.canvas },
  pickerSheet: { maxHeight: '88%' },
  pickerBody: { gap: spacing[12], paddingBottom: spacing[8] },
  content: { paddingTop: 0, gap: spacing[10] },
  group: { gap: spacing[6] },
  row: { ...common.tags, gap: spacing[6] },
  summary: {
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[10],
    gap: spacing[6],
    borderRadius: radius.buttonLg,
  },
  track: {
    height: spacing[6],
    backgroundColor: colors.borderSubtle,
    borderRadius: radius.pill,
  },
  fill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
  },
  date: { flex: 1.4 },
  toggle: {
    ...common.field,
    justifyContent: 'space-between',
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
    height: componentTokens.recipient.fieldHeight,
  },
});
