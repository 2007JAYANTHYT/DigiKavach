import type { ReactNode } from 'react';
import { BarChart3, FileText, History, Users } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Sidebar, type NavItem } from '../components/Sidebar';

export function AdminLayout({ children }: { children: ReactNode }) {
  const items: NavItem[] = [
    { to: '/admin', label: 'Analytics Overview', icon: BarChart3 },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/content', label: 'Content Management', icon: FileText },
    { to: '/admin/audit-logs', label: 'Audit Logs', icon: History },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 transition-colors duration-200 dark:bg-[#070f1f]">
      <Navbar />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col lg:flex-row">
        <Sidebar items={items} title="Admin Console" />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-up">{children}</main>
      </div>
    </div>
  );
}
