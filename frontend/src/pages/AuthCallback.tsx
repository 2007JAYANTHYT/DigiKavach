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
  const { completeSupabaseLogin } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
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

        const { data, error: sessionErr } = await supabase.auth.getSession();
        if (sessionErr) throw sessionErr;

        let accessToken = data.session?.access_token;
        if (!accessToken) {
          const code = params.get('code');
          if (code) {
            const { data: exchanged, error: exErr } = await supabase.auth.exchangeCodeForSession(code);
            if (exErr) throw exErr;
            accessToken = exchanged.session?.access_token;
          }
        }

        if (!accessToken) {
          throw new Error('Could not obtain a verified Google/Supabase session.');
        }

        const pendingRole = localStorage.getItem('oauth_pending_user_type') || 'student';
        const pendingLang = localStorage.getItem('oauth_pending_language') || 'en';
        localStorage.removeItem('oauth_pending_user_type');
        localStorage.removeItem('oauth_pending_language');

        const user = await completeSupabaseLogin(accessToken, pendingRole, pendingLang);
        if (active) {
          navigate(DASHBOARD_ROUTES[user.role] || '/dashboard', { replace: true });
        }
      } catch (err: unknown) {
        if (active) {
          const msg = err instanceof Error ? err.message : 'Google Sign-In failed.';
          setError(msg);
        }
      }
    }

    handleCallback();
    return () => {
      active = false;
    };
  }, [completeSupabaseLogin, navigate]);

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
