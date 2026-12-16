import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { LogOut, PhoneCall, Scale } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { ThemeToggle } from '../components/ThemeToggle';
import { DigiKavachLogo } from '../components/DigiKavachLogo';

export function SeniorLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="senior-mode min-h-screen bg-[#f4f7fc] text-[#0b132b] transition-colors duration-200 dark:bg-[#050a18] dark:text-slate-100">
      <header className="border-b-4 border-[#1b2a63] bg-white px-4 py-4 sm:px-8 dark:border-sky-500/70 dark:bg-[#081024]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4">
          <Link to="/senior" className="flex items-center" aria-label={t('app.name')}>
            <DigiKavachLogo size="lg" />
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle large />
            <LanguageSwitcher large />
            <Link
              to="/legal"
              className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-300 bg-white px-4 py-3 text-base font-bold text-[#0b132b] hover:bg-slate-100 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-100 dark:hover:bg-[#182b4d]"
            >
              <Scale className="h-5 w-5" />
              <span>{t('nav.legal')}</span>
            </Link>
            <Link
              to="/senior/emergency"
              className="inline-flex items-center gap-2 rounded-2xl bg-[#e03131] px-5 py-3 text-lg font-extrabold text-white shadow transition-transform active:scale-95 hover:bg-[#c92a2a]"
            >
              <PhoneCall className="h-6 w-6" />
              <span>1930</span>
            </Link>
            {isAuthenticated && (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-2 rounded-2xl border-2 border-slate-400 bg-white px-4 py-3 text-base font-bold text-slate-900 hover:bg-slate-100 dark:border-[#243b64] dark:bg-[#111f38] dark:text-slate-100 dark:hover:bg-[#182b4d]"
              >
                <LogOut className="h-5 w-5" />
                <span>{t('nav.logout')}</span>
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 animate-fade-up">{children}</main>
    </div>
  );
}
