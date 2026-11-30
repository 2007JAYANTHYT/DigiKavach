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
    <aside className="w-full lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 bg-white">
      <div className="p-4">
        {title && (
          <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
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
                    'flex items-center gap-3 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#0f1f3d] text-white'
                      : item.danger
                        ? 'text-[#e03131] hover:bg-red-50'
                        : 'text-slate-700 hover:bg-slate-100'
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
