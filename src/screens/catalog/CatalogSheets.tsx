import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import {
  AppText,
  BottomSheet,
  Button,
  Chip,
  IconButton,
  Input,
  SelectionTile,
  TextLink,
} from '@/components';
import type { ProductSort } from '@/services';
import { colors, spacing } from '@/theme';
import type { GiftProduct } from '@/types';
import {
  BUDGET_OPTS,
  EMPTY_FILTER,
  EXTRA_OPTS,
  OCCASION_OPTS,
  RECIPIENT_OPTS,
  SORT_LIST,
  filterLocalList,
  normalizePriceRange,
  parsePriceInput,
  resolveOccasionInput,
  resolveRecipientInput,
  type FilterVal,
} from './catalogHelpers';

export * from './catalogHelpers';

export interface SortSheetProps {
  visible: boolean;
  value: ProductSort;
  onSelect: (next: ProductSort) => void;
  onClose: () => void;
}

export function SortSheet({ visible, value, onSelect, onClose }: SortSheetProps) {
  return (
    <BottomSheet visible={visible} title="Sắp xếp theo" onClose={onClose}>
      <View style={styles.listGap}>
        {SORT_LIST.map(opt => (
          <SelectionTile
            key={opt.val}
            title={opt.label}
            selected={opt.val === value}
            onPress={() => {
              onSelect(opt.val);
              onClose();
            }}
          />
        ))}
      </View>
    </BottomSheet>
  );
}

export interface FilterSheetProps {
  visible: boolean;
  value: FilterVal;
  baseItems: GiftProduct[];
  kw: string;
  onApply: (next: FilterVal) => void;
  onClose: () => void;
}

export function FilterSheet({
  visible,
  value,
  baseItems,
  kw,
  onApply,
  onClose,
}: FilterSheetProps) {
  const [draft, setDraft] = useState<FilterVal>(value);
  const [showBudgetCustom, setShowBudgetCustom] = useState(false);
  const [minTxt, setMinTxt] = useState('');
  const [maxTxt, setMaxTxt] = useState('');
  const [showRecCustom, setShowRecCustom] = useState(false);
  const [recTxt, setRecTxt] = useState('');
  const [showOccCustom, setShowOccCustom] = useState(false);
  const [occTxt, setOccTxt] = useState('');

  useEffect(() => {
    if (visible) {
      setDraft(value);
      const isCustomBudget =
        value.budgetKey === 'custom' ||
        (!value.budgetKey &&
          (value.minPrice != null || value.maxPrice != null));
      setShowBudgetCustom(isCustomBudget);
      setMinTxt(isCustomBudget && value.minPrice ? String(value.minPrice) : '');
      setMaxTxt(isCustomBudget && value.maxPrice ? String(value.maxPrice) : '');

      const isPresetRec = RECIPIENT_OPTS.some(o => o.slug === value.recipient);
      const hasCustomRec = Boolean(value.recipient && !isPresetRec);
      setShowRecCustom(false);
      setRecTxt(hasCustomRec ? value.recipientLabel : '');

      const isPresetOcc = OCCASION_OPTS.some(o => o.key === value.occasion);
      const hasCustomOcc = Boolean(value.occasion && !isPresetOcc);
      setShowOccCustom(false);
      setOccTxt(hasCustomOcc ? value.occasionLabel : '');
    }
  }, [visible, value]);

  const isPresetRec = RECIPIENT_OPTS.some(o => o.slug === draft.recipient);
  const customRecSelected = Boolean(draft.recipient && !isPresetRec);

  const isPresetOcc = OCCASION_OPTS.some(o => o.key === draft.occasion);
  const customOccSelected = Boolean(draft.occasion && !isPresetOcc);

  const handleReset = () => {
    setDraft(EMPTY_FILTER);
    setShowBudgetCustom(false);
    setMinTxt('');
    setMaxTxt('');
    setShowRecCustom(false);
    setRecTxt('');
    setShowOccCustom(false);
    setOccTxt('');
  };

  const handlePriceChange = (nextMin: string, nextMax: string) => {
    setMinTxt(nextMin);
    setMaxTxt(nextMax);
    const minVal = parsePriceInput(nextMin);
    const maxVal = parsePriceInput(nextMax);
    setDraft(prev => ({
      ...prev,
      budgetKey: minVal != null || maxVal != null ? 'custom' : '',
      minPrice: minVal,
      maxPrice: maxVal,
    }));
  };

  const handleApplyCustomRec = () => {
    const trimmed = recTxt.trim();
    if (!trimmed) {
      setShowRecCustom(false);
      return;
    }
    const resolved = resolveRecipientInput(trimmed);
    setDraft(prev => ({
      ...prev,
      recipient: resolved.slug,
      recipientLabel: resolved.label,
    }));
    setShowRecCustom(false);
  };

  const handleApplyCustomOcc = () => {
    const trimmed = occTxt.trim();
    if (!trimmed) {
      setShowOccCustom(false);
      return;
    }
    const resolved = resolveOccasionInput(trimmed);
    setDraft(prev => ({
      ...prev,
      occasion: resolved.key,
      occasionLabel: resolved.label,
    }));
    setShowOccCustom(false);
  };

  const previewCount =
    baseItems.length > 0 ? filterLocalList(baseItems, draft, kw).length : null;

  return (
    <BottomSheet visible={visible} avoidKeyboard onClose={onClose}>
      <View style={styles.filterHeader}>
        <TextLink
          label="Xóa lọc"
          textVariant="caption"
          style={styles.clearLink}
          onPress={handleReset}
        />
        <AppText variant="titleCard" color="textPrimary">
          Bộ lọc
        </AppText>
        <IconButton
          icon="close"
          size={34}
          accessibilityLabel="Đóng bộ lọc"
          onPress={onClose}
        />
      </View>

      <ScrollView
        style={styles.filterScroll}
        contentContainerStyle={styles.filterBody}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Ngân sách
          </AppText>
          <View style={styles.chipWrap}>
            {BUDGET_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={draft.budgetKey === opt.key}
                onPress={() => {
                  setShowBudgetCustom(false);
                  setMinTxt('');
                  setMaxTxt('');
                  setDraft(prev =>
                    prev.budgetKey === opt.key
                      ? {
                          ...prev,
                          budgetKey: '',
                          minPrice: undefined,
                          maxPrice: undefined,
                        }
                      : {
                          ...prev,
                          budgetKey: opt.key,
                          minPrice: opt.minPrice,
                          maxPrice: opt.maxPrice,
                        },
                  );
                }}
              />
            ))}
            <Chip
              variant="addAction"
              label={showBudgetCustom ? 'Đóng nhập giá' : '+ Nhập khác'}
              selected={draft.budgetKey === 'custom' || showBudgetCustom}
              onPress={() => {
                if (showBudgetCustom) {
                  setShowBudgetCustom(false);
                } else {
                  setShowBudgetCustom(true);
                  if (draft.budgetKey && draft.budgetKey !== 'custom') {
                    setDraft(prev => ({
                      ...prev,
                      budgetKey: '',
                      minPrice: undefined,
                      maxPrice: undefined,
                    }));
                  }
                }
              }}
            />
          </View>
          {showBudgetCustom ? (
            <View style={styles.customPriceRow}>
              <Input
                compact
                keyboardType="number-pad"
                value={minTxt}
                onChangeText={t => handlePriceChange(t, maxTxt)}
                placeholder="Từ (VNĐ)"
                containerStyle={styles.flex1}
              />
              <AppText variant="caption" color="textMuted">
                –
              </AppText>
              <Input
                compact
                keyboardType="number-pad"
                value={maxTxt}
                onChangeText={t => handlePriceChange(minTxt, t)}
                placeholder="Đến (VNĐ)"
                containerStyle={styles.flex1}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Tặng cho ai
          </AppText>
          <View style={styles.chipWrap}>
            {RECIPIENT_OPTS.map(opt => (
              <Chip
                key={opt.slug}
                label={opt.label}
                selected={draft.recipient === opt.slug}
                onPress={() => {
                  setShowRecCustom(false);
                  setDraft(prev =>
                    prev.recipient === opt.slug
                      ? { ...prev, recipient: '', recipientLabel: '' }
                      : {
                          ...prev,
                          recipient: opt.slug,
                          recipientLabel: opt.label,
                        },
                  );
                }}
              />
            ))}
            {customRecSelected ? (
              <Chip
                label={`${draft.recipientLabel} ×`}
                selected
                onPress={() => {
                  setRecTxt('');
                  setDraft(prev => ({
                    ...prev,
                    recipient: '',
                    recipientLabel: '',
                  }));
                }}
              />
            ) : null}
            <Chip
              variant="addAction"
              label="+ Nhập khác"
              onPress={() => setShowRecCustom(prev => !prev)}
            />
          </View>
          {showRecCustom ? (
            <View style={styles.customInputRow}>
              <Input
                compact
                value={recTxt}
                onChangeText={setRecTxt}
                placeholder="VD: Thầy cô, Đối tác, Em gái..."
                returnKeyType="done"
                onSubmitEditing={handleApplyCustomRec}
                containerStyle={styles.flex1}
              />
              <Button
                label="Chọn"
                variant="secondary"
                size="sm"
                style={styles.applyMiniBtn}
                onPress={handleApplyCustomRec}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Dịp tặng
          </AppText>
          <View style={styles.chipWrap}>
            {OCCASION_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={draft.occasion === opt.key}
                onPress={() => {
                  setShowOccCustom(false);
                  setDraft(prev =>
                    prev.occasion === opt.key
                      ? { ...prev, occasion: '', occasionLabel: '' }
                      : {
                          ...prev,
                          occasion: opt.key,
                          occasionLabel: opt.label,
                        },
                  );
                }}
              />
            ))}
            {customOccSelected ? (
              <Chip
                label={`${draft.occasionLabel} ×`}
                selected
                onPress={() => {
                  setOccTxt('');
                  setDraft(prev => ({
                    ...prev,
                    occasion: '',
                    occasionLabel: '',
                  }));
                }}
              />
            ) : null}
            <Chip
              variant="addAction"
              label="+ Nhập khác"
              onPress={() => setShowOccCustom(prev => !prev)}
            />
          </View>
          {showOccCustom ? (
            <View style={styles.customInputRow}>
              <Input
                compact
                value={occTxt}
                onChangeText={setOccTxt}
                placeholder="VD: Tân gia, 8/3, Tốt nghiệp..."
                returnKeyType="done"
                onSubmitEditing={handleApplyCustomOcc}
                containerStyle={styles.flex1}
              />
              <Button
                label="Chọn"
                variant="secondary"
                size="sm"
                style={styles.applyMiniBtn}
                onPress={handleApplyCustomOcc}
              />
            </View>
          ) : null}
        </View>

        <View style={styles.groupBox}>
          <AppText variant="bodyCompactMedium" color="textPrimary">
            Ý nghĩa & Nơi bán
          </AppText>
          <View style={styles.chipWrap}>
            {EXTRA_OPTS.map(opt => (
              <Chip
                key={opt.key}
                label={opt.label}
                selected={
                  opt.kind === 'meaning'
                    ? draft.meaning === opt.val
                    : draft.merchantSource === opt.val
                }
                onPress={() =>
                  setDraft(prev =>
                    opt.kind === 'meaning'
                      ? {
                          ...prev,
                          meaning: prev.meaning === opt.val ? '' : opt.val,
                        }
                      : {
                          ...prev,
                          merchantSource:
                            prev.merchantSource === opt.val ? '' : opt.val,
                        },
                  )
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>

      <Button
        label={
          previewCount !== null ? `Xem ${previewCount} món quà` : 'Áp dụng bộ lọc'
        }
        variant="primary"
        size="lg"
        fullWidth
        onPress={() => {
          const { minPrice, maxPrice } = normalizePriceRange(
            draft.minPrice,
            draft.maxPrice,
          );
          let nextDraft: FilterVal = { ...draft, minPrice, maxPrice };
          if (showRecCustom && recTxt.trim()) {
            const resolved = resolveRecipientInput(recTxt);
            nextDraft = {
              ...nextDraft,
              recipient: resolved.slug,
              recipientLabel: resolved.label,
            };
          }
          if (showOccCustom && occTxt.trim()) {
            const resolved = resolveOccasionInput(occTxt);
            nextDraft = {
              ...nextDraft,
              occasion: resolved.key,
              occasionLabel: resolved.label,
            };
          }
          onApply(nextDraft);
          onClose();
        }}
      />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  flex1: {
    flex: 1,
  },
  listGap: {
    gap: spacing[8],
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearLink: {
    alignSelf: 'center',
  },
  filterScroll: {
    maxHeight: 420,
  },
  filterBody: {
    gap: spacing[14],
    paddingBottom: spacing[8],
  },
  groupBox: {
    gap: spacing[8],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[8],
  },
  customPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    marginTop: spacing[2],
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    marginTop: spacing[2],
  },
  applyMiniBtn: {
    height: 42,
    borderWidth: 1,
    borderColor: colors.borderBrandSoft,
  },
});
