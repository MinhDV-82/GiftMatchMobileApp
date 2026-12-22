import React from 'react';
import {
  ActivityIndicator,
  Modal,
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
  componentTokens,
  radius,
  shadows,
  spacing,
} from '@/theme';
import { AppText, Button, Icon, IconButton } from '@/components/atoms';

export interface ConfirmModalProps {
  header?: React.ReactNode;
  singleAction?: boolean;
  iconSlot?: React.ReactNode;
  stackedActions?: boolean;
  children?: React.ReactNode;
  visible: boolean;
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  header,
  singleAction,
  iconSlot,
  stackedActions = false,
  children,
  visible,
  title,
  message,
  confirmLabel = 'Xác nhận',
  cancelLabel = 'Hủy',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!visible) {
    return null;
  }
  const centered = Boolean(singleAction || iconSlot || stackedActions);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.modalBackdrop}>
        <View style={[styles.modalCard, singleAction && styles.singleCard]}>
          {header}
          {iconSlot ? <View style={styles.modalIcon}>{iconSlot}</View> : null}
          <AppText
            variant="h2Section"
            color="textPrimary"
            align={centered ? 'center' : undefined}
          >
            {title}
          </AppText>
          <AppText
            variant="bodyCompact"
            color="textSecondary"
            align={centered ? 'center' : undefined}
            tabularNums
          >
            {message}
          </AppText>
          {children}
          {stackedActions ? (
            <View style={styles.stackedActions}>
              <Button
                label={confirmLabel}
                variant={destructive ? 'destructive' : 'primary'}
                size="md"
                fullWidth
                loading={loading}
                onPress={onConfirm}
              />
              <Button
                label={cancelLabel}
                variant="outline"
                size="md"
                fullWidth
                disabled={loading}
                onPress={onCancel}
              />
            </View>
          ) : (
            <View style={styles.modalActions}>
              {!singleAction ? (
                <Button
                  label={cancelLabel}
                  variant="outline"
                  size="md"
                  onPress={onCancel}
                  disabled={loading}
                  style={styles.flex1}
                />
              ) : null}
              <Button
                label={confirmLabel}
                variant={destructive ? 'destructive' : 'primary'}
                size={singleAction ? 'lg' : 'md'}
                loading={loading}
                onPress={onConfirm}
                style={[styles.flex1, singleAction && styles.singleButton]}
              />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

export interface BottomSheetProps {
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BottomSheet({
  visible,
  title,
  onClose,
  children,
  style,
}: BottomSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.sheetBackdrop}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Đóng bảng"
          onPress={onClose}
          style={styles.sheetDismiss}
        />
        <View style={[styles.sheetBody, style]}>
          <View style={styles.sheetHandle} />
          {title ? (
            <View style={styles.sheetHeader}>
              <AppText
                variant="titleCard"
                color="textPrimary"
                style={styles.flex1}
              >
                {title}
              </AppText>
              <IconButton
                icon="close"
                size={32}
                accessibilityLabel="Đóng"
                onPress={onClose}
              />
            </View>
          ) : null}
          {children}
        </View>
      </View>
    </Modal>
  );
}

export type SystemStateKind =
  | 'empty'
  | 'loading'
  | 'error'
  | 'success'
  | 'offline';

export interface SystemStateProps {
  state: SystemStateKind;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: StyleProp<ViewStyle>;
}

const STATE_ICON: Record<Exclude<SystemStateKind, 'loading'>, UIconName> = {
  empty: 'gift',
  error: 'info',
  success: 'check',
  offline: 'wifiOff',
};

const STATE_CLR: Record<Exclude<SystemStateKind, 'loading'>, ColorToken> = {
  empty: 'iconBrand',
  error: 'textError',
  success: 'textSuccess',
  offline: 'textWarning',
};

export function SystemState({
  state,
  title,
  message,
  actionLabel,
  onAction,
  style,
}: SystemStateProps) {
  return (
    <View style={[styles.stateBox, style]}>
      <View style={[styles.stateBadge, stateBgStyles[state]]}>
        {state === 'loading' ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <Icon name={STATE_ICON[state]} size="lg" color={STATE_CLR[state]} />
        )}
      </View>
      <AppText variant="titleCard" color="textPrimary" align="center">
        {title}
      </AppText>
      {message ? (
        <AppText variant="bodyCompact" color="textSecondary" align="center">
          {message}
        </AppText>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          variant={
            state === 'error' || state === 'offline' ? 'primary' : 'secondary'
          }
          size="md"
          onPress={onAction}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  singleCard: {
    width: '100%',
    alignSelf: 'center',
    maxWidth: componentTokens.auth.modalWidth,
    gap: spacing[10],
    paddingTop: spacing[24],
  },
  singleButton: {
    height: spacing[48],
    borderRadius: radius.md,
  },
  flex1: {
    flex: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: componentTokens.modal.scrim,
    justifyContent: 'center',
    padding: spacing[20],
  },
  modalCard: {
    backgroundColor: componentTokens.modal.bg,
    borderRadius: componentTokens.modal.radius,
    borderWidth: borderWidth.hairline,
    borderColor: colors.borderSubtle,
    padding: spacing.modalPad,
    gap: spacing[12],
    ...shadows.modal,
  },
  modalIcon: {
    alignItems: 'center',
  },
  modalActions: {
    flexDirection: 'row',
    gap: spacing[10],
    marginTop: spacing[4],
  },
  stackedActions: {
    gap: spacing[8],
    marginTop: spacing[4],
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: componentTokens.modal.scrim,
    justifyContent: 'flex-end',
  },
  sheetDismiss: {
    flex: 1,
  },
  sheetBody: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: componentTokens.sheet.radius,
    borderTopRightRadius: componentTokens.sheet.radius,
    paddingHorizontal: spacing[20],
    paddingTop: spacing[10],
    paddingBottom: spacing[32],
    gap: spacing[14],
    ...shadows.modal,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.borderControl,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[12],
  },
  stateBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing[24],
    paddingVertical: spacing[32],
    gap: spacing[10],
  },
  stateBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

const stateBgStyles = StyleSheet.create({
  empty: {
    backgroundColor: colors.primarySoft,
  },
  loading: {
    backgroundColor: colors.primarySoft,
  },
  error: {
    backgroundColor: colors.errorSoft,
  },
  success: {
    backgroundColor: colors.successSoft,
  },
  offline: {
    backgroundColor: colors.warningSoft,
  },
});
