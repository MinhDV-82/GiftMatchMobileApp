import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
} from 'react-native';
import {
  borderWidth,
  colors,
  componentTokens,
  radius,
  spacing,
  typography,
} from '@/theme';
import { AppText, Chip, Icon } from '@/components/atoms';
import { Card, SegmentedTabs } from '@/components/molecules';

export interface AiChatComposerProps {
  value: string;
  onChangeText: (val: string) => void;
  onSend: () => void;
  placeholder?: string;
  quickPrompts?: readonly string[];
  onSelectPrompt?: (txt: string) => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function AiChatComposer({
  value,
  onChangeText,
  onSend,
  placeholder = 'Hỏi GiGi: Tìm quà sinh nhật cho mẹ dưới 500k...',
  quickPrompts,
  onSelectPrompt,
  disabled = false,
  style,
}: AiChatComposerProps) {
  const canSend = !disabled && value.trim().length > 0;

  return (
    <View style={[styles.composerWrap, style]}>
      {quickPrompts && quickPrompts.length > 0 ? (
        <View style={styles.promptRow}>
          {quickPrompts.map(item => (
            <Chip
              key={item}
              label={item}
              variant="quickPick"
              onPress={() => onSelectPrompt?.(item)}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.composerBar}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          editable={!disabled}
          returnKeyType="send"
          onSubmitEditing={canSend ? onSend : undefined}
          style={styles.composerInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Gửi tin nhắn cho GiGi"
          disabled={!canSend}
          onPress={onSend}
          style={[
            styles.sendBtn,
            canSend ? styles.sendBtnOn : styles.sendBtnOff,
          ]}
        >
          <Icon
            name="sparklesFilled"
            size="sm"
            color={canSend ? 'iconOnBrand' : 'textMuted'}
          />
        </Pressable>
      </View>
    </View>
  );
}

export interface BudgetPreset {
  label: string;
  min: number;
  max: number;
}

const DEFAULT_PRESETS: readonly BudgetPreset[] = [
  { label: 'Dưới 300K', min: 100000, max: 300000 },
  { label: '300K - 500K', min: 300000, max: 500000 },
  { label: '500K - 1TR', min: 500000, max: 1000000 },
  { label: 'Trên 1TR', min: 1000000, max: 3000000 },
];

function fmtVnd(val: number): string {
  return `${val.toLocaleString('vi-VN')}đ`;
}

export interface BudgetSliderProps {
  minValue: number;
  maxValue: number;
  step?: number;
  presets?: readonly BudgetPreset[];
  onChange: (minVal: number, maxVal: number) => void;
  style?: StyleProp<ViewStyle>;
}

export function BudgetSlider({
  minValue,
  maxValue,
  step = 100000,
  presets = DEFAULT_PRESETS,
  onChange,
  style,
}: BudgetSliderProps) {
  const handleDecMax = () => {
    const next = Math.max(minValue + step, maxValue - step);
    onChange(minValue, next);
  };

  const handleIncMax = () => {
    onChange(minValue, maxValue + step);
  };

  return (
    <Card elevated={false} subtle style={[styles.pickerCard, style]}>
      <View style={styles.rowBetween}>
        <AppText variant="caption" color="textSecondary">
          Ngân sách dự kiến
        </AppText>
        <AppText variant="bodySemibold" color="textBrand" tabularNums>
          {fmtVnd(minValue)} - {fmtVnd(maxValue)}
        </AppText>
      </View>

      <View style={styles.stepRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Giảm mức tối đa"
          onPress={handleDecMax}
          style={styles.stepBtn}
        >
          <AppText variant="titleCard" color="textPrimary">
            -
          </AppText>
        </Pressable>
        <View style={styles.barTrack}>
          <View style={styles.barFill} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tăng mức tối đa"
          onPress={handleIncMax}
          style={styles.stepBtn}
        >
          <AppText variant="titleCard" color="textPrimary">
            +
          </AppText>
        </Pressable>
      </View>

      <View style={styles.presetRow}>
        {presets.map(item => {
          const isSel = item.min === minValue && item.max === maxValue;
          return (
            <Chip
              key={item.label}
              label={item.label}
              variant="criteria"
              selected={isSel}
              onPress={() => onChange(item.min, item.max)}
            />
          );
        })}
      </View>
    </Card>
  );
}

export type CalendarMode = 'solar' | 'lunar';

export interface LunarDateValue {
  mode: CalendarMode;
  day: number;
  month: number;
  year: number;
}

export interface LunarDatePickerProps {
  value: LunarDateValue;
  onChange: (next: LunarDateValue) => void;
  style?: StyleProp<ViewStyle>;
}

const CAL_TABS = [
  { key: 'solar', label: 'Dương lịch' },
  { key: 'lunar', label: 'Âm lịch' },
] as const;

export function LunarDatePicker({
  value,
  onChange,
  style,
}: LunarDatePickerProps) {
  const maxDay = value.mode === 'lunar' ? 30 : 31;

  const shift = (field: 'day' | 'month' | 'year', delta: number) => {
    if (field === 'day') {
      const next = ((value.day - 1 + delta + maxDay) % maxDay) + 1;
      onChange({ ...value, day: next });
      return;
    }
    if (field === 'month') {
      const next = ((value.month - 1 + delta + 12) % 12) + 1;
      onChange({ ...value, month: next });
      return;
    }
    onChange({ ...value, year: value.year + delta });
  };

  return (
    <Card elevated={false} style={[styles.pickerCard, style]}>
      <SegmentedTabs
        items={CAL_TABS}
        activeKey={value.mode}
        onChange={k => onChange({ ...value, mode: k as CalendarMode })}
      />

      <View style={styles.dateCols}>
        <DateCol
          label="Ngày"
          val={String(value.day).padStart(2, '0')}
          onDec={() => shift('day', -1)}
          onInc={() => shift('day', 1)}
        />
        <DateCol
          label="Tháng"
          val={String(value.month).padStart(2, '0')}
          onDec={() => shift('month', -1)}
          onInc={() => shift('month', 1)}
        />
        <DateCol
          label="Năm"
          val={String(value.year)}
          onDec={() => shift('year', -1)}
          onInc={() => shift('year', 1)}
        />
      </View>

      <AppText variant="caption" color="textSecondary" align="center">
        Đã chọn: {String(value.day).padStart(2, '0')}/
        {String(value.month).padStart(2, '0')}/{value.year} (
        {value.mode === 'lunar' ? 'Âm lịch' : 'Dương lịch'})
      </AppText>
    </Card>
  );
}

function DateCol({
  label,
  val,
  onDec,
  onInc,
}: {
  label: string;
  val: string;
  onDec: () => void;
  onInc: () => void;
}) {
  return (
    <View style={styles.dateCol}>
      <AppText variant="micro" color="textMuted">
        {label}
      </AppText>
      <View style={styles.dateStepper}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Giảm ${label}`}
          onPress={onDec}
          style={styles.dateBtn}
        >
          <AppText variant="bodySemibold" color="textPrimary">
            -
          </AppText>
        </Pressable>
        <AppText variant="titleCard" color="textPrimary" tabularNums>
          {val}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Tăng ${label}`}
          onPress={onInc}
          style={styles.dateBtn}
        >
          <AppText variant="bodySemibold" color="textPrimary">
            +
          </AppText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  composerWrap: {
    gap: spacing[8],
    width: '100%',
  },
  promptRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    paddingLeft: spacing[16],
    paddingRight: spacing[6],
    paddingVertical: spacing[6],
  },
  composerInput: {
    flex: 1,
    ...typography.body,
    color: colors.textPrimary,
    paddingVertical: spacing[4],
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnOn: {
    backgroundColor: colors.primary,
  },
  sendBtnOff: {
    backgroundColor: colors.surfaceMuted,
  },
  pickerCard: {
    gap: spacing[12],
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[8],
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[10],
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderControl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  barTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  barFill: {
    width: '65%',
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing[6],
  },
  dateCols: {
    flexDirection: 'row',
    gap: spacing[8],
  },
  dateCol: {
    flex: 1,
    alignItems: 'center',
    gap: spacing[6],
    paddingVertical: spacing[10],
    paddingHorizontal: spacing[6],
    borderRadius: radius.md,
    backgroundColor: componentTokens.input.bg,
    borderWidth: borderWidth.hairline,
    borderColor: componentTokens.input.border,
  },
  dateStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[8],
  },
  dateBtn: {
    width: 26,
    height: 26,
    borderRadius: radius.xs,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
