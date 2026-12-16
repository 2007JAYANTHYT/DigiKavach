import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, PhoneCall, X } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { LanguageSwitcher } from './LanguageSwitcher';
import { ThemeToggle } from './ThemeToggle';
import { DigiKavachLogo } from './DigiKavachLogo';
import { Button } from './ui/Button';

export function Navbar() {
  const { isAuthenticated, logout, getDashboardRoute } = useAuth();
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const isLoginPage = pathname === '/login';
  const homeDestination = isAuthenticated ? getDashboardRoute() : '/';

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-[#1e2e52] dark:bg-[#081024]/92">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to={homeDestination} className="flex items-center" aria-label={t('app.name')}>
          <DigiKavachLogo size="md" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          <Link to={homeDestination} className="text-sm font-medium text-slate-700 hover:text-[#4338ca] dark:text-slate-200 dark:hover:text-[#38bdf8] transition-colors">
            {isAuthenticated ? t('nav.dashboard') : t('nav.home')}
          </Link>
          <Link to="/features" className="text-sm font-medium text-slate-700 hover:text-[#4338ca] dark:text-slate-200 dark:hover:text-[#38bdf8] transition-colors">
            {t('nav.features')}
          </Link>
          <Link to="/about" className="text-sm font-medium text-slate-700 hover:text-[#4338ca] dark:text-slate-200 dark:hover:text-[#38bdf8] transition-colors">
            {t('nav.about')}
          </Link>
          <Link to="/docs" className="text-sm font-medium text-slate-700 hover:text-[#4338ca] dark:text-slate-200 dark:hover:text-[#38bdf8] transition-colors">
            {t('nav.docs')}
          </Link>
          <Link to="/legal" className="text-sm font-medium text-slate-700 hover:text-[#4338ca] dark:text-slate-200 dark:hover:text-[#38bdf8] transition-colors">
            {t('nav.legal')}
          </Link>
          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-[#e03131] hover:bg-red-100 dark:bg-red-950/60 dark:text-red-300 dark:hover:bg-red-950 transition-colors"
          >
            <PhoneCall className="h-4 w-4" />
            {t('nav.emergency')}
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {!isLoginPage && <ThemeToggle compact />}
          <LanguageSwitcher />
          {isAuthenticated ? (
            <>
              <Link to={getDashboardRoute()}>
                <Button size="sm" variant="primary">
                  {t('nav.dashboard')}
                </Button>
              </Link>
              <Button size="sm" variant="ghost" onClick={logout}>
                {t('nav.logout')}
              </Button>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button size="sm" variant="outline">
                  {t('nav.login')}
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm" variant="primary">
                  {t('nav.register')}
                </Button>
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          {!isLoginPage && <ThemeToggle compact />}
          <button
            type="button"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#16284a]"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-fade-up border-t border-slate-200 bg-white px-4 py-4 space-y-3 md:hidden dark:border-[#1e2e52] dark:bg-[#081024]">
          <div className="flex flex-col gap-2">
            <Link to={homeDestination} onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800 dark:text-slate-100">
              {isAuthenticated ? t('nav.dashboard') : t('nav.home')}
            </Link>
            <Link to="/features" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800 dark:text-slate-100">
              {t('nav.features')}
            </Link>
            <Link to="/about" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800 dark:text-slate-100">
              {t('nav.about')}
            </Link>
            <Link to="/docs" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800 dark:text-slate-100">
              {t('nav.docs')}
            </Link>
            <Link to="/legal" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800 dark:text-slate-100">
              {t('nav.legal')}
            </Link>
            <div className="flex flex-wrap gap-3 py-1 text-xs text-slate-600 dark:text-slate-300">
              <Link to="/privacy" onClick={() => setOpen(false)} className="underline">
                {t('footer.privacyPolicy')}
              </Link>
              <Link to="/terms" onClick={() => setOpen(false)} className="underline">
                {t('footer.termsDisclaimers')}
              </Link>
              <Link to="/disclaimer" onClick={() => setOpen(false)} className="underline">
                {t('footer.aiDisclaimer')}
              </Link>
              <Link to="/cookies" onClick={() => setOpen(false)} className="underline">
                {t('footer.storagePolicy')}
              </Link>
            </div>
            <Link to="/emergency" onClick={() => setOpen(false)} className="py-2 font-semibold text-[#e03131] dark:text-red-400">
              {t('nav.emergency')}
            </Link>
          </div>
          <div className="pt-2 border-t border-slate-100 dark:border-[#1f3358]">
            <LanguageSwitcher />
          </div>
          <div className="flex gap-2 pt-2">
            {isAuthenticated ? (
              <>
                <Link to={getDashboardRoute()} onClick={() => setOpen(false)} className="flex-1">
                  <Button className="w-full" size="sm">
                    {t('nav.dashboard')}
                  </Button>
                </Link>
                <Button size="sm" variant="outline" onClick={logout}>
                  {t('nav.logout')}
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="flex-1">
                  <Button className="w-full" size="sm" variant="outline">
                    {t('nav.login')}
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="flex-1">
                  <Button className="w-full" size="sm">
                    {t('nav.register')}
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
