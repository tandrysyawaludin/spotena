'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { AuthChangeEvent, Session } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';

import { getMe } from '@/api/auth';
import { setApiRedirector } from '@/api/client';
import { publicEnv } from '@/lib/env';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import type { User } from '@/types';

interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  // No Supabase config (e.g. local dev without env) means there is no auth
  // state to wait for, so start unblocked instead of setting it in an effect.
  const [isLoading, setIsLoading] = useState(
    () => Boolean(publicEnv.supabaseUrl && publicEnv.supabaseAnonKey),
  );
  /**
   * `undefined` until the first auth event arrives. Distinguishing it from
   * `null` (signed out) is what makes the initial INITIAL_SESSION event
   * always pass the "did the account change?" check below.
   */
  const sessionUserId = useRef<string | null | undefined>(undefined);

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await getMe();
      setUser(data.user);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    setApiRedirector((href) => router.replace(href));
  }, [router]);

  useEffect(() => {
    // Creating a client with an empty URL throws, and an exception here
    // replaces the whole page with Next's "couldn't load" screen. isLoading
    // already starts false without config (see the useState initializer).
    if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) {
      return;
    }

    const supabase = getSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event: AuthChangeEvent, session: Session | null) => {
      const id = session?.user.id ?? null;
      // TOKEN_REFRESHED fires on a timer; only the account actually changing
      // is worth another /me round-trip.
      if (id === sessionUserId.current) {
        setIsLoading(false);
        return;
      }
      sessionUserId.current = id;

      if (!id) {
        setUser(null);
        setIsLoading(false);
        return;
      }
      void refreshUser().finally(() => setIsLoading(false));
    });

    return () => subscription.unsubscribe();
  }, [refreshUser]);

  const signOut = useCallback(async () => {
    if (publicEnv.supabaseUrl && publicEnv.supabaseAnonKey) {
      await getSupabaseBrowserClient().auth.signOut();
    }
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
