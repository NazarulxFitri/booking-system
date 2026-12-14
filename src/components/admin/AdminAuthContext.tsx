'use client';

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '@/lib/firebase';

interface AdminUser {
  email: string;
  isDemo: boolean;
}

interface AdminAuthContextValue {
  user: AdminUser | null;
  loading: boolean;
  isDemoMode: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => Promise<void>;
}

const DEMO_SESSION_KEY = 'bs_demo_admin_session';

const AdminAuthContext = createContext<AdminAuthContextValue>({
  user: null,
  loading: true,
  isDemoMode: true,
  login: async () => {},
  loginDemo: () => {},
  logout: async () => {},
});

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const isDemoMode = !isFirebaseConfigured();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isDemoMode) {
      try {
        const saved = window.sessionStorage.getItem(DEMO_SESSION_KEY);
        if (saved) {
          setUser({ email: saved, isDemo: true });
        }
      } catch {
        // ignore storage errors
      }
      setLoading(false);
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (fbUser: User | null) => {
      if (fbUser) {
        setUser({ email: fbUser.email ?? 'admin', isDemo: false });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [isDemoMode]);

  const login = async (email: string, password: string) => {
    if (isDemoMode) {
      const demoEmail = email.trim() || 'admin@demo.my';
      window.sessionStorage.setItem(DEMO_SESSION_KEY, demoEmail);
      setUser({ email: demoEmail, isDemo: true });
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) throw new Error('Firebase Auth is not initialized.');
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const loginDemo = () => {
    const demoEmail = 'admin@aureliastudio.my';
    window.sessionStorage.setItem(DEMO_SESSION_KEY, demoEmail);
    setUser({ email: demoEmail, isDemo: true });
  };

  const logout = async () => {
    if (isDemoMode) {
      window.sessionStorage.removeItem(DEMO_SESSION_KEY);
      setUser(null);
      return;
    }
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, isDemoMode, login, loginDemo, logout }),
    [user, loading, isDemoMode]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
