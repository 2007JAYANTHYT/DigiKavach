import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { DigiKavachLogo } from '../components/DigiKavachLogo';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { DASHBOARD_ROUTES } from '../utils/constants';
import { isValidEmail } from '../utils/helpers';
import api from '../services/api';
import { ENDPOINTS } from '../services/endpoints';
import type { TokenResponse } from '../types/auth';

export function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const parsed = JSON.parse(storedUser) as TokenResponse['user'];
        navigate(DASHBOARD_ROUTES[parsed.role] || '/dashboard', { replace: true });
      } else {
        const me = await api.get(ENDPOINTS.AUTH.ME);
        navigate(DASHBOARD_ROUTES[me.data.role] || '/dashboard', { replace: true });
      }
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || 'Invalid email or password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
        <Card>
          <CardBody className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex justify-center">
                <DigiKavachLogo size="lg" showText={false} />
              </div>
              <h1 className="text-2xl font-bold text-[#0f1f3d]">{t('auth.loginTitle')}</h1>
              <p className="text-sm text-slate-600">{t('auth.loginSubtitle')}</p>
            </div>

            {error && <Alert variant="error">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label={t('auth.email')}
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label={t('auth.password')}
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button type="submit" className="w-full" size="lg" isLoading={submitting}>
                {t('auth.signIn')}
              </Button>
            </form>

            <GoogleAuthButton label="Sign in with Google" onError={setError} />

            <p className="text-center text-sm text-slate-600">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="font-semibold text-[#3b5bdb] hover:underline">
                {t('auth.createAccount')}
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
