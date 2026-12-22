import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { STORAGE_KEYS } from '@/config';
import type { LoginRes, User } from '@/types';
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
import { parseApiErr } from '@/utils';

export interface PendingLogin {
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
  blockedIds: number[];
  pendingLogin: React.RefObject<PendingLogin | null>;
  completeOnboarding: () => Promise<void>;
  acceptAiConsent: () => Promise<void>;
  enterGuest: () => Promise<void>;
  setSession: (res: LoginRes, remember?: boolean) => Promise<void>;
  refreshProfile: () => Promise<User | null>;
  signOut: () => Promise<void>;
  deleteAccount: (payload?: DeleteAccountPayload) => Promise<void>;
  addBlockedId: (id: number) => Promise<void>;
  removeBlockedId: (id: number) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(false);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [hasAcceptedAiConsent, setHasAcceptedAiConsent] = useState(false);
  const [blockedIds, setBlockedIds] = useState<number[]>([]);
  const pendingLogin = useRef<PendingLogin | null>(null);

  useEffect(() => {
    async function loadInit() {
      try {
        const [onb, aiOk, guestFlag, blocked, tok] = await Promise.all([
          getBoolFlag(STORAGE_KEYS.onboardingDone),
          getBoolFlag(STORAGE_KEYS.aiConsentDone),
          getBoolFlag(STORAGE_KEYS.guestMode),
          getJsonItem<number[]>(STORAGE_KEYS.blockedIds),
          getTokens(),
        ]);
        setHasSeenOnboarding(onb);
        setHasAcceptedAiConsent(aiOk);
        setBlockedIds(Array.isArray(blocked) ? blocked : []);

        if (tok?.token) {
          try {
            const me = await getMe();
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
          setIsGuest(guestFlag);
        }
      } finally {
        setLoading(false);
      }
    }
    loadInit();
  }, []);

  async function completeOnboarding() {
    await setBoolFlag(STORAGE_KEYS.onboardingDone, true);
    setHasSeenOnboarding(true);
  }

  async function acceptAiConsent() {
    await setBoolFlag(STORAGE_KEYS.aiConsentDone, true);
    setHasAcceptedAiConsent(true);
  }

  async function enterGuest() {
    await setBoolFlag(STORAGE_KEYS.guestMode, true);
    setUser(null);
    setIsGuest(true);
  }

  async function setSession(res: LoginRes, remember = true) {
    if (!res?.token || !res.refreshToken || !res.user?.id) {
      throw new Error('Không nhận được phiên đăng nhập. Vui lòng thử lại.');
    }
    await saveTokens(res.token, res.refreshToken, remember);
    pendingLogin.current = null;
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    setUser(res.user);
    setIsGuest(false);
  }

  async function refreshProfile() {
    try {
      const me = await getMe();
      if (!me?.id) {
        return null;
      }
      setUser(me);
      setIsGuest(false);
      return me;
    } catch {
      return null;
    }
  }

  async function signOut() {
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
  }

  async function deleteAccount(payload?: DeleteAccountPayload) {
    await deleteAccountPermanent(payload);
    await clearTokens();
    await signOutGoogle();
    await removeItem(STORAGE_KEYS.blockedIds);
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    store.dispatch(resetAppStore());
    setUser(null);
    setIsGuest(false);
    setBlockedIds([]);
  }

  async function addBlockedId(id: number) {
    const next = blockedIds.includes(id) ? blockedIds : [...blockedIds, id];
    setBlockedIds(next);
    await setJsonItem(STORAGE_KEYS.blockedIds, next);
  }

  async function removeBlockedId(id: number) {
    const next = blockedIds.filter(item => item !== id);
    setBlockedIds(next);
    await setJsonItem(STORAGE_KEYS.blockedIds, next);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isGuest,
        hasSeenOnboarding,
        hasAcceptedAiConsent,
        blockedIds,
        pendingLogin,
        completeOnboarding,
        acceptAiConsent,
        enterGuest,
        setSession,
        refreshProfile,
        signOut,
        deleteAccount,
        addBlockedId,
        removeBlockedId,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
