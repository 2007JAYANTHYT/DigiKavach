import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AuthState, LoginRequest, RegisterRequest, TokenResponse, User } from '../../types/auth';
import { exchangeSupabaseSession, loginUser, logoutUser, registerUser } from './authService';
import { DASHBOARD_ROUTES } from '../../utils/constants';
import { supabase } from '../../services/supabase';

interface AuthContextType extends AuthState {
  login: (credentials: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  completeSupabaseLogin: (supabaseToken: string, userType?: string, language?: string) => Promise<User>;
  logout: () => void;
  getDashboardRoute: () => string;
}

export const AuthContext = createContext<AuthContextType | null>(null);

// Module-level deduplication prevents duplicate exchanges under React 19 StrictMode
let inFlightSupabaseToken: string | null = null;
let inFlightPromise: Promise<TokenResponse> | null = null;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const userRef = useRef<User | null>(null);

  const persistSession = useCallback((response: TokenResponse) => {
    userRef.current = response.user;
    setUser(response.user);
    setAccessToken(response.access_token);
    setRefreshToken(response.refresh_token);
    localStorage.setItem('user', JSON.stringify(response.user));
    localStorage.setItem('access_token', response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('access_token');
    const storedRefresh = localStorage.getItem('refresh_token');

    if (storedUser && storedToken) {
      try {
        const parsed = JSON.parse(storedUser) as User;
        userRef.current = parsed;
        setUser(parsed);
        setAccessToken(storedToken);
        setRefreshToken(storedRefresh);
      } catch {
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      const response = await loginUser(credentials);
      persistSession(response);
    },
    [persistSession]
  );

  const register = useCallback(
    async (data: RegisterRequest) => {
      const response = await registerUser(data);
      persistSession(response);
    },
    [persistSession]
  );

  const completeSupabaseLogin = useCallback(
    async (supabaseToken: string, userType = 'student', language = 'en'): Promise<User> => {
      if (!inFlightPromise || inFlightSupabaseToken !== supabaseToken) {
        inFlightSupabaseToken = supabaseToken;
        inFlightPromise = exchangeSupabaseSession({
          supabase_access_token: supabaseToken,
          user_type: userType,
          language,
        }).finally(() => {
          inFlightPromise = null;
          inFlightSupabaseToken = null;
        });
      }
      const response = await inFlightPromise;
      persistSession(response);
      return response.user;
    },
    [persistSession]
  );

  // Sync OAuth redirects that land on either /auth/callback or root /
  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session?.access_token && !userRef.current) {
        const hasOAuthUrlParams =
          window.location.pathname === '/auth/callback' ||
          window.location.hash.includes('access_token=') ||
          window.location.search.includes('code=');
        if (!hasOAuthUrlParams) return;

        const pendingRole = localStorage.getItem('oauth_pending_user_type') || 'student';
        const pendingLang = localStorage.getItem('oauth_pending_language') || 'en';
        try {
          await completeSupabaseLogin(session.access_token, pendingRole, pendingLang);
          localStorage.removeItem('oauth_pending_user_type');
          localStorage.removeItem('oauth_pending_language');
        } catch {
          // Handled cleanly in AuthCallback UI if on /auth/callback
        }
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [completeSupabaseLogin]);

  const logout = useCallback(() => {
    logoutUser();
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    userRef.current = null;
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  }, []);

  const getDashboardRoute = useCallback(() => {
    if (!user) return '/login';
    return DASHBOARD_ROUTES[user.role] || '/dashboard';
  }, [user]);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: !!user && !!accessToken,
      isLoading,
      login,
      register,
      completeSupabaseLogin,
      logout,
      getDashboardRoute,
    }),
    [user, accessToken, refreshToken, isLoading, login, register, completeSupabaseLogin, logout, getDashboardRoute]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
