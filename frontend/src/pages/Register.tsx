import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { Card, CardBody } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { DigiKavachLogo } from '../components/DigiKavachLogo';
import { GoogleAuthButton } from '../components/GoogleAuthButton';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { DASHBOARD_ROUTES, SUPPORTED_LANGUAGES, USER_TYPES, getApiBaseUrl } from '../utils/constants';
import { isValidEmail, validatePassword } from '../utils/helpers';
import type { UserRole } from '../types/auth';
import type { SupportedLanguage } from '../types/common';

export function Register() {
  const { register } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [userType, setUserType] = useState<UserRole>('student');
  const [prefLang, setPrefLang] = useState<SupportedLanguage>(language);
  const [error, setError] = useState('');
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (import.meta.env.MODE === 'test' || typeof fetch !== 'function') return;
    void fetch(`${getApiBaseUrl()}/health`, { method: 'GET', keepalive: true }).catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError(t('authExtra.nameRequired'));
      return;
    }
    if (!isValidEmail(email)) {
      setError(t('authExtra.invalidEmail'));
      return;
    }
    const pwdCheck = validatePassword(password);
    if (!pwdCheck.valid) {
      setError(t(pwdCheck.errorKeys[0]) || pwdCheck.errors[0]);
      return;
    }
    if (password !== confirmPassword) {
      setError(t('authExtra.passwordsMismatch'));
      return;
    }
    if (!acceptedLegal) {
      setError(t('legal.acceptRequired'));
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        user_type: userType,
        language: prefLang,
      });
      setLanguage(prefLang);
      navigate(DASHBOARD_ROUTES[userType] || '/dashboard', { replace: true });
    } catch (err: unknown) {
      const detail = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || t('authExtra.registerFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <Card>
          <CardBody className="space-y-6">
            <div className="text-center space-y-2">
              <div className="flex justify-center animate-shield-float">
                <DigiKavachLogo size="lg" showText={false} />
              </div>
              <h1 className="text-2xl font-bold text-[#0b132b] dark:text-slate-100">{t('auth.registerTitle')}</h1>
              <p className="text-sm text-slate-600 dark:text-slate-300">{t('auth.registerSubtitle')}</p>
            </div>

            {error && <Alert variant="error">{error}</Alert>}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <Input
                label={t('auth.name')}
                name="name"
                placeholder="e.g., Ananya Reddy"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label={t('auth.email')}
                type="email"
                name="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Select
                  label={t('auth.userType')}
                  name="user_type"
                  value={userType}
                  onChange={(e) => setUserType(e.target.value as UserRole)}
                >
                  {USER_TYPES.map((u) => (
                    <option key={u.value} value={u.value}>
                      {u.value === 'senior'
                        ? t('authExtra.roleSenior')
                        : u.value === 'general'
                          ? t('authExtra.roleGeneral')
                          : t('authExtra.roleStudent')}
                    </option>
                  ))}
                </Select>

                <Select
                  label={t('auth.language')}
                  name="language"
                  value={prefLang}
                  onChange={(e) => setPrefLang(e.target.value as SupportedLanguage)}
                >
                  {SUPPORTED_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.name})
                    </option>
                  ))}
                </Select>
              </div>
              <Input
                label={t('auth.password')}
                type="password"
                name="password"
                helperText={t('authExtra.pwdHint')}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Input
                label={t('auth.confirmPassword')}
                type="password"
                name="confirmPassword"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <label className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={acceptedLegal}
                  onChange={(e) => setAcceptedLegal(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-indigo-600"
                  required
                />
                <span>
                  {t('legal.consentPrefix')}{' '}
                  <Link to="/privacy" className="font-semibold text-[#4338ca] dark:text-[#38bdf8] underline">
                    {t('legal.privacyLink')}
                  </Link>{' '}
                  {t('legal.andWord')}{' '}
                  <Link to="/terms" className="font-semibold text-[#4338ca] dark:text-[#38bdf8] underline">
                    {t('legal.termsLink')}
                  </Link>
                  {t('legal.consentSuffix')}
                </span>
              </label>
              <Button type="submit" className="w-full" size="lg" isLoading={submitting}>
                {t('auth.createAccount')}
              </Button>
              {submitting && (
                <p className="text-center text-xs font-medium text-slate-500 dark:text-slate-300">
                  {t('common.slowConnection')}
                </p>
              )}
            </form>

            <GoogleAuthButton
              label={t('authExtra.googleContinue')}
              userType={userType}
              language={prefLang}
              onError={setError}
            />

            <p className="text-center text-[11px] text-slate-500 dark:text-slate-400">
              {t('legal.oauthNotice')}{' '}
              <Link to="/privacy" className="underline">{t('legal.privacyLink')}</Link> •{' '}
              <Link to="/terms" className="underline">{t('legal.termsLink')}</Link>
            </p>

            <p className="text-center text-sm text-slate-600 dark:text-slate-300">
              {t('auth.hasAccount')}{' '}
              <Link to="/login" className="font-semibold text-[#4338ca] dark:text-[#38bdf8] hover:underline">
                {t('auth.signIn')}
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </PublicLayout>
  );
}
