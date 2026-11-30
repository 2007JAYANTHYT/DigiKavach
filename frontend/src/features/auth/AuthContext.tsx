import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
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

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [refreshToken, setRefreshToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const persistSession = useCallback((response: TokenResponse) => {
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
        setUser(JSON.parse(storedUser));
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
      const response = await exchangeSupabaseSession({
        supabase_access_token: supabaseToken,
        user_type: userType,
        language,
      });
      persistSession(response);
      return response.user;
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    logoutUser();
    if (supabase) {
      supabase.auth.signOut().catch(() => {});
    }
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
