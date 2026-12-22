import React, { createContext, useContext, useEffect, useState } from 'react';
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
  type DeleteAccountPayload,
} from '@/services';
import { resetAppStore, store } from '@/store';

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isGuest: boolean;
  hasSeenOnboarding: boolean;
  hasAcceptedAiConsent: boolean;
  blockedIds: number[];
  completeOnboarding: () => Promise<void>;
  acceptAiConsent: () => Promise<void>;
  enterGuest: () => Promise<void>;
  setSession: (res: LoginRes) => Promise<void>;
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
            setUser(me);
            setIsGuest(false);
          } catch {
            await clearTokens();
            await setBoolFlag(STORAGE_KEYS.guestMode, true);
            setUser(null);
            setIsGuest(true);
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

  async function setSession(res: LoginRes) {
    await saveTokens(res.token, res.refreshToken);
    await setBoolFlag(STORAGE_KEYS.guestMode, false);
    setUser(res.user);
    setIsGuest(false);
  }

  async function refreshProfile() {
    try {
      const me = await getMe();
      setUser(me);
      setIsGuest(false);
      return me;
    } catch {
      return null;
    }
  }

  async function signOut() {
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
  }

  async function deleteAccount(payload?: DeleteAccountPayload) {
    await deleteAccountPermanent(payload);
    await clearTokens();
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
