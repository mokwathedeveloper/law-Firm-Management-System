'use client';
import { createContext, useContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { User, Role, can } from '@/types';
import { useRouter } from 'next/navigation';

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

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      
      if (event === 'SIGNED_OUT') {
        setUser(null);
        apolloClient.clearStore();
        router.push('/login');
      } else if (session?.user) {
        const profile = await fetchProfile();
        setUser(profile);
      } else {
        setUser(null);
      }
      setLoading(false);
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
