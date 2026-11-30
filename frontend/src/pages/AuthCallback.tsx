import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { Spinner } from '../components/ui/Spinner';
import { Button } from '../components/ui/Button';
import { useAuth } from '../features/auth/useAuth';
import { supabase } from '../services/supabase';
import { DASHBOARD_ROUTES } from '../utils/constants';

export function AuthCallback() {
  const { completeSupabaseLogin, isAuthenticated, getDashboardRoute } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate(getDashboardRoute(), { replace: true });
      return;
    }

    let active = true;

    async function handleCallback() {
      if (!supabase) {
        if (active) setError('Supabase authentication is not configured.');
        return;
      }

      try {
        const params = new URLSearchParams(window.location.search);
        const oauthError = params.get('error_description') || params.get('error');
        if (oauthError) {
          throw new Error(oauthError);
        }

        // Wait briefly for supabase-js URL hash/code initialization if needed
        let accessToken: string | undefined;
        for (let attempt = 0; attempt < 5; attempt++) {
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
        localStorage.removeItem('oauth_pending_user_type');
        localStorage.removeItem('oauth_pending_language');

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
  }, [completeSupabaseLogin, getDashboardRoute, isAuthenticated, navigate]);

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-16">
        <Card>
          <CardBody className="text-center space-y-4">
            {error ? (
              <>
                <Alert variant="error" title="Google Sign-In Error">
                  {error}
                </Alert>
                <Link to="/login">
                  <Button variant="outline">Back to Sign In</Button>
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
