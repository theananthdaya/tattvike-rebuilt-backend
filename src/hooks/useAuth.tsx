import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { getProfile } from '@/services/profileService';

interface AuthContextType {
  session: any;
  user: any;
  profile: any;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  refetchProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setReady(true);
      // if (data.session?.user?.id) {
      //   setTimeout(async () => {
      //     try {
      //       const fetchedProfile = await getProfile(data.session.user.id);
      //       setProfile(fetchedProfile);
      //     } catch (error) {
      //       console.error('Error fetching profile:', error);
      //       setProfile(null);
      //     }
      //     setLoading(false);
      //   }, 200);
      // } else {
      //   setProfile(null);
      //   setLoading(false);
      // }
    });

    // Listen for auth state changes
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setReady(true);
      // if (session?.user?.id) {
      //   // setTimeout(async () => {
      //     try {
      //       const fetchedProfile = await getProfile(session.user.id);
      //       setProfile(fetchedProfile);
      //     } catch (error) {
      //       console.error('Error fetching profile:', error);
      //       setProfile(null);
      //     }
      //     setLoading(false);
      //   // }, 200);
      // } else {
      //   setProfile(null);
      //   setLoading(false);
      // }
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    // 3. Only fetch profile when ready and user is available
    if (ready && user?.id) {
      getProfile(user.id)
        .then(setProfile)
        .catch(() => setProfile(null))
        .finally(() => setLoading(false));
    } else if (ready) {
      setProfile(null);
      setLoading(false);
    }
  }, [ready, user]);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    setSession(data.session);
    setUser(data.session?.user ?? null);
    if (data.session?.user?.id) {
      const fetchedProfile = await getProfile(data.session.user.id);
      setProfile(fetchedProfile);
    } else {
      setProfile(null);
    }
    setLoading(false);
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setProfile(null);
    sessionStorage.removeItem('tattvik_pastPlannedModalShown');
    setLoading(false);
  };

  const refetchProfile = async () => {
    if (user?.id) {
      const p = await getProfile(user.id);
      setProfile(p ?? null);
    }
  };

  const value = { session, user, profile, loading, signIn, signOut, refetchProfile };

  console.log('AuthProvider:', { loading, user, profile });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
