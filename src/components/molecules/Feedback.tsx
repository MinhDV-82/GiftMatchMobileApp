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
  defaultHitSlop,
  radius,
  spacing,
} from '@/theme';
import { AppText, Icon } from '@/components/atoms';

export type InlineAlertTone = 'success' | 'warning' | 'error' | 'info';

export interface InlineAlertProps {
  icon?: UIconName;
  tone?: InlineAlertTone;
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

const ALERT_ICON: Record<InlineAlertTone, UIconName> = {
  success: 'check',
  warning: 'info',
  error: 'info',
  info: 'info',
};

const ALERT_CLR: Record<InlineAlertTone, ColorToken> = {
  success: 'textSuccess',
  warning: 'textWarning',
  error: 'textError',
  info: 'textInfo',
};

export function InlineAlert({
  icon,
  tone = 'info',
  title,
  message,
  actionLabel,
  onAction,
  style,
}: InlineAlertProps) {
  const clr = ALERT_CLR[tone];

  return (
    <View style={[styles.alertBox, alertToneStyles[tone], style]}>
      <View style={styles.iconPad}>
        <Icon name={icon ?? ALERT_ICON[tone]} size="sm" color={clr} />
      </View>
      <View style={styles.alertBody}>
        {title ? (
          <AppText variant="bodySemibold" color={clr}>
            {title}
          </AppText>
        ) : null}
        <AppText variant="bodyCompact" color={clr}>
          {message}
        </AppText>
      </View>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={defaultHitSlop}
          onPress={onAction}
        >
          <AppText variant="caption" color={clr}>
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

export interface ToastBarProps {
  visible: boolean;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ToastBar({
  visible,
  message,
  actionLabel,
  onAction,
  style,
}: ToastBarProps) {
  if (!visible) {
    return null;
  }

  return (
    <View style={[styles.toastBox, style]}>
      <AppText
        variant="bodyCompact"
        color="textOnPrimary"
        style={styles.toastText}
        numberOfLines={2}
      >
        {message}
      </AppText>
      {actionLabel && onAction ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={defaultHitSlop}
          onPress={onAction}
        >
          <AppText variant="caption" color="warningSoft">
            {actionLabel}
          </AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  alertBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing[10],
    paddingHorizontal: spacing[14],
    paddingVertical: spacing[12],
    borderRadius: radius.md,
    borderWidth: borderWidth.hairline,
  },
  iconPad: {
    paddingTop: spacing[2],
  },
  alertBody: {
    flex: 1,
    gap: spacing[2],
  },
  toastBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing[12],
    backgroundColor: colors.textPrimary,
    paddingHorizontal: spacing[16],
    paddingVertical: spacing[12],
    borderRadius: radius.md,
  },
  toastText: {
    flex: 1,
  },
});

const alertToneStyles = StyleSheet.create({
  success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.borderSuccess,
  },
  warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.borderWarning,
  },
  error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.borderBrandDash,
  },
  info: {
    backgroundColor: colors.infoSoft,
    borderColor: colors.borderInfo,
  },
});
