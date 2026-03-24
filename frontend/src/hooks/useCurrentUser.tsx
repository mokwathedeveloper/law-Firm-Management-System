'use client';
import { createContext, useContext, useEffect, useState, useRef, ReactNode, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { User, Role, can } from '@/types';
import { useRouter, usePathname } from 'next/navigation';

import { apolloClient } from '@/lib/apollo';
import { GET_ME } from '@/lib/graphql';

interface UserContextType {
  user: User | null;
  loading: boolean;
  role: Role | undefined;
  can: (permission: string) => boolean;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (!loading && user?.password_reset_required && pathname !== '/settings/password' && pathname !== '/login') {
      router.push('/settings/password');
    }
  }, [user, loading, pathname, router]);

  const fetchProfile = useCallback(async () => {
    try {
      const { data, error } = await apolloClient.query({
        query: GET_ME,
        fetchPolicy: 'network-only'
      });
      
      if (error || !data?.me) {
        return null;
      }
      return data.me as User;
    } catch (err) {
      console.error('Profile fetch crash:', err);
      return null;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const profile = await fetchProfile();
        setUser(profile);
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Auth refresh crash:', err);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, [fetchProfile]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    apolloClient.clearStore();
    router.push('/login');
  }, [router]);

  useEffect(() => {
    let mounted = true;

    let initialised = false;

    // Guard against React StrictMode double-invoke
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    // Do an initial session check so loading resolves immediately on mount
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return;
      initialised = true;
      if (session?.user) {
        const profile = await fetchProfile();
        if (mounted) setUser(profile);
      }
      if (mounted) setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        setUser(null);
        apolloClient.clearStore();
        router.push('/login');
        setLoading(false);
      } else if (event === 'SIGNED_IN') {
        // Skip the first SIGNED_IN fired on mount — already handled by getSession() above
        if (!initialised) return;
        if (session?.user) {
          const profile = await fetchProfile();
          if (mounted) setUser(profile);
        }
        if (mounted) setLoading(false);
      }
      // TOKEN_REFRESHED: JWT rotated but profile unchanged — no re-fetch needed
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile, router]);

  const value = useMemo(() => ({
    user,
    loading,
    role: user?.role,
    can: (permission: string) => can(user, permission),
    refreshUser,
    signOut
  }), [user, loading, refreshUser, signOut]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useCurrentUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useCurrentUser must be used within a UserProvider');
  }
  return context;
}
