import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Easing,
  Keyboard,
  type KeyboardMetrics,
  Modal,
  Platform,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  cardStyle?: StyleProp<ViewStyle>;
  confirmStyle?: StyleProp<ViewStyle>;
  cancelStyle?: StyleProp<ViewStyle>;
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
  cardStyle,
  confirmStyle,
  cancelStyle,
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
  const centered = Boolean(singleAction || iconSlot || stackedActions);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onCancel}
    >
      <View style={styles.modalBackdrop}>
        <View
          style={[
            styles.modalCard,
            singleAction && styles.singleCard,
            cardStyle,
          ]}
        >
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
                style={confirmStyle}
                loading={loading}
                onPress={onConfirm}
              />
              <Button
                label={cancelLabel}
                variant="outline"
                size="md"
                fullWidth
                style={cancelStyle}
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

export interface SheetKbInput {
  kb: KeyboardMetrics | null;
  layout: { y: number; height: number } | null;
  screenH: number;
  bottomInset: number;
}

export function calcSheetKbPad({
  kb,
  layout,
  screenH,
  bottomInset,
}: SheetKbInput): number {
  if (!kb || kb.height <= 0) {
    return 0;
  }
  if (!layout || layout.height <= 0) {
    return Math.max(0, kb.height + bottomInset);
  }
  const byScreenY =
    kb.screenY > 0 ? Math.max(0, layout.y + layout.height - kb.screenY) : 0;
  const shrunk = Math.max(0, screenH - layout.height);
  const byHeight = Math.max(0, kb.height + bottomInset - shrunk);
  return Math.max(byScreenY, byHeight);
}

export interface BottomSheetProps {
  avoidKeyboard?: boolean;
  closeSlot?: React.ReactNode;
  visible: boolean;
  title?: string;
  onClose: () => void;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function BottomSheet({
  avoidKeyboard = false,
  closeSlot,
  visible,
  title,
  onClose,
  children,
  style,
}: BottomSheetProps) {
  const insets = useSafeAreaInsets();
  const [show, setShow] = useState(visible);
  const [kbMetrics, setKbMetrics] = useState<KeyboardMetrics | null>(() =>
    avoidKeyboard && visible ? Keyboard.metrics() ?? null : null,
  );
  const [rootLayout, setRootLayout] = useState<{
    y: number;
    height: number;
  } | null>(null);
  const fadeVal = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const slideVal = useRef(new Animated.Value(visible ? 0 : 420)).current;

  useEffect(() => {
    if (!avoidKeyboard || !show) {
      setKbMetrics(null);
      return;
    }
    setKbMetrics(Keyboard.metrics() ?? null);
    const showEvt =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvt, e => {
      if (Platform.OS === 'ios') {
        Keyboard.scheduleLayoutAnimation(e);
      }
      setKbMetrics(e.endCoordinates);
    });
    const didShowSub =
      Platform.OS === 'ios'
        ? Keyboard.addListener('keyboardDidShow', e => {
            setKbMetrics(e.endCoordinates);
          })
        : null;
    const hideSub = Keyboard.addListener(hideEvt, e => {
      if (Platform.OS === 'ios') {
        Keyboard.scheduleLayoutAnimation(e);
      }
      setKbMetrics(null);
    });
    const didHideSub =
      Platform.OS === 'ios'
        ? Keyboard.addListener('keyboardDidHide', () => {
            setKbMetrics(null);
          })
        : null;
    return () => {
      showSub.remove();
      didShowSub?.remove();
      hideSub.remove();
      didHideSub?.remove();
    };
  }, [avoidKeyboard, show]);

  useEffect(() => {
    if (visible) {
      setShow(true);
      fadeVal.setValue(0);
      slideVal.setValue(420);
      const openAnim = Animated.parallel([
        Animated.timing(fadeVal, {
          toValue: 1,
          duration: 200,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(slideVal, {
          toValue: 0,
          duration: 240,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      openAnim.start();
      return () => {
        openAnim.stop();
      };
    }

    if (show) {
      const closeAnim = Animated.parallel([
        Animated.timing(fadeVal, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(slideVal, {
          toValue: 420,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
      closeAnim.start(({ finished }) => {
        if (finished) {
          setShow(false);
        }
      });
      return () => {
        closeAnim.stop();
      };
    }
  }, [fadeVal, show, slideVal, visible]);

  if (!show) {
    return null;
  }

  const kbPad = avoidKeyboard
    ? calcSheetKbPad({
        kb: kbMetrics,
        layout: rootLayout,
        screenH: Dimensions.get('screen').height,
        bottomInset: Platform.OS === 'android' ? insets.bottom : 0,
      })
    : 0;
  const sheetKbStyle: ViewStyle | undefined =
    kbPad > 0 ? { paddingBottom: kbPad } : undefined;

  return (
    <Modal
      visible={show}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={[styles.sheetRoot, sheetKbStyle]}
        onLayout={
          avoidKeyboard
            ? e => {
                const { y, height } = e.nativeEvent.layout;
                setRootLayout(prev =>
                  prev && prev.y === y && prev.height === height
                    ? prev
                    : { y, height },
                );
              }
            : undefined
        }
      >
        <Animated.View style={[styles.sheetScrim, { opacity: fadeVal }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Đóng bảng"
            onPress={onClose}
            style={styles.sheetDismiss}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheetBody,
            kbPad > 0 ? styles.sheetBodyKeyboard : undefined,
            style,
            { transform: [{ translateY: slideVal }] },
          ]}
        >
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
              {closeSlot ?? (
                <IconButton
                  icon="close"
                  size={32}
                  accessibilityLabel="Đóng"
                  onPress={onClose}
                />
              )}
            </View>
          ) : null}
          {children}
        </Animated.View>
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
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheetScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: componentTokens.modal.scrim,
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
  sheetBodyKeyboard: {
    paddingBottom: spacing[20],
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
