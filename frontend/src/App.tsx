import { useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './features/auth/AuthContext';
import { useAuth } from './features/auth/useAuth';
import { performSingleFlightRefresh } from './services/api';
import { extractSupabaseTokenFromNativeUrl } from './services/supabase';
import { DASHBOARD_ROUTES, getApiBaseUrl } from './utils/constants';
import { getPersistentItem, isJwtExpiredOrExpiringSoon } from './utils/secureStorage';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleRoute } from './components/RoleRoute';

import { Landing } from './pages/Landing';
import { About } from './pages/About';
import { Features } from './pages/Features';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AuthCallback } from './pages/AuthCallback';
import { NotFound } from './pages/NotFound';

import { Dashboard } from './pages/dashboard/Dashboard';
import { Academy } from './pages/dashboard/Academy';
import { ScamLab } from './pages/dashboard/ScamLab';
import { Analyzer } from './pages/dashboard/Analyzer';
import { Quiz } from './pages/dashboard/Quiz';
import { Score } from './pages/dashboard/Score';
import { Achievements } from './pages/dashboard/Achievements';
import { Rewards } from './pages/dashboard/Rewards';
import { Emergency } from './pages/dashboard/Emergency';
import { Profile } from './pages/dashboard/Profile';
import { Settings } from './pages/dashboard/Settings';

import { SeniorDashboard } from './pages/senior/SeniorDashboard';
import { SeniorSituation } from './pages/senior/SeniorSituation';
import { SeniorEmergency } from './pages/senior/SeniorEmergency';

import { AdminDashboard } from './pages/admin/AdminDashboard';
import { UserManagement } from './pages/admin/UserManagement';
import { ContentManagement } from './pages/admin/ContentManagement';
import { AuditLogs } from './pages/admin/AuditLogs';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      retryDelay: 800,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

const handledNativeUrls = new Set<string>();

function AndroidBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setLockedLight } = useTheme();
  const { isAuthenticated, isLoading, getDashboardRoute, completeSupabaseLogin, reportOAuthError } = useAuth();
  const handledInitialLaunchRef = useRef(false);

  // Keep Login page permanently on clean Day theme regardless of in-app Night Mode setting
  useEffect(() => {
    setLockedLight(location.pathname === '/login');
  }, [location.pathname, setLockedLight]);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated) {
      handledInitialLaunchRef.current = true;
      return;
    }

    // Authenticated users visiting /login, /register, or OAuth callback go to their dashboard.
    if (
      location.pathname === '/login' ||
      location.pathname === '/register' ||
      location.pathname === '/auth/callback'
    ) {
      handledInitialLaunchRef.current = true;
      navigate(getDashboardRoute(), { replace: true });
      return;
    }

    // On initial app cold launch (e.g., reopening Android APK at '/'), resume directly into workspace.
    if (!handledInitialLaunchRef.current) {
      handledInitialLaunchRef.current = true;
      if (location.pathname === '/') {
        navigate(getDashboardRoute(), { replace: true });
      }
    }
  }, [getDashboardRoute, isAuthenticated, isLoading, location.pathname, navigate]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handleDeepLink = async (url?: string | null) => {
      if (!url || !url.startsWith('in.digikavach.app://auth')) return;
      if (handledNativeUrls.has(url)) return;
      handledNativeUrls.add(url);
      try {
        const token = await extractSupabaseTokenFromNativeUrl(url);
        if (token) {
          const pendingRole = (await getPersistentItem('oauth_pending_user_type')) || 'student';
          const pendingLang = (await getPersistentItem('oauth_pending_language')) || 'en';
          const loggedUser = await completeSupabaseLogin(token, pendingRole, pendingLang);
          navigate(DASHBOARD_ROUTES[loggedUser.role] || '/dashboard', { replace: true });
        } else {
          reportOAuthError('Google sign-in did not return an authentication token. Try again.');
          navigate('/login', { replace: true });
        }
      } catch (err: unknown) {
        const axiosDetail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
        const isNetworkErr =
          (err as { message?: string })?.message === 'Network Error' ||
          (err as { code?: string })?.code === 'ERR_NETWORK';
        const message = isNetworkErr
          ? `Cannot reach DigiKavach backend (${getApiBaseUrl()}). Verify Backend API URL below or internet connection.`
          : axiosDetail || (err instanceof Error ? err.message : 'Google Sign-In failed.');
        reportOAuthError(message);
        navigate('/login', { replace: true });
      }
    };

    CapApp.getLaunchUrl().then((res) => handleDeepLink(res?.url)).catch(() => {});

    const urlListener = CapApp.addListener('appUrlOpen', ({ url }) => {
      handleDeepLink(url);
    });

    const stateListener = CapApp.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) return;
      void (async () => {
        const [accessTok, refreshTok] = await Promise.all([
          getPersistentItem('access_token'),
          getPersistentItem('refresh_token'),
        ]);
        if (refreshTok && (!accessTok || isJwtExpiredOrExpiringSoon(accessTok, 120))) {
          await performSingleFlightRefresh().catch(() => {});
        }
      })();
    });

    const backListener = CapApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        navigate(-1);
      } else {
        CapApp.exitApp();
      }
    });

    return () => {
      urlListener.then((handle) => handle.remove());
      stateListener.then((handle) => handle.remove());
      backListener.then((handle) => handle.remove());
    };
  }, [completeSupabaseLogin, navigate, reportOAuthError]);

  return null;
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <BrowserRouter>
              <AndroidBackHandler />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Landing />} />
                <Route path="/about" element={<About />} />
                <Route path="/features" element={<Features />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/auth/callback" element={<AuthCallback />} />
                <Route path="/emergency" element={<Emergency />} />

                {/* Authenticated Student / General User Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/academy"
                  element={
                    <ProtectedRoute>
                      <Academy />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/scam-lab"
                  element={
                    <ProtectedRoute>
                      <ScamLab />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/analyzer"
                  element={
                    <ProtectedRoute>
                      <Analyzer />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/quiz"
                  element={
                    <ProtectedRoute>
                      <Quiz />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/score"
                  element={
                    <ProtectedRoute>
                      <Score />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/achievements"
                  element={
                    <ProtectedRoute>
                      <Achievements />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/rewards"
                  element={
                    <ProtectedRoute>
                      <Rewards />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/emergency"
                  element={
                    <ProtectedRoute>
                      <Emergency />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/dashboard/settings"
                  element={
                    <ProtectedRoute>
                      <Settings />
                    </ProtectedRoute>
                  }
                />

                {/* Senior Citizen Mode Routes (accessible to senior & authenticated users) */}
                <Route
                  path="/senior"
                  element={
                    <ProtectedRoute>
                      <SeniorDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/senior/situation/:id"
                  element={
                    <ProtectedRoute>
                      <SeniorSituation />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/senior/emergency"
                  element={
                    <ProtectedRoute>
                      <SeniorEmergency />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes (Strictly Role-Guarded) */}
                <Route
                  path="/admin"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/users"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <UserManagement />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/content"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <ContentManagement />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/admin/audit-logs"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <AuditLogs />
                    </RoleRoute>
                  }
                />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </BrowserRouter>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
