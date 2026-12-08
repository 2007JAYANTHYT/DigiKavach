import { NavLink } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../utils/helpers';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  danger?: boolean;
}

export function Sidebar({ items, title }: { items: NavItem[]; title?: string }) {
  return (
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200/80 bg-white/95 dark:border-[#1e2e52] dark:bg-[#081024]">
      <div className="p-4">
        {title && (
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
            {title}
          </p>
        )}
        <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col" aria-label="Sidebar navigation">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard' || item.to === '/admin'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-gradient-to-r from-[#121f4a] to-[#4338ca] text-white shadow-sm dark:from-[#4338ca] dark:to-[#0284c7]'
                      : item.danger
                        ? 'text-[#e03131] hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40'
                        : 'text-slate-700 hover:bg-indigo-50/70 dark:text-slate-200 dark:hover:bg-[#132247]'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
