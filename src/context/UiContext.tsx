import React, { createContext, useContext, useRef, useState } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  BlockUserModal,
  ConfirmModal,
  GiGiConsentModal,
  ReportSheet,
  ToastBar,
} from '@/components';
import { useAuth } from '@/context/AuthContext';
import { goTo } from '@/navigation/navRef';
import { blockUser, submitReport } from '@/services/safetyApi';
import { sizing, spacing } from '@/theme';
import type { ReportPayload, RootStackParamList } from '@/types';
import { parseApiErr } from '@/utils';

export interface ToastOpts {
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

export interface ReportTarget {
  targetType: ReportPayload['targetType'];
  targetId: string;
  targetLabel?: string;
}

export interface BlockUserTarget {
  userId: number;
  userName: string;
  reason?: string;
  onBlocked?: () => void;
}

export interface UiContextValue {
  showToast: (msg: string, opts?: ToastOpts) => void;
  hideToast: () => void;
  requireAuth: (note?: string, onAuthed?: () => void) => boolean;
  openGigi: (params?: RootStackParamList['GigiChat']) => void;
  openReport: (target: ReportTarget) => void;
  openBlockUser: (target: BlockUserTarget) => void;
}

interface ToastState {
  visible: boolean;
  msg: string;
  actionLabel?: string;
  onAction?: () => void;
}

const UiContext = createContext<UiContextValue | null>(null);

function defaultTargetLabel(target: ReportTarget): string {
  if (target.targetLabel) {
    return target.targetLabel;
  }
  if (target.targetType === 'GIGI_AI') {
    return 'Phản hồi từ GiGi AI';
  }
  if (target.targetType === 'WISHLIST') {
    return `Wishlist #${target.targetId}`;
  }
  return `Người dùng #${target.targetId}`;
}

export function UiProvider({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { user, hasAcceptedAiConsent, acceptAiConsent, addBlockedId } =
    useAuth();
  const [toast, setToast] = useState<ToastState>({ visible: false, msg: '' });
  const [authNote, setAuthNote] = useState<string | null>(null);
  const [aiModal, setAiModal] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportErr, setReportErr] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<BlockUserTarget | null>(null);
  const [blockLoading, setBlockLoading] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);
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

  function openReport(target: ReportTarget) {
    setReportErr(null);
    setReportTarget(target);
  }

  function openBlockUser(target: BlockUserTarget) {
    if (!requireAuth('Đăng nhập tài khoản GiftMatch để chặn người dùng này.')) {
      return;
    }
    setBlockErr(null);
    setBlockTarget(target);
  }

  async function handleAgreeAi() {
    setAiModal(false);
    await acceptAiConsent();
    goTo('GigiChat', pendingGigi.current);
    pendingGigi.current = undefined;
  }

  async function handleSubmitReport(
    reason: ReportPayload['reason'],
    description?: string,
  ) {
    if (!reportTarget) {
      return;
    }
    setReportLoading(true);
    setReportErr(null);
    try {
      await submitReport({
        targetType: reportTarget.targetType,
        targetId: reportTarget.targetId,
        reason,
        description,
      });
      setReportTarget(null);
      showToast('Đã gửi báo cáo. GiftMatch sẽ xử lý trong 24 giờ.');
    } catch (err) {
      setReportErr(parseApiErr(err).message);
    } finally {
      setReportLoading(false);
    }
  }

  async function handleConfirmBlock() {
    if (!blockTarget) {
      return;
    }
    setBlockLoading(true);
    setBlockErr(null);
    try {
      await blockUser(blockTarget.userId, blockTarget.reason);
      await addBlockedId(blockTarget.userId);
      const done = blockTarget.onBlocked;
      const name = blockTarget.userName;
      setBlockTarget(null);
      showToast(`Đã chặn ${name}.`);
      done?.();
    } catch (err) {
      setBlockErr(parseApiErr(err).message);
    } finally {
      setBlockLoading(false);
    }
  }

  const toastBottom: ViewStyle = {
    bottom:
      Math.max(insets.bottom, spacing[12]) + sizing.tabBarHeight + spacing[20],
  };

  return (
    <UiContext.Provider
      value={{
        showToast,
        hideToast,
        requireAuth,
        openGigi,
        openReport,
        openBlockUser,
      }}
    >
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

        <GiGiConsentModal
          visible={aiModal}
          onAgree={handleAgreeAi}
          onDecline={() => {
            setAiModal(false);
            pendingGigi.current = undefined;
            goTo('Catalog');
          }}
          onOpenPrivacy={() => {
            setAiModal(false);
            goTo('PrivacyTerms', { tab: 'privacy' });
          }}
        />

        <ReportSheet
          visible={reportTarget !== null}
          targetLabel={reportTarget ? defaultTargetLabel(reportTarget) : ''}
          loading={reportLoading}
          error={reportErr}
          onSubmit={handleSubmitReport}
          onClose={() => setReportTarget(null)}
        />

        <BlockUserModal
          visible={blockTarget !== null}
          userName={blockTarget?.userName ?? ''}
          loading={blockLoading}
          error={blockErr}
          onConfirm={handleConfirmBlock}
          onCancel={() => setBlockTarget(null)}
        />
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
});
