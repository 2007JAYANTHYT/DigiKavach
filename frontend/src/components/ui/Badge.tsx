import type { ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type BadgeVariant = 'default' | 'success' | 'warning' | 'danger' | 'info';

const classes: Record<BadgeVariant, string> = {
  default: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-[#132247] dark:text-slate-200 dark:border-[#1e2e52]',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800/70',
  warning: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/70',
  danger: 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/60 dark:text-red-200 dark:border-red-800/70',
  info: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800/70',
};

export function Badge({
  variant = 'default',
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        classes[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
