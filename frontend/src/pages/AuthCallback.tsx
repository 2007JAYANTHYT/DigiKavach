import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { initialUrlOAuthError, supabase } from '../services/supabase';
import { DASHBOARD_ROUTES } from '../utils/constants';

export function AuthCallback() {
  const { completeSupabaseLogin, isAuthenticated, getDashboardRoute, oauthError } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [error, setError] = useState(initialUrlOAuthError || '');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(getDashboardRoute(), { replace: true });
      return;
    }
    if (oauthError) {
      setError(oauthError);
      return;
    }

    let active = true;

    async function handleCallback() {
      if (!supabase) {
        if (active) setError('Supabase authentication is not configured.');
        return;
      }

      try {
        if (initialUrlOAuthError) {
          throw new Error(initialUrlOAuthError);
        }

        let accessToken: string | undefined;
        for (let attempt = 0; attempt < 6; attempt++) {
          const { data, error: sessionErr } = await supabase.auth.getSession();
          if (sessionErr) throw sessionErr;
          if (data.session?.access_token) {
            accessToken = data.session.access_token;
            break;
          }
          await new Promise((r) => setTimeout(r, 250));
        }

        if (!accessToken) {
          throw new Error('Could not obtain a verified Google/Supabase session. Please try signing in again.');
        }

        const pendingRole = localStorage.getItem('oauth_pending_user_type') || 'student';
        const pendingLang = localStorage.getItem('oauth_pending_language') || 'en';
        const user = await completeSupabaseLogin(accessToken, pendingRole, pendingLang);

        if (active) {
          navigate(DASHBOARD_ROUTES[user.role] || '/dashboard', { replace: true });
        }
      } catch (err: unknown) {
        if (active) {
          const axiosDetail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
          const isNetworkErr =
            (err as { message?: string })?.message === 'Network Error' ||
            (err as { code?: string })?.code === 'ERR_NETWORK';
          if (isNetworkErr) {
            setError(
              'Unable to reach DigiKavach backend API (/api/v1). Make sure FastAPI is running on port 8000.'
            );
          } else {
            setError(axiosDetail || (err instanceof Error ? err.message : 'Google Sign-In failed.'));
          }
        }
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, [completeSupabaseLogin, getDashboardRoute, isAuthenticated, navigate, oauthError]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <Card>
          <CardBody className="text-center space-y-4">
            {error ? (
              <>
                <Alert variant="error" title={t('authExtra.callbackErrorTitle')}>
                  {error}
                </Alert>
                <Link to="/login">
                  <Button variant="outline">{t('authExtra.backToSignIn')}</Button>
                </Link>
              </>
            ) : (
              <>
                <Spinner label="Completing Google sign-in..." />
                <p className="text-sm font-medium text-slate-700">
                  Verifying your Google account with DigiKavach...
                </p>
              </>
            )}
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
