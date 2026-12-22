import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { STORAGE_KEYS } from '@/config';
import {
  clearTokens,
  deleteAccountPermanent,
  getBoolFlag,
  getJsonItem,
  getMe,
  getTokens,
  logout,
  removeItem,
  saveTokens,
  setBoolFlag,
  setJsonItem,
  signOutGoogle,
  type DeleteAccountPayload,
} from '@/services';
import { resetAppStore, store } from '@/store';
import type { GuestSessionDraft, LoginRes, User } from '@/types';
import { parseApiErr } from '@/utils';

interface PendingLogin {
  email: string;
  password: string;
  remember: boolean;
}

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isGuest: boolean;
  hasSeenOnboarding: boolean;
  hasAcceptedAiConsent: boolean;
  guestDraft: GuestSessionDraft | null;
  blockedIds: number[];
  completeOnboarding: () => Promise<void>;
  acceptAiConsent: () => Promise<void>;
  enterGuest: () => Promise<void>;
  setSession: (res: LoginRes, remember?: boolean) => Promise<void>;
  pendingLogin: React.RefObject<PendingLogin | null>;
  refreshProfile: () => Promise<User | null>;
  signOut: () => Promise<void>;
  deleteAccount: (payload?: DeleteAccountPayload) => Promise<void>;
  saveGuestDraft: (draft: GuestSessionDraft | null) => Promise<void>;
  addBlockedId: (id: number) => Promise<void>;
  removeBlockedId: (id: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [hasAcceptedAiConsent, setHasAcceptedAiConsent] = useState(false);
  const [guestDraft, setGuestDraft] = useState<GuestSessionDraft | null>(null);
  const [blockedIds, setBlockedIds] = useState<number[]>([]);
  const pendingLogin = useRef<PendingLogin | null>(null);

  useEffect(() => {
    let active = true;

    async function hydrate() {
      try {
        const [onb, aiOk, guestFlag, draft, blocked, tok] = await Promise.all([
          getBoolFlag(STORAGE_KEYS.onboardingDone),
          getBoolFlag(STORAGE_KEYS.aiConsentDone),
          getBoolFlag(STORAGE_KEYS.guestMode),
          getJsonItem<GuestSessionDraft>(STORAGE_KEYS.guestDraft),
          getJsonItem<number[]>(STORAGE_KEYS.blockedIds),
          getTokens(),
        ]);

        if (!active) {
          return;
        }

        setHasSeenOnboarding(onb);
        setHasAcceptedAiConsent(aiOk);
        setGuestDraft(draft);
        setBlockedIds(Array.isArray(blocked) ? blocked : []);

        if (tok?.token) {
          try {
            const me = await getMe();
            if (!active) {
              return;
            }
            if (!me?.id) {
              await clearTokens();
              return;
            }
            setUser(me);
            setIsGuest(false);
          } catch (err) {
            const { status } = parseApiErr(err);
            if (status === 401 || status === 403) {
              await clearTokens();
            }
          }
        } else {
          setUser(null);
          setIsGuest(guestFlag);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    hydrate();

    return () => {
      active = false;
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    await setBoolFlag(STORAGE_KEYS.onboardingDone, true);
    setHasSeenOnboarding(true);
  }, []);

  const acceptAiConsent = useCallback(async () => {
    await setBoolFlag(STORAGE_KEYS.aiConsentDone, true);
    setHasAcceptedAiConsent(true);
  }, []);

  const enterGuest = useCallback(async () => {
    await setBoolFlag(STORAGE_KEYS.guestMode, true);
    setUser(null);
    setIsGuest(true);
  }, []);

  const setSession = useCallback(async (res: LoginRes, remember = true) => {
    if (!res?.token || !res.refreshToken || !res.user?.id) {
      throw new Error('Không nhận được phiên đăng nhập. Vui lòng thử lại.');
    }
    await saveTokens(res.token, res.refreshToken, remember);
    pendingLogin.current = null;
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    setUser(res.user);
    setIsGuest(false);
  }, []);

  const refreshProfile = useCallback(async (): Promise<User | null> => {
    try {
      const me = await getMe();
      setUser(me);
      setIsGuest(false);
      return me;
    } catch {
      return null;
    }
  }, []);

  const signOut = useCallback(async () => {
    pendingLogin.current = null;
    try {
      await logout();
    } catch {
      await clearTokens();
    }
    await clearTokens();
    await signOutGoogle();
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    store.dispatch(resetAppStore());
    setUser(null);
    setIsGuest(false);
  }, []);

  const deleteAccount = useCallback(async (payload?: DeleteAccountPayload) => {
    await deleteAccountPermanent(payload);
    await clearTokens();
    await signOutGoogle();
    await Promise.all([
      removeItem(STORAGE_KEYS.guestDraft),
      removeItem(STORAGE_KEYS.blockedIds),
      setBoolFlag(STORAGE_KEYS.guestMode, false),
    ]);
    store.dispatch(resetAppStore());
    setUser(null);
    setIsGuest(false);
    setGuestDraft(null);
    setBlockedIds([]);
  }, []);

  const saveGuestDraft = useCallback(
    async (draft: GuestSessionDraft | null) => {
      if (draft === null) {
        await removeItem(STORAGE_KEYS.guestDraft);
        setGuestDraft(null);
        return;
      }
      await setJsonItem(STORAGE_KEYS.guestDraft, draft);
      setGuestDraft(draft);
    },
    [],
  );

  const addBlockedId = useCallback(async (id: number) => {
    setBlockedIds(prev => {
      const next = prev.includes(id) ? prev : [...prev, id];
      setJsonItem(STORAGE_KEYS.blockedIds, next);
      return next;
    });
  }, []);

  const removeBlockedId = useCallback(async (id: number) => {
    setBlockedIds(prev => {
      const next = prev.filter(item => item !== id);
      setJsonItem(STORAGE_KEYS.blockedIds, next);
      return next;
    });
  }, []);

  const val = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isGuest,
      hasSeenOnboarding,
      hasAcceptedAiConsent,
      guestDraft,
      blockedIds,
      completeOnboarding,
      acceptAiConsent,
      enterGuest,
      setSession,
      pendingLogin,
      refreshProfile,
      signOut,
      deleteAccount,
      saveGuestDraft,
      addBlockedId,
      removeBlockedId,
    }),
    [
      user,
      loading,
      isGuest,
      hasSeenOnboarding,
      hasAcceptedAiConsent,
      guestDraft,
      blockedIds,
      completeOnboarding,
      acceptAiConsent,
      enterGuest,
      setSession,
      refreshProfile,
      signOut,
      deleteAccount,
      saveGuestDraft,
      addBlockedId,
      removeBlockedId,
    ],
  );

  return <AuthContext.Provider value={val}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
