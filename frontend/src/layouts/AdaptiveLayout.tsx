import type { ReactNode } from 'react';
import { useAuth } from '../features/auth/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { DashboardLayout } from './DashboardLayout';
import { PublicLayout } from './PublicLayout';
import { Spinner } from '../components/ui/Progress';

export function AdaptiveLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const { t } = useLanguage();

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-2 bg-[#f4f7fc] px-4 text-center dark:bg-[#050a18]">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }

  if (isAuthenticated) {
    return <DashboardLayout>{children}</DashboardLayout>;
  }
  return <PublicLayout>{children}</PublicLayout>;
}
