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
  radius,
  spacing,
  typography,
} from '@/theme';
import { Chip, Icon } from '@/components/atoms';

export {
  LunarDatePicker,
  type CalendarMode,
  type LunarDatePickerProps,
  type LunarDateValue,
} from './LunarDatePicker';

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
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnOn: {
    backgroundColor: colors.primary,
  },
  sendBtnOff: {
    backgroundColor: colors.surfaceMuted,
  },
});
