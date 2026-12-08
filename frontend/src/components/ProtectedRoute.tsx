import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { Spinner } from './ui/Spinner';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#f4f7fc] px-4 text-center dark:bg-[#050a18]">
        <Spinner label={t('common.loading')} />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t('common.slowConnection')}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
