import { useState, useEffect } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, db } from '../lib/supabase';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<'admin' | 'manager' | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      setUser(session?.user ?? null);
      setLoading(false); // do not block UI on role fetch
      if (session?.user) {
        fetchUserRole(session.user.id)
          .then((role) => { if (!cancelled) setUserRole(role); })
          .catch(() => { if (!cancelled) setUserRole('manager'); });
      } else {
        setUserRole(null);
      }
    }).catch(() => {
      if (!cancelled) setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (cancelled) return;
      setUser(session?.user ?? null);
      setLoading(false); // do not block UI on role fetch
      if (session?.user) {
        fetchUserRole(session.user.id)
          .then((role) => { if (!cancelled) setUserRole(role); })
          .catch(() => { if (!cancelled) setUserRole('manager'); });
      } else {
        setUserRole(null);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const fetchUserRole = async (userId: string): Promise<'admin' | 'manager'> => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', userId)
        .maybeSingle();

      if (error || !data) {
        return 'manager'; // Default to manager if error
      }

      return data.role as 'admin' | 'manager';
    } catch (error) {
      console.error('Error fetching user role:', error);
      return 'manager';
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  // Registration is disabled in this build; use Supabase dashboard to create users
  const signUp = async () => {
    return { data: null, error: { message: 'Регистрация отключена. Обратитесь к администратору.' } as any };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return {
    user,
    userRole,
    loading,
    signIn,
    signUp,
    signOut,
  };
};