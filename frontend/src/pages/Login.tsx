import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { DigiKavachLogo } from '../components/DigiKavachLogo';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import {
  API_URL_STORAGE_KEY,
  DASHBOARD_ROUTES,
  DEFAULT_CLOUD_ANDROID_API_URL,
  getApiBaseUrl,
} from '../utils/constants';
import { isValidEmail } from '../utils/helpers';
import api from '../services/api';
import { ENDPOINTS } from '../services/endpoints';

export function Login() {
  const { login, oauthError } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverUrl, setServerUrl] = useState(() => getApiBaseUrl());
  const [serverSaved, setServerSaved] = useState(false);
  const isNative = Capacitor.isNativePlatform();

  // Wake backend & Postgres pooler while user enters credentials so sign-in responds fast
  useEffect(() => {
    if (import.meta.env.MODE === 'test' || typeof fetch !== 'function') return;
    void fetch(`${getApiBaseUrl()}/health`, { method: 'GET', keepalive: true }).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!isValidEmail(email)) {
      setError(t('authExtra.invalidEmail'));
      return;
    }
    if (!password) {
      setError(t('authExtra.enterPassword'));
      return;
    }

    setSubmitting(true);
    try {
      const loggedUser = await login({ email: email.trim(), password });
      if (localStorage.getItem('language') !== null && loggedUser.language !== language) {
        void api.patch(ENDPOINTS.USERS.LANGUAGE, { language }).catch(() => {});
      }
      navigate(DASHBOARD_ROUTES[loggedUser.role] || '/dashboard', { replace: true });
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || t('authExtra.invalidCreds'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <Card className="border-slate-200/90 shadow-md">
          <CardBody className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex justify-center animate-shield-float">
                <DigiKavachLogo size="lg" showText={false} />
              </div>
              <h1 className="text-2xl font-bold text-[#0b132b]">{t('auth.loginTitle')}</h1>
              <p className="text-sm text-slate-600">{t('auth.loginSubtitle')}</p>
            </div>

            {(error || oauthError) && <Alert variant="error">{error || oauthError}</Alert>}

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
              {submitting && (
                <p className="text-center text-xs font-medium text-slate-500">
                  {t('common.slowConnection')}
                </p>
              )}
            </form>

            <GoogleAuthButton label={t('authExtra.googleSignIn')} language={language} onError={setError} />

            <p className="text-center text-[11px] text-slate-500 leading-relaxed">
              {t('legal.oauthNotice')}{' '}
              <Link to="/privacy" className="font-semibold text-[#4338ca] underline">{t('legal.privacyLink')}</Link> •{' '}
              <Link to="/terms" className="font-semibold text-[#4338ca] underline">{t('legal.termsLink')}</Link>
            </p>

            <p className="text-center text-sm text-slate-600">
              {t('auth.noAccount')}{' '}
              <Link to="/register" className="font-semibold text-[#4338ca] hover:underline">
                {t('auth.createAccount')}
              </Link>
            </p>

            {isNative && (
              <div className="border-t border-slate-200 dark:border-[#1f3358] pt-4 space-y-2">
                <Input
                  label={t('authExtra.backendUrlLabel')}
                  value={serverUrl}
                  onChange={(e) => {
                    setServerUrl(e.target.value);
                    setServerSaved(false);
                  }}
                  helperText={`${t('authExtra.cloudDefaultLabel')} ${DEFAULT_CLOUD_ANDROID_API_URL}`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      const candidate = serverUrl.trim();
                      try {
                        const parsed = new URL(candidate);
                        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
                          setError(t('authExtra.invalidUrlScheme'));
                          return;
                        }
                      } catch {
                        setError(t('authExtra.invalidUrlFormat'));
                        return;
                      }
                      localStorage.setItem(API_URL_STORAGE_KEY, candidate.replace(/\/+$/, ''));
                      setServerSaved(true);
                    }}
                  >
                    {serverSaved ? t('authExtra.serverSaved') : t('authExtra.saveServerBtn')}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="w-full"
                    onClick={() => {
                      localStorage.removeItem(API_URL_STORAGE_KEY);
                      setServerUrl(DEFAULT_CLOUD_ANDROID_API_URL);
                      setServerSaved(true);
                    }}
                  >
                    {t('authExtra.useCloudBtn')}
                  </Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
