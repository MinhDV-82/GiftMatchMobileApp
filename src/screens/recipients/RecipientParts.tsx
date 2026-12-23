import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import icons from '@/assets/icons/recipients.json';
import { AppText, Chip, Icon2D } from '@/components';
import {
  baseStyles,
  borderWidth,
  colors,
  componentTokens,
  radius,
  shadows,
  sizing,
  spacing,
} from '@/theme';
import { relationName, tagName } from './recipientFormat';

const dims = componentTokens.recipient;

export function Art({ name }: { name: keyof typeof icons }) {
  return <SvgXml xml={icons[name]} />;
}

export function RecipientAvatar({
  relation,
  detail = false,
}: {
  relation: string;
  detail?: boolean;
}) {
  const label = relationName(relation);
  const size = detail ? sizing.controlMd : dims.avatar;
  return (
    <View style={[styles.frame, detail ? styles.large : styles.avatar]}>
      {label === 'Mẹ' ? (
        <Art name={detail ? 'profile' : 'mother'} />
      ) : label === 'Người yêu' || label === 'Vợ chồng' ? (
        <Art name="partner" />
      ) : (
        <Icon2D name={label === 'Sếp' ? 'bieuSep' : 'hoSoCrm'} size={size} />
      )}
    </View>
  );
}

export function BackLink({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.back}>
      <Art name="back" />
      <AppText variant="bodyCompactMedium" color="textSecondary">
        {label}
      </AppText>
    </Pressable>
  );
}

export function Tag({
  value,
  avoid = false,
  onPress,
}: {
  value: string;
  avoid?: boolean;
  onPress?: () => void;
}) {
  const prefix = avoid ? '× ' : onPress ? '✓ ' : '';
  return (
    <Chip
      label={prefix + tagName(value)}
      variant={avoid ? 'addAction' : 'criteria'}
      textVariant="tabLabel"
      textColor={avoid ? 'textSecondary' : 'textPrimary'}
      onPress={onPress}
      style={[
        styles.tag,
        avoid ? styles.avoid : styles.like,
        onPress && styles.editTag,
      ]}
    />
  );
}

export const styles = StyleSheet.create({
  frame: {
    ...baseStyles.center,
    backgroundColor: colors.surface,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    ...shadows.subtle,
  },
  avatar: {
    width: dims.avatar,
    height: dims.avatar,
    borderRadius: dims.avatarRadius,
  },
  large: {
    width: sizing.controlMd,
    height: sizing.controlMd,
    borderRadius: radius.md,
  },
  back: { ...baseStyles.row, gap: spacing[4], minHeight: sizing.touchTarget },
  tag: {
    maxWidth: '100%',
    height: dims.tagHeight,
    paddingHorizontal: spacing[8],
  },
  avoid: { borderColor: colors.borderControl },
  like: { backgroundColor: colors.surfaceSubtle },
  editTag: { height: dims.chipHeight, paddingHorizontal: spacing[10] },
  tags: { ...baseStyles.row, flexWrap: 'wrap', gap: spacing[4] },
  badge: { alignSelf: 'center', borderWidth: 0, paddingHorizontal: spacing[8] },
  content: { paddingTop: spacing[4], gap: spacing[10] },
  fields: { flexDirection: 'row', gap: spacing[8] },
  field: {
    borderRadius: dims.inputRadius,
    paddingHorizontal: spacing[12],
    backgroundColor: colors.surface,
  },
  action: {
    height: spacing[48],
    borderRadius: radius.modal,
    gap: spacing[6],
    paddingHorizontal: spacing[12],
  },
  chip: { height: dims.chipHeight, paddingHorizontal: spacing[10] },
  active: { borderColor: colors.primary },
  sheet: { gap: spacing[12], paddingTop: spacing[12], maxHeight: '92%' },
  close: {
    ...baseStyles.center,
    width: sizing.touchTarget,
    height: sizing.touchTarget,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
});
