import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { getAvatarUrl } from '../lib/utils';
import type { User, UserRole } from '../types';
import { usersData } from '../data/mockData';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  loginWithGoogle: (role?: UserRole) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [useSupabase, setUseSupabase] = useState(false);

  // Check if Supabase is configured
  useEffect(() => {
    const url = import.meta.env.VITE_SUPABASE_URL;
    setUseSupabase(!!url && url !== 'https://YOUR_PROJECT_ID.supabase.co');
  }, []);

  // Listen to Supabase auth changes
  useEffect(() => {
    if (!useSupabase) {
      setIsLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [useSupabase]);

  const loadUserProfile = async (userId: string) => {
    try {
      // Try to load existing profile
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (data && !error) {
        // Profile exists, load it
        setUser({
          id: data.id,
          username: data.username,
          email: data.email,
          password: '',
          fullName: data.full_name,
          role: data.role as UserRole,
          avatar: data.avatar || getAvatarUrl(data.full_name),
          phone: data.phone,
          address: data.address,
          skills: data.skills,
          bio: data.bio,
          rating: data.rating,
          totalJobs: data.total_jobs,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        });
      } else {
        // No profile found - create one for Google OAuth users
        const { data: sessionData } = await supabase.auth.getSession();
        const authUser = sessionData?.session?.user;

        if (authUser) {
          const fullName = authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User';
          const username = authUser.user_metadata?.username || authUser.email?.split('@')[0] || 'user_' + Date.now();
          // Get role from localStorage (set during registration) or metadata, default to penjoki
          const storedRole = localStorage.getItem('mfk_selected_role') as UserRole | null;
          const role = storedRole || (authUser.user_metadata?.role as UserRole) || 'penjoki';
          // Clean up localStorage
          localStorage.removeItem('mfk_selected_role');
          const avatar = authUser.user_metadata?.avatar_url || getAvatarUrl(fullName);

          // Insert profile
          const { error: insertError } = await supabase
            .from('profiles')
            .insert({
              id: authUser.id,
              email: authUser.email || '',
              username: username,
              full_name: fullName,
              role: role,
              avatar: avatar,
            });

          if (!insertError) {
            // Create wallet
            await supabase.from('wallets').insert({
              user_id: authUser.id,
              balance: 0,
              total_earned: 0,
              total_withdrawn: 0,
            });
          }

          // Load the newly created profile
          const { data: newProfile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', authUser.id)
            .single();

          if (newProfile) {
            setUser({
              id: newProfile.id,
              username: newProfile.username,
              email: newProfile.email,
              password: '',
              fullName: newProfile.full_name,
              role: newProfile.role as UserRole,
              avatar: newProfile.avatar || avatar,
              phone: newProfile.phone,
              address: newProfile.address,
              skills: newProfile.skills,
              bio: newProfile.bio,
              rating: newProfile.rating,
              totalJobs: newProfile.total_jobs,
              createdAt: newProfile.created_at,
              updatedAt: newProfile.updated_at,
            });
          }
        }
      }
    } catch (err) {
      console.error('Error loading profile:', err);
    }
    setIsLoading(false);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    if (useSupabase) {
      // Supabase Authentication
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) return false;

      // Profile will be loaded by the auth state change listener
      return true;
    } else {
      // Fallback: Mock data authentication
      const found = usersData.find(u => u.email === email && u.password === password);
      if (found) {
        setUser(found);
        return true;
      }
      return false;
    }
  };

  const loginWithGoogle = async (role?: UserRole): Promise<boolean> => {
    if (!useSupabase) return false;

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + '/dashboard',
          scopes: 'openid profile email',
        },
      });

      // Store selected role in localStorage for later use during profile creation
      if (role) {
        localStorage.setItem('mfk_selected_role', role);
      }

      if (error) {
        console.error('Google OAuth error:', error);
        return false;
      }

      return true;
    } catch (err) {
      console.error('Google login error:', err);
      return false;
    }
  };

  const logout = async () => {
    if (useSupabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  const switchRole = (role: UserRole) => {
    const roleUser = usersData.find(u => u.role === role);
    if (roleUser) {
      setUser(roleUser);
    }
  };

  if (isLoading && useSupabase) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, loginWithGoogle, logout, switchRole, isAuthenticated: !!user, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
