import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Capacitor } from '@capacitor/core';
import type { AuthState, LoginRequest, RegisterRequest, TokenResponse, User } from '../../types/auth';
import { exchangeSupabaseSession, loginUser, logoutUser, registerUser } from './authService';
import { performSingleFlightRefresh } from '../../services/api';
import { DASHBOARD_ROUTES } from '../../utils/constants';
import { clearPendingOAuthFlags, initialUrlHadOAuth, supabase } from '../../services/supabase';
import {
  clearAuthSession,
  getPersistentItem,
  isJwtExpiredOrExpiringSoon,
  restoreAuthSessionFromNative,
  saveAuthSession,
} from '../../utils/secureStorage';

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
  const canResolveSync =
    !Capacitor.isNativePlatform() &&
    !initialUrlHadOAuth &&
    localStorage.getItem('oauth_pending_exchange') !== '1' &&
    !localStorage.getItem('refresh_token') &&
    !localStorage.getItem('access_token');

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(!canResolveSync);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const userRef = useRef<User | null>(null);
  const initialSyncResolvedRef = useRef(canResolveSync);

  const persistSession = useCallback((response: TokenResponse) => {
    userRef.current = response.user;
    setUser(response.user);
    setAccessToken(response.access_token);
    setRefreshToken(response.refresh_token);
    void saveAuthSession(JSON.stringify(response.user), response.access_token, response.refresh_token);
    clearPendingOAuthFlags();
    setOauthError(null);
  }, []);

  const clearLocalAuthState = useCallback(() => {
    userRef.current = null;
    setUser(null);
    setAccessToken(null);
    setRefreshToken(null);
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
    const onRefreshed = (evt: Event) => {
      const detail = (evt as CustomEvent<TokenResponse>).detail;
      if (detail?.user && detail?.access_token) {
        userRef.current = detail.user;
        setUser(detail.user);
        setAccessToken(detail.access_token);
        setRefreshToken(detail.refresh_token);
      }
    };
    const onExpired = () => {
      clearLocalAuthState();
    };
    window.addEventListener('digikavach:session-refreshed', onRefreshed);
    window.addEventListener('digikavach:session-expired', onExpired);
    return () => {
      window.removeEventListener('digikavach:session-refreshed', onRefreshed);
      window.removeEventListener('digikavach:session-expired', onExpired);
    };
  }, [clearLocalAuthState]);

  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      if (initialSyncResolvedRef.current) {
        return;
      }
      const restored = await restoreAuthSessionFromNative();
      const storedUser = restored.user;
      const storedToken = restored.accessToken;
      const storedRefresh = restored.refreshToken;

      if (storedUser && (storedToken || storedRefresh)) {
        try {
          const parsed = JSON.parse(storedUser) as User;
          userRef.current = parsed;
          if (active) {
            setUser(parsed);
            setAccessToken(storedToken || storedRefresh);
            setRefreshToken(storedRefresh);
            setIsLoading(false);
          }

          if (storedRefresh && (!storedToken || isJwtExpiredOrExpiringSoon(storedToken, 120))) {
            try {
              const refreshed = await performSingleFlightRefresh();
              if (active) {
                userRef.current = refreshed.user;
                setUser(refreshed.user);
                setAccessToken(refreshed.access_token);
                setRefreshToken(refreshed.refresh_token);
              }
            } catch {
              // Transient offline / cold-start errors intentionally preserve cached session;
              // 401/403 from /auth/refresh clears state via digikavach:session-expired event.
            }
          }
          return;
        } catch {
          await clearAuthSession();
        }
      } else if (storedRefresh) {
        try {
          const refreshed = await performSingleFlightRefresh();
          if (active) {
            persistSession(refreshed);
            setIsLoading(false);
          }
          return;
        } catch {
          // Handled inside performSingleFlightRefresh if rejected
        }
      }

      // Check if returning from Google OAuth (hash may already be stripped by supabase-js)
      const pendingExchange = (await getPersistentItem('oauth_pending_exchange')) === '1';
      if (supabase && (initialUrlHadOAuth || pendingExchange)) {
        try {
          for (let attempt = 0; attempt < 6; attempt++) {
            const { data } = await supabase.auth.getSession();
            if (data.session?.access_token) {
              const role = (await getPersistentItem('oauth_pending_user_type')) || 'student';
              const lang = (await getPersistentItem('oauth_pending_language')) || 'en';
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
  }, [clearLocalAuthState, completeSupabaseLogin, persistSession]);

  useEffect(() => {
    if (!supabase) return;
    const { data: sub } = supabase.auth.onAuthStateChange(async (event, session) => {
      if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.access_token && !userRef.current) {
        const pendingExchange =
          initialUrlHadOAuth || (await getPersistentItem('oauth_pending_exchange')) === '1';
        if (!pendingExchange) return;
        const role = (await getPersistentItem('oauth_pending_user_type')) || 'student';
        const lang = (await getPersistentItem('oauth_pending_language')) || 'en';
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
    void logoutUser();
    clearPendingOAuthFlags();
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
    clearLocalAuthState();
    setOauthError(null);
    void clearAuthSession();
  }, [clearLocalAuthState]);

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
