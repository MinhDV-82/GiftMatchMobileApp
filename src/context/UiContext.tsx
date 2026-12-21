import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState, StyleSheet, View, type ViewStyle } from 'react-native';
import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AppText,
  BlockUserModal,
  ConfirmModal,
  GiGiConsentModal,
  Icon,
  ReportSheet,
  ToastBar,
} from '@/components';
import { useAuth } from '@/context/AuthContext';
import { goTo } from '@/navigation/navRef';
import { blockUser, submitReport } from '@/services/safetyApi';
import { borderWidth, colors, sizing, spacing } from '@/theme';
import type {
  ReportReason,
  ReportTargetType,
  RootStackParamList,
} from '@/types';
import { parseApiErr } from '@/utils';

export interface ToastOpts {
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

export interface ReportTarget {
  targetType: ReportTargetType;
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
  isOffline: boolean;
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

function checkOffline(net: NetInfoState): boolean {
  if (net.isConnected === false) {
    return true;
  }
  if (net.isInternetReachable === false) {
    return true;
  }
  return false;
}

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

export interface UiProviderProps {
  children: React.ReactNode;
}

export function UiProvider({ children }: UiProviderProps) {
  const insets = useSafeAreaInsets();
  const { user, hasAcceptedAiConsent, acceptAiConsent, addBlockedId } =
    useAuth();
  const [isOffline, setIsOffline] = useState(false);
  const [toast, setToast] = useState<ToastState>({ visible: false, msg: '' });
  const [authNote, setAuthNote] = useState<string | null>(null);
  const [aiConsentVisible, setAiConsentVisible] = useState(false);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportErr, setReportErr] = useState<string | null>(null);
  const [blockTarget, setBlockTarget] = useState<BlockUserTarget | null>(null);
  const [blockLoading, setBlockLoading] = useState(false);
  const [blockErr, setBlockErr] = useState<string | null>(null);
  const pendingGigiRef = useRef<RootStackParamList['GigiChat']>(undefined);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  const showToast = useCallback((msg: string, opts?: ToastOpts) => {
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
  }, []);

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
        note ??
          'Đăng nhập tài khoản GiftMatch để lưu và đồng bộ dữ liệu của bạn.',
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

  const openReport = useCallback((target: ReportTarget) => {
    setReportErr(null);
    setReportTarget(target);
  }, []);

  const openBlockUser = useCallback(
    (target: BlockUserTarget) => {
      if (
        !requireAuth('Đăng nhập tài khoản GiftMatch để chặn người dùng này.')
      ) {
        return;
      }
      setBlockErr(null);
      setBlockTarget(target);
    },
    [requireAuth],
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

  const handleDeclineAi = useCallback(() => {
    setAiConsentVisible(false);
    pendingGigiRef.current = undefined;
    goTo('Catalog');
  }, []);

  const handleOpenPrivacy = useCallback(() => {
    setAiConsentVisible(false);
    goTo('PrivacyTerms', { tab: 'privacy' });
  }, []);

  const handleSubmitReport = useCallback(
    async (reason: ReportReason, description?: string) => {
      if (!reportTarget) {
        return;
      }
      setReportLoading(true);
      setReportErr(null);
      try {
        const res = await submitReport({
          targetType: reportTarget.targetType,
          targetId: reportTarget.targetId,
          reason,
          description,
        });
        const sla = res?.slaHours ?? 24;
        setReportTarget(null);
        showToast(`Đã gửi báo cáo. GiftMatch sẽ xử lý trong ${sla} giờ.`);
      } catch (err) {
        setReportErr(parseApiErr(err).message);
      } finally {
        setReportLoading(false);
      }
    },
    [reportTarget, showToast],
  );

  const handleConfirmBlock = useCallback(async () => {
    if (!blockTarget) {
      return;
    }
    setBlockLoading(true);
    setBlockErr(null);
    try {
      await blockUser(blockTarget.userId, blockTarget.reason);
      addBlockedId(blockTarget.userId);
      const cb = blockTarget.onBlocked;
      setBlockTarget(null);
      cb?.();
      showToast('Đã chặn người dùng và ẩn toàn bộ nội dung liên quan.');
    } catch (err) {
      setBlockErr(parseApiErr(err).message);
    } finally {
      setBlockLoading(false);
    }
  }, [addBlockedId, blockTarget, showToast]);

  const val = useMemo<UiContextValue>(
    () => ({
      isOffline,
      showToast,
      hideToast,
      requireAuth,
      openGigi,
      openReport,
      openBlockUser,
    }),
    [
      isOffline,
      showToast,
      hideToast,
      requireAuth,
      openGigi,
      openReport,
      openBlockUser,
    ],
  );

  const topPad: ViewStyle = {
    paddingTop: Math.max(insets.top, spacing[8]) + spacing[6],
  };
  const toastBottom: ViewStyle = {
    bottom:
      Math.max(insets.bottom, spacing[12]) + sizing.tabBarHeight + spacing[20],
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

        <GiGiConsentModal
          visible={aiConsentVisible}
          onAgree={handleAgreeAi}
          onDecline={handleDeclineAi}
          onOpenPrivacy={handleOpenPrivacy}
        />

        <ReportSheet
          visible={reportTarget !== null}
          targetLabel={reportTarget ? defaultTargetLabel(reportTarget) : ''}
          loading={reportLoading}
          error={reportErr}
          onSubmit={handleSubmitReport}
          onClose={() => {
            if (!reportLoading) {
              setReportTarget(null);
            }
          }}
        />

        <BlockUserModal
          visible={blockTarget !== null}
          userName={blockTarget?.userName ?? ''}
          loading={blockLoading}
          error={blockErr}
          onConfirm={handleConfirmBlock}
          onCancel={() => {
            if (!blockLoading) {
              setBlockTarget(null);
            }
          }}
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
});
