import React from 'react';
import {
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { UIconName } from '@/assets/icons/iconSvgs';
import {
  borderWidth,
  colors,
  ColorToken,
  radius,
  spacing,
} from '@/theme';
import { AppText, Icon } from '@/components/atoms';

export type ListRowVariant = 'settingsNav' | 'danger';

export interface ListRowProps {
  title: string;
  subtitle?: string;
  valueText?: string;
  variant?: ListRowVariant;
  leftIcon?: UIconName;
  leftSlot?: React.ReactNode;
  rightSlot?: React.ReactNode;
  showChevron?: boolean;
  flush?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ListRow({
  title,
  subtitle,
  valueText,
  variant = 'settingsNav',
  leftIcon,
  leftSlot,
  rightSlot,
  showChevron = true,
  flush = false,
  onPress,
  style,
}: ListRowProps) {
  const isDanger = variant === 'danger';
  const valClr: ColorToken = isDanger ? 'textError' : 'textSecondary';

  const body = (
    <View style={[styles.rowBox, flush ? styles.rowFlush : undefined, style]}>
      {leftSlot ? (
        leftSlot
      ) : leftIcon ? (
        <View
          style={[
            styles.rowIconWrap,
            isDanger ? styles.rowIconDanger : styles.rowIconNormal,
          ]}
        >
          <Icon
            name={leftIcon}
            size="sm"
            color={isDanger ? 'textError' : 'iconPrimary'}
          />
        </View>
      ) : null}

      <View style={styles.rowText}>
        <AppText
          variant="bodySemibold"
          color={isDanger ? 'textError' : 'textPrimary'}
          numberOfLines={1}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="caption" color="textSecondary" numberOfLines={2}>
            {subtitle}
          </AppText>
        ) : null}
      </View>

      {valueText ? (
        <AppText variant="bodySemibold" color={valClr} tabularNums>
          {valueText}
        </AppText>
      ) : null}
      {rightSlot}
      {showChevron ? (
        <Icon
          name="chevronRight"
          size="sm"
          color={isDanger ? 'textError' : 'iconSecondary'}
        />
      ) : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [pressed ? styles.pressed : undefined]}
      >
        {body}
      </Pressable>
    );
  }

  return body;
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.85,
  },
  rowBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
    paddingVertical: spacing[12],
    paddingHorizontal: spacing[14],
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
  },
  rowFlush: {
    borderWidth: 0,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  rowIconWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    borderWidth: borderWidth.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIconNormal: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: colors.borderSubtle,
  },
  rowIconDanger: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderBrandSoft,
  },
  rowText: {
    flex: 1,
    gap: spacing[2],
  },
});
