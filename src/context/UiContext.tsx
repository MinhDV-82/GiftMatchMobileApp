import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, Modal, StyleSheet, View, type ViewStyle } from 'react-native';
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  Button,
  ConfirmModal,
  Icon,
  TextLink,
  ToastBar,
} from '@/components';
import { useAuth } from '@/context/AuthContext';
import { goTo } from '@/navigation/navRef';
import {
  borderWidth,
  colors,
  componentTokens,
  shadows,
  sizing,
  spacing,
} from '@/theme';
import type { RootStackParamList } from '@/types';

export interface ToastOpts {
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

export interface UiContextValue {
  isOffline: boolean;
  showToast: (msg: string, opts?: ToastOpts) => void;
  hideToast: () => void;
  requireAuth: (note?: string, onAuthed?: () => void) => boolean;
  openGigi: (params?: RootStackParamList['GigiChat']) => void;
}

interface ToastState {
  visible: boolean;
  msg: string;
  actionLabel?: string;
  onAction?: () => void;
}

const UiContext = createContext<UiContextValue | null>(null);

function checkOffline(net: NetInfoState): boolean {
  if (net.isConnected === false) {
    return true;
  }
  if (net.isInternetReachable === false) {
    return true;
  }
  return false;
}

export interface UiProviderProps {
  children: React.ReactNode;
}

export function UiProvider({ children }: UiProviderProps) {
  const insets = useSafeAreaInsets();
  const { user, hasAcceptedAiConsent, acceptAiConsent } = useAuth();
  const [isOffline, setIsOffline] = useState(false);
  const [toast, setToast] = useState<ToastState>({ visible: false, msg: '' });
  const [authNote, setAuthNote] = useState<string | null>(null);
  const [aiConsentVisible, setAiConsentVisible] = useState(false);
  const pendingGigiRef = useRef<RootStackParamList['GigiChat']>(undefined);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback(
    (msg: string, opts?: ToastOpts) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      setToast({
        visible: true,
        msg,
        actionLabel: opts?.actionLabel,
        onAction: opts?.onAction,
      });
      const dur = opts?.durationMs ?? 3000;
      timerRef.current = setTimeout(() => {
        setToast(prev => ({ ...prev, visible: false }));
        timerRef.current = null;
      }, dur);
    },
    [],
  );

  useEffect(() => {
    const unsubNet = NetInfo.addEventListener(net => {
      setIsOffline(checkOffline(net));
    });

    const appSub = AppState.addEventListener('change', nextState => {
      if (nextState !== 'active') {
        return;
      }
      NetInfo.fetch()
        .then(net => {
          setIsOffline(checkOffline(net));
        })
        .catch(() => {});
    });

    return () => {
      unsubNet();
      appSub.remove();
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const requireAuth = useCallback(
    (note?: string, onAuthed?: () => void): boolean => {
      if (user) {
        onAuthed?.();
        return true;
      }
      setAuthNote(
        note ?? 'Đăng nhập tài khoản GiftMatch để lưu và đồng bộ dữ liệu của bạn.',
      );
      return false;
    },
    [user],
  );

  const openGigi = useCallback(
    (params?: RootStackParamList['GigiChat']) => {
      if (hasAcceptedAiConsent) {
        goTo('GigiChat', params);
        return;
      }
      pendingGigiRef.current = params;
      setAiConsentVisible(true);
    },
    [hasAcceptedAiConsent],
  );

  const handleConfirmLogin = useCallback(() => {
    const note = authNote ?? undefined;
    setAuthNote(null);
    goTo('Login', note ? { redirectNote: note } : undefined);
  }, [authNote]);

  const handleAgreeAi = useCallback(async () => {
    setAiConsentVisible(false);
    await acceptAiConsent();
    goTo('GigiChat', pendingGigiRef.current);
    pendingGigiRef.current = undefined;
  }, [acceptAiConsent]);

  const handleOpenPrivacy = useCallback(() => {
    setAiConsentVisible(false);
    goTo('PrivacyTerms', { tab: 'privacy' });
  }, []);

  const val = useMemo<UiContextValue>(
    () => ({
      isOffline,
      showToast,
      hideToast,
      requireAuth,
      openGigi,
    }),
    [isOffline, showToast, hideToast, requireAuth, openGigi],
  );

  const topPad: ViewStyle = {
    paddingTop: Math.max(insets.top, spacing[8]) + spacing[6],
  };
  const toastBottom: ViewStyle = {
    bottom: Math.max(insets.bottom, spacing[12]) + sizing.tabBarHeight + spacing[20],
  };

  return (
    <UiContext.Provider value={val}>
      <View style={styles.root}>
        {isOffline ? (
          <View style={[styles.offlineBar, topPad]}>
            <Icon name="wifiOff" size="xs" color="textWarning" />
            <AppText variant="caption" color="textWarning">
              Đang ngoại tuyến — kiểm tra kết nối mạng
            </AppText>
          </View>
        ) : null}

        <View style={styles.root}>{children}</View>

        {toast.visible ? (
          <View pointerEvents="box-none" style={[styles.toastWrap, toastBottom]}>
            <ToastBar
              visible={toast.visible}
              message={toast.msg}
              actionLabel={toast.actionLabel}
              onAction={() => {
                toast.onAction?.();
                hideToast();
              }}
            />
          </View>
        ) : null}

        <ConfirmModal
          visible={authNote !== null}
          title="Cần đăng nhập"
          message={authNote ?? ''}
          confirmLabel="Đăng nhập ngay"
          cancelLabel="Để sau"
          onConfirm={handleConfirmLogin}
          onCancel={() => setAuthNote(null)}
        />

        <Modal
          visible={aiConsentVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setAiConsentVisible(false)}
        >
          <View style={styles.backdrop}>
            <View style={styles.modalCard}>
              <AppText variant="h2Section" color="textPrimary">
                Trước khi trò chuyện cùng GiGi AI
              </AppText>
              <AppText variant="bodyCompact" color="textSecondary">
                GiftMatch chỉ gửi tiêu chí chọn quà (quan hệ, dịp tặng, sở thích, ngân sách) qua máy chủ tới dịch vụ AI đối tác để tạo gợi ý. Không gửi mật khẩu, email hay số điện thoại của bạn.
              </AppText>
              <TextLink
                label="Đọc chi tiết Chính sách bảo mật dữ liệu AI"
                onPress={handleOpenPrivacy}
              />
              <View style={styles.modalBtns}>
                <Button
                  label="Đồng ý & Bắt đầu hỏi GiGi"
                  variant="primary"
                  size="md"
                  fullWidth
                  onPress={handleAgreeAi}
                />
                <Button
                  label="Để sau"
                  variant="ghost"
                  size="sm"
                  fullWidth
                  onPress={() => setAiConsentVisible(false)}
                />
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </UiContext.Provider>
  );
}

export function useUi(): UiContextValue {
  const ctx = useContext(UiContext);
  if (!ctx) {
    throw new Error('useUi must be used inside UiProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  offlineBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[6],
    backgroundColor: colors.warningSoft,
    paddingBottom: spacing[8],
    paddingHorizontal: spacing[16],
    borderBottomWidth: borderWidth.hairline,
    borderBottomColor: colors.borderGold,
  },
  toastWrap: {
    position: 'absolute',
    left: spacing.screenMargin,
    right: spacing.screenMargin,
  },
  backdrop: {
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
  modalBtns: {
    gap: spacing[6],
    marginTop: spacing[4],
  },
});
