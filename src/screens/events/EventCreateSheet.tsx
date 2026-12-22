import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import {
  AppText,
  BottomSheet,
  Button,
  InlineAlert,
  Input,
  LunarDatePicker,
  type LunarDateValue,
} from '@/components';
import { createEvent } from '@/services';
import { spacing } from '@/theme';
import type { EventItem } from '@/types';
import { parseApiErr } from '@/utils';

export interface EventCreateSheetProps {
  visible: boolean;
  userId: number;
  onClose: () => void;
  onCreated: (item: EventItem) => void;
}

function makeDefaultDate(): LunarDateValue {
  const now = new Date();
  return {
    mode: 'solar',
    day: now.getDate(),
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

export function EventCreateSheet({
  visible,
  userId,
  onClose,
  onCreated,
}: EventCreateSheetProps) {
  const [title, setTitle] = useState('');
  const [recName, setRecName] = useState('');
  const [dateVal, setDateVal] = useState<LunarDateValue>(makeDefaultDate);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const resetForm = () => {
    setTitle('');
    setRecName('');
    setDateVal(makeDefaultDate());
    setErr('');
  };

  const handleClose = () => {
    if (saving) {
      return;
    }
    setErr('');
    onClose();
  };

  const handleCreate = async () => {
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErr('Vui lòng nhập tên sự kiện cần nhắc.');
      return;
    }
    setSaving(true);
    setErr('');
    try {
      const cleanRec = recName.trim();
      const created = await createEvent({
        userId,
        title: cleanTitle,
        eventType: 'OTHER',
        calendarType: dateVal.mode === 'lunar' ? 'LUNAR' : 'SOLAR',
        eventDay: dateVal.day,
        eventMonth: dateVal.month,
        eventYear: dateVal.year,
        recipientNameSnapshot: cleanRec || undefined,
        remindDaysBefore: [7, 3, 1],
        repeatYearly: true,
      });
      resetForm();
      onCreated(created);
    } catch (e) {
      setErr(parseApiErr(e).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet
      visible={visible}
      title="Thêm sự kiện nhắc nhở"
      onClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formBody}
        >
          <Input
            label="Tên sự kiện *"
            placeholder="VD: Sinh nhật Mẹ, Kỷ niệm ngày cưới"
            value={title}
            maxLength={150}
            onChangeText={val => {
              setTitle(val);
              if (err) {
                setErr('');
              }
            }}
            editable={!saving}
          />

          <Input
            label="Tên người nhận (không bắt buộc)"
            placeholder="VD: Mẹ, Vợ, Sếp Nam"
            value={recName}
            onChangeText={setRecName}
            editable={!saving}
          />

          <LunarDatePicker value={dateVal} onChange={setDateVal} />

          <AppText variant="caption" color="textSecondary">
            Tự động nhắc trước 7 ngày, 3 ngày và 1 ngày.
          </AppText>

          {err ? <InlineAlert tone="error" message={err} /> : null}

          <View style={styles.submitWrap}>
            <Button
              label="Lưu sự kiện"
              variant="primary"
              fullWidth
              loading={saving}
              onPress={handleCreate}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  formBody: {
    gap: spacing[12],
    paddingBottom: spacing[8],
  },
  submitWrap: {
    paddingTop: spacing[4],
  },
});
