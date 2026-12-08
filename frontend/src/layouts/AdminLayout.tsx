import type { ReactNode } from 'react';
import { BarChart3, FileText, History, Users } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar, type NavItem } from '../components/Sidebar';
import { useLanguage } from '../hooks/useLanguage';

export function AdminLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const items: NavItem[] = [
    { to: '/admin', label: t('adminConsole.overview'), icon: BarChart3 },
    { to: '/admin/users', label: t('adminConsole.users'), icon: Users },
    { to: '/admin/content', label: t('adminConsole.content'), icon: FileText },
    { to: '/admin/audit-logs', label: t('adminConsole.auditLogs'), icon: History },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fc] transition-colors duration-200 dark:bg-[#050a18]">
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <Sidebar items={items} title={t('sidebar.adminConsole')} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-up">{children}</main>
      </div>
    </div>
  );
}
