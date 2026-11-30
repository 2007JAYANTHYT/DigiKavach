import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, PhoneCall, X } from 'lucide-react';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { LanguageSwitcher } from './LanguageSwitcher';
import { DigiKavachLogo } from './DigiKavachLogo';
import { Button } from './ui/Button';

export function Navbar() {
  const { isAuthenticated, logout, getDashboardRoute } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center" aria-label={t('app.name')}>
          <DigiKavachLogo size="md" />
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          <Link to="/" className="text-sm font-medium text-slate-700 hover:text-[#1e3a5f]">
            {t('nav.home')}
          </Link>
          <Link to="/features" className="text-sm font-medium text-slate-700 hover:text-[#1e3a5f]">
            {t('nav.features')}
          </Link>
          <Link to="/about" className="text-sm font-medium text-slate-700 hover:text-[#1e3a5f]">
            {t('nav.about')}
          </Link>
          <Link
            to="/emergency"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-sm font-semibold text-[#e03131] hover:bg-red-100"
          >
            <PhoneCall className="h-4 w-4" />
            {t('nav.emergency')}
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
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

        <button
          type="button"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 space-y-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link to="/" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800">
              {t('nav.home')}
            </Link>
            <Link to="/features" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800">
              {t('nav.features')}
            </Link>
            <Link to="/about" onClick={() => setOpen(false)} className="py-2 font-medium text-slate-800">
              {t('nav.about')}
            </Link>
            <Link to="/emergency" onClick={() => setOpen(false)} className="py-2 font-semibold text-[#e03131]">
              {t('nav.emergency')}
            </Link>
          </div>
          <div className="pt-2 border-t border-slate-100">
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
