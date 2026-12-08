import { useEffect, useState } from 'react';
import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';
import { Button } from './ui/Button';
import { useLanguage } from '../hooks/useLanguage';
import { isSupabaseConfigured, signInWithGoogleOAuth } from '../services/supabase';

interface GoogleAuthButtonProps {
  label?: string;
  userType?: string;
  language?: string;
  onError?: (message: string) => void;
}

export function GoogleAuthButton({
  label = 'Continue with Google',
  userType = 'student',
  language = 'en',
  onError,
}: GoogleAuthButtonProps) {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = Browser.addListener('browserFinished', () => {
      setLoading(false);
    });
    return () => {
      listener.then((h) => h.remove()).catch(() => {});
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      await signInWithGoogleOAuth({ userType, language });
      if (Capacitor.isNativePlatform()) {
        setLoading(false);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to start Google Sign-In. Check Supabase Google provider configuration.';
      onError?.(msg);
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="relative flex items-center py-1">
        <div className="flex-grow border-t border-slate-200 dark:border-[#1f3358]" />
        <span className="mx-3 shrink text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('authExtra.orDivider')}
        </span>
        <div className="flex-grow border-t border-slate-200 dark:border-[#1f3358]" />
      </div>

      <Button
        type="button"
        variant="outline"
        size="lg"
        className="w-full border-slate-300 text-slate-800 hover:bg-slate-50 dark:border-[#2a4370] dark:bg-[#111f38] dark:text-slate-100 dark:hover:bg-[#182b4d]"
        isLoading={loading}
        disabled={!isSupabaseConfigured}
        onClick={handleGoogleSignIn}
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        <span>{label}</span>
      </Button>

      {!isSupabaseConfigured && (
        <p className="text-center text-xs text-slate-500">
          Set VITE_SUPABASE_URL &amp; VITE_SUPABASE_ANON_KEY to enable Google OAuth.
        </p>
      )}
    </div>
  );
}
