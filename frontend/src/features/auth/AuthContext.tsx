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
  login: (credentials: LoginRequest) => Promise<User>;
  register: (data: RegisterRequest) => Promise<User>;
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

  const persistSession = useCallback(async (response: TokenResponse): Promise<User> => {
    userRef.current = response.user;
    setUser(response.user);
    setAccessToken(response.access_token);
    setRefreshToken(response.refresh_token);
    await saveAuthSession(JSON.stringify(response.user), response.access_token, response.refresh_token);
    clearPendingOAuthFlags();
    setOauthError(null);
    if (typeof window !== 'undefined' && response.user?.language) {
      const hasSavedLang =
        localStorage.getItem('language') !== null || (await getPersistentItem('language')) !== null;
      if (!hasSavedLang) {
        window.dispatchEvent(new CustomEvent('digikavach:language-sync', { detail: response.user.language }));
      }
    }
    return response.user;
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
      await persistSession(response);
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
    const onUserUpdated = (evt: Event) => {
      const detail = (evt as CustomEvent<User>).detail;
      if (detail?.id) {
        userRef.current = detail;
        setUser(detail);
      }
    };
    const onExpired = () => {
      clearLocalAuthState();
    };
    window.addEventListener('digikavach:session-refreshed', onRefreshed);
    window.addEventListener('digikavach:user-updated', onUserUpdated);
    window.addEventListener('digikavach:session-expired', onExpired);
    return () => {
      window.removeEventListener('digikavach:session-refreshed', onRefreshed);
      window.removeEventListener('digikavach:user-updated', onUserUpdated);
      window.removeEventListener('digikavach:session-expired', onExpired);
    };
  }, [clearLocalAuthState]);

  useEffect(() => {
    let active = true;

    async function bootstrapAuth() {
      if (initialSyncResolvedRef.current) {
        return;
      }
      try {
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
              setAccessToken(storedToken);
              setRefreshToken(storedRefresh);
            }

            const needsRefresh = Boolean(
              storedRefresh && (!storedToken || isJwtExpiredOrExpiringSoon(storedToken, 60))
            );
            const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;

            if (needsRefresh && isOnline) {
              if (!storedToken) {
                // Only block startup briefly if access_token was missing while refresh_token is present
                try {
                  const refreshed = await Promise.race([
                    performSingleFlightRefresh(),
                    new Promise<null>((resolve) => setTimeout(() => resolve(null), 6000)),
                  ]);
                  if (active && refreshed) {
                    userRef.current = refreshed.user;
                    setUser(refreshed.user);
                    setAccessToken(refreshed.access_token);
                    setRefreshToken(refreshed.refresh_token);
                  }
                } catch {
                  // Transient errors preserve cached session; 401/403 triggers digikavach:session-expired
                }
              } else {
                // Hydrate dashboard immediately and silently refresh token in the background
                void performSingleFlightRefresh()
                  .then((refreshed) => {
                    if (active && refreshed) {
                      userRef.current = refreshed.user;
                      setUser(refreshed.user);
                      setAccessToken(refreshed.access_token);
                      setRefreshToken(refreshed.refresh_token);
                    }
                  })
                  .catch(() => {});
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
              await persistSession(refreshed);
            }
            return;
          } catch {
            // Handled inside performSingleFlightRefresh if rejected
          }
        }

        // Check if returning from Google OAuth (hash may already be stripped by supabase-js)
        const pendingExchange = (await getPersistentItem('oauth_pending_exchange')) === '1';
        if (supabase && (initialUrlHadOAuth || pendingExchange)) {
          const maxAttempts = initialUrlHadOAuth ? 6 : 1;
          let exchanged = false;
          try {
            for (let attempt = 0; attempt < maxAttempts; attempt++) {
              const { data } = await supabase.auth.getSession();
              if (data.session?.access_token) {
                const role = (await getPersistentItem('oauth_pending_user_type')) || 'student';
                const lang = (await getPersistentItem('oauth_pending_language')) || 'en';
                await completeSupabaseLogin(data.session.access_token, role, lang);
                exchanged = true;
                break;
              }
              if (attempt + 1 < maxAttempts) {
                await new Promise((r) => setTimeout(r, 200));
              }
            }
            if (!exchanged && !initialUrlHadOAuth && pendingExchange) {
              clearPendingOAuthFlags();
            }
          } catch (err: unknown) {
            if (active) {
              const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
              setOauthError(detail || (err instanceof Error ? err.message : 'Google Sign-In exchange failed.'));
            }
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void bootstrapAuth();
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
    async (credentials: LoginRequest): Promise<User> => {
      const response = await loginUser(credentials);
      return persistSession(response);
    },
    [persistSession]
  );

  const register = useCallback(
    async (data: RegisterRequest): Promise<User> => {
      const response = await registerUser(data);
      return persistSession(response);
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
      isAuthenticated: Boolean(user && (accessToken || refreshToken)),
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
