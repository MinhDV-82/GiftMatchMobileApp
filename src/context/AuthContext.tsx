import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { STORAGE_KEYS } from '@/config';
import { resetTo } from '@/navigation/navRef';
import type { LoginRes, User } from '@/types';
import {
  bumpAuthEpoch,
  clearTokens,
  getBoolFlag,
  getMe,
  getTokens,
  logout,
  saveTokens,
  setBoolFlag,
  setUnauthorizedHandler,
  signOutGoogle,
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
  hasSeenOnboarding: boolean;
  hasAcceptedAiConsent: boolean;
  pendingLogin: React.RefObject<PendingLogin | null>;
  completeOnboarding: () => Promise<void>;
  acceptAiConsent: () => Promise<void>;
  setSession: (res: LoginRes, remember?: boolean) => Promise<void>;
  refreshProfile: () => Promise<User | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function aiConsentKey(userId: number): string {
  return `${STORAGE_KEYS.aiConsentPrefix}${userId}`;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [hasAcceptedAiConsent, setHasAcceptedAiConsent] = useState(false);
  const pendingLogin = useRef<PendingLogin | null>(null);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      bumpAuthEpoch();
      pendingLogin.current = null;
      clearTokens().catch(() => {});
      store.dispatch(resetAppStore());
      setUser(null);
      setHasAcceptedAiConsent(false);
      resetTo('Login', {
        redirectNote: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
      });
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    async function loadInit() {
      try {
        const [onb, tok] = await Promise.all([
          getBoolFlag(STORAGE_KEYS.onboardingDone),
          getTokens(),
        ]);
        setHasSeenOnboarding(onb);

        if (tok?.token) {
          try {
            const me = await getMe();
            if (!me?.id) {
              await clearTokens();
              return;
            }
            const aiOk = await getBoolFlag(aiConsentKey(me.id));
            setUser(me);
            setHasAcceptedAiConsent(aiOk);
          } catch (err) {
            const { status } = parseApiErr(err);
            if (status === 401 || status === 403) {
              await clearTokens();
            }
          }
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
    if (user?.id) {
      await setBoolFlag(aiConsentKey(user.id), true);
    }
    setHasAcceptedAiConsent(true);
  }

  async function setSession(res: LoginRes, remember = true) {
    if (!res?.token || !res.refreshToken || !res.user?.id) {
      throw new Error('Không nhận được phiên đăng nhập. Vui lòng thử lại.');
    }
    await saveTokens(res.token, res.refreshToken, remember);
    pendingLogin.current = null;
    const aiOk = await getBoolFlag(aiConsentKey(res.user.id));
    setHasAcceptedAiConsent(aiOk);
    setUser(res.user);
  }

  async function refreshProfile() {
    try {
      const me = await getMe();
      if (!me?.id) {
        return null;
      }
      setUser(me);
      return me;
    } catch {
      return null;
    }
  }

  async function signOut() {
    bumpAuthEpoch();
    pendingLogin.current = null;
    try {
      await logout();
    } catch {
      await clearTokens();
    }
    await clearTokens();
    await signOutGoogle();
    store.dispatch(resetAppStore());
    setHasAcceptedAiConsent(false);
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        hasSeenOnboarding,
        hasAcceptedAiConsent,
        pendingLogin,
        completeOnboarding,
        acceptAiConsent,
        setSession,
        refreshProfile,
        signOut,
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
