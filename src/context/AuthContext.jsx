import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [identities, setIdentities] = useState([]);

  useEffect(() => {
    
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        setIdentities(session.user.identities || []);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        setIdentities(session.user.identities || []);
      } else {
        setIdentities([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithProvider = async (provider) => {
    
    const scopes = {
      spotify: 'user-read-email playlist-read-private playlist-read-collaborative playlist-modify-private playlist-modify-public',
      google: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube',
    };

    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
        scopes: scopes[provider] || '',
        queryParams: provider === 'google' ? { access_type: 'offline', prompt: 'consent' } : {},
      },
    });

    if (error) throw error;
  };

  const linkProvider = async (provider) => {
    const scopes = {
      spotify: 'user-read-email playlist-read-private playlist-read-collaborative playlist-modify-private playlist-modify-public',
      google: 'https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube',
    };

    const { error } = await supabase.auth.linkIdentity({
      provider,
      options: {
        redirectTo: `${window.location.origin}/`,
        scopes: scopes[provider] || '',
        queryParams: provider === 'google' ? { access_type: 'offline', prompt: 'consent' } : {},
      },
    });

    if (error) throw error;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setIdentities([]);
  };

  const getProviderToken = (provider) => {

    if (!session) return null;

    return session.provider_token || null;
  };

  const isProviderLinked = (provider) => {
    return identities.some((id) => id.provider === provider);
  };

  const getProviderIdentity = (provider) => {
    return identities.find((id) => id.provider === provider) || null;
  };

  const value = {
    session,
    loading,
    identities,
    user: session?.user || null,
    signInWithProvider,
    linkProvider,
    signOut,
    getProviderToken,
    isProviderLinked,
    getProviderIdentity,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
