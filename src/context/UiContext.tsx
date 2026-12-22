import React, { createContext, useContext, useRef, useState } from 'react';
import { Modal, StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, ConfirmModal, TextLink, ToastBar } from '@/components';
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

export function UiProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { user, hasAcceptedAiConsent, acceptAiConsent } = useAuth();
  const [toast, setToast] = useState<ToastState>({ visible: false, msg: '' });
  const [authNote, setAuthNote] = useState<string | null>(null);
  const [aiModal, setAiModal] = useState(false);
  const pendingGigi = useRef<RootStackParamList['GigiChat']>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function hideToast() {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    setToast(prev => ({ ...prev, visible: false }));
  }

  function showToast(msg: string, opts?: ToastOpts) {
    if (timer.current) {
      clearTimeout(timer.current);
    }
    setToast({
      visible: true,
      msg,
      actionLabel: opts?.actionLabel,
      onAction: opts?.onAction,
    });
    timer.current = setTimeout(() => {
      setToast(prev => ({ ...prev, visible: false }));
      timer.current = null;
    }, opts?.durationMs ?? 3000);
  }

  function requireAuth(note?: string, onAuthed?: () => void): boolean {
    if (user) {
      onAuthed?.();
      return true;
    }
    setAuthNote(
      note ??
        'Đăng nhập tài khoản GiftMatch để lưu và đồng bộ dữ liệu của bạn.',
    );
    return false;
  }

  function openGigi(params?: RootStackParamList['GigiChat']) {
    if (hasAcceptedAiConsent) {
      goTo('GigiChat', params);
      return;
    }
    pendingGigi.current = params;
    setAiModal(true);
  }

  async function handleAgreeAi() {
    setAiModal(false);
    await acceptAiConsent();
    goTo('GigiChat', pendingGigi.current);
    pendingGigi.current = undefined;
  }

  const toastBottom: ViewStyle = {
    bottom:
      Math.max(insets.bottom, spacing[12]) + sizing.tabBarHeight + spacing[20],
  };

  return (
    <UiContext.Provider value={{ showToast, hideToast, requireAuth, openGigi }}>
      <View style={styles.root}>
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
          onConfirm={() => {
            const note = authNote ?? undefined;
            setAuthNote(null);
            goTo('Login', note ? { redirectNote: note } : undefined);
          }}
          onCancel={() => setAuthNote(null)}
        />

        <Modal
          visible={aiModal}
          transparent
          animationType="fade"
          onRequestClose={() => setAiModal(false)}
        >
          <View style={styles.backdrop}>
            <View style={styles.modalCard}>
              <AppText variant="h2Section" color="textPrimary">
                Trước khi trò chuyện cùng GiGi AI
              </AppText>
              <AppText variant="bodyCompact" color="textSecondary">
                GiftMatch chỉ gửi tiêu chí chọn quà (quan hệ, dịp tặng, sở
                thích, ngân sách) qua máy chủ tới dịch vụ AI để tạo gợi ý. Không
                gửi mật khẩu, email hay số điện thoại của bạn.
              </AppText>
              <TextLink
                label="Đọc chi tiết Chính sách bảo mật dữ liệu AI"
                onPress={() => {
                  setAiModal(false);
                  goTo('PrivacyTerms', { tab: 'privacy' });
                }}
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
                  onPress={() => setAiModal(false)}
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
