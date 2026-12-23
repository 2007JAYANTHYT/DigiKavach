import { useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './features/auth/AuthContext';
import { useAuth } from './features/auth/useAuth';
import { performSingleFlightRefresh } from './services/api';
import { extractSupabaseTokenFromNativeUrl } from './services/supabase';
import { DASHBOARD_ROUTES, getApiBaseUrl } from './utils/constants';
import { getNativeFirstItem, getPersistentItem, isJwtExpiredOrExpiringSoon } from './utils/secureStorage';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { useLanguage } from './hooks/useLanguage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { RoleRoute } from './components/RoleRoute';
import { LogoEntrySplash } from './components/LogoEntrySplash';
import { CyberChatWidget } from './components/CyberChatWidget';
import { Spinner } from './components/ui/Spinner';

import { Landing } from './pages/Landing';
import { About } from './pages/About';
import { Features } from './pages/Features';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { LegalHub } from './pages/LegalHub';
import { Docs } from './pages/Docs';
import { Disclaimer } from './pages/Disclaimer';
import { CookiesPolicy } from './pages/CookiesPolicy';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { AuthCallback } from './pages/AuthCallback';
import { NotFound } from './pages/NotFound';

import { Dashboard } from './pages/dashboard/Dashboard';
import { Academy } from './pages/dashboard/Academy';
import { ScamLab } from './pages/dashboard/ScamLab';
import { Analyzer } from './pages/dashboard/Analyzer';
import { LinkDetector } from './pages/dashboard/LinkDetector';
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

function HomeRoute() {
  const { isAuthenticated, isLoading, getDashboardRoute } = useAuth();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#f4f7fc] px-4 text-center dark:bg-[#050a18]">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={getDashboardRoute()} replace />;
  }

  return <Landing />;
}

function AndroidBackHandler() {
  const navigate = useNavigate();
  const location = useLocation();
  const { setLockedLight } = useTheme();
  const { isAuthenticated, isLoading, getDashboardRoute, completeSupabaseLogin, reportOAuthError } = useAuth();
  const isAuthenticatedRef = useRef(isAuthenticated);
  useEffect(() => {
    isAuthenticatedRef.current = isAuthenticated;
  }, [isAuthenticated]);

  // Keep Login page permanently on clean Day theme regardless of in-app Night Mode setting
  useEffect(() => {
    setLockedLight(location.pathname === '/login');
  }, [location.pathname, setLockedLight]);

  // Pre-warm serverless cloud backend & Postgres connection on app launch so login/resume is instant
  useEffect(() => {
    if (import.meta.env.MODE === 'test' || typeof fetch !== 'function') return;
    void fetch(`${getApiBaseUrl()}/health`, { method: 'GET', keepalive: true }).catch(() => {});
  }, []);

  useEffect(() => {
    if (isLoading || !isAuthenticated) return;

    if (
      location.pathname === '/' ||
      location.pathname === '/login' ||
      location.pathname === '/register' ||
      location.pathname === '/auth/callback'
    ) {
      navigate(getDashboardRoute(), { replace: true });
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
      if (!isActive || !isAuthenticatedRef.current) return;
      void (async () => {
        const [accessTok, refreshTok] = await Promise.all([
          getNativeFirstItem('access_token'),
          getNativeFirstItem('refresh_token'),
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
              <LogoEntrySplash />
              <AndroidBackHandler />
              <CyberChatWidget />
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomeRoute />} />
                <Route path="/about" element={<About />} />
                <Route path="/features" element={<Features />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/legal" element={<LegalHub />} />
                <Route path="/docs" element={<Docs />} />
                <Route path="/disclaimer" element={<Disclaimer />} />
                <Route path="/cookies" element={<CookiesPolicy />} />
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
                  path="/dashboard/link-detector"
                  element={
                    <ProtectedRoute>
                      <LinkDetector />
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
