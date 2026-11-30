import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { AuthState, LoginRequest, RegisterRequest, TokenResponse, User } from '../../types/auth';
import { exchangeSupabaseSession, loginUser, logoutUser, registerUser } from './authService';
import { DASHBOARD_ROUTES } from '../../utils/constants';
import { clearPendingOAuthFlags, initialUrlHadOAuth, supabase } from '../../services/supabase';

interface AuthContextType extends AuthState {
  oauthError: string | null;
  reportOAuthError: (message: string | null) => void;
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
  const [oauthError, setOauthError] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);

  const persistSession = useCallback((response: TokenResponse) => {
    userRef.current = response.user;
    setUser(response.user);
    setAccessToken(response.access_token);
    setRefreshToken(response.refresh_token);
    localStorage.setItem('user', JSON.stringify(response.user));
    localStorage.setItem('access_token', response.access_token);
    localStorage.setItem('refresh_token', response.refresh_token);
    clearPendingOAuthFlags();
    setOauthError(null);
  }, []);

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

  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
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
          if (active) setIsLoading(false);
          return;
        } catch {
          localStorage.removeItem('user');
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      }

      // Check if returning from Google OAuth (hash may already be stripped by supabase-js)
      const pendingExchange = localStorage.getItem('oauth_pending_exchange') === '1';
      if (supabase && (initialUrlHadOAuth || pendingExchange)) {
        try {
          for (let attempt = 0; attempt < 6; attempt++) {
            const { data } = await supabase.auth.getSession();
            if (data.session?.access_token) {
              const role = localStorage.getItem('oauth_pending_user_type') || 'student';
              const lang = localStorage.getItem('oauth_pending_language') || 'en';
              await completeSupabaseLogin(data.session.access_token, role, lang);
              break;
            }
            await new Promise((r) => setTimeout(r, 200));
          }
        } catch (err: unknown) {
          if (active) {
            const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
            setOauthError(detail || (err instanceof Error ? err.message : 'Google Sign-In exchange failed.'));
          }
        }
      }

      if (active) setIsLoading(false);
    }

    bootstrapAuth();
    return () => {
      active = false;
    };
  }, [completeSupabaseLogin]);

  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.access_token && !userRef.current) {
        const pendingExchange =
          initialUrlHadOAuth || localStorage.getItem('oauth_pending_exchange') === '1';
        if (!pendingExchange) return;
        const role = localStorage.getItem('oauth_pending_user_type') || 'student';
        const lang = localStorage.getItem('oauth_pending_language') || 'en';
        try {
          await completeSupabaseLogin(session.access_token, role, lang);
        } catch (err: unknown) {
          const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
          setOauthError(detail || (err instanceof Error ? err.message : 'Google Sign-In failed.'));
        }
      }
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, [completeSupabaseLogin]);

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

  const logout = useCallback(() => {
    logoutUser();
    clearPendingOAuthFlags();
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    userRef.current = null;
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    setOauthError(null);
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
      oauthError,
      reportOAuthError: setOauthError,
      login,
      register,
      completeSupabaseLogin,
      logout,
      getDashboardRoute,
    }),
    [user, accessToken, refreshToken, isLoading, oauthError, login, register, completeSupabaseLogin, logout, getDashboardRoute]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
