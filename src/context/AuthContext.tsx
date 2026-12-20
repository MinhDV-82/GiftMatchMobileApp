import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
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
  type DeleteAccountPayload,
} from '@/services';
import { resetAppStore, store } from '@/store';
import type { GuestSessionDraft, LoginRes, User } from '@/types';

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
  setSession: (res: LoginRes) => Promise<void>;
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
            setUser(me);
            setIsGuest(false);
          } catch {
            await clearTokens();
            await setBoolFlag(STORAGE_KEYS.guestMode, true);
            if (!active) {
              return;
            }
            setUser(null);
            setIsGuest(true);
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

  const setSession = useCallback(async (res: LoginRes) => {
    await saveTokens(res.token, res.refreshToken);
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
    try {
      await logout();
    } catch {
      await clearTokens();
    }
    await clearTokens();
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    store.dispatch(resetAppStore());
    setUser(null);
    setIsGuest(false);
  }, []);

  const deleteAccount = useCallback(async (payload?: DeleteAccountPayload) => {
    await deleteAccountPermanent(payload);
    await clearTokens();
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
