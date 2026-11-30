import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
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

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner />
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
