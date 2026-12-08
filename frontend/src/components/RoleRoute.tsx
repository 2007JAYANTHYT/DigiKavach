import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import type { UserRole } from '../types/auth';
import { DASHBOARD_ROUTES } from '../utils/constants';
import { Spinner } from './ui/Spinner';

export function RoleRoute({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#f4f7fc] px-4 text-center dark:bg-[#050a18]">
        <Spinner label={t('common.loading')} />
        <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{t('common.slowConnection')}</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    const fallback = DASHBOARD_ROUTES[user.role] || '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
