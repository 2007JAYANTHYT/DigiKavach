import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type CardVariant = 'default' | 'navy' | 'info' | 'success';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: CardVariant;
}

const cardVariantClasses: Record<CardVariant, string> = {
  default: 'border-slate-200/90 bg-white dark:border-[#1e2e52] dark:bg-[#0c162d]',
  navy: 'border-[#1b2a63] bg-gradient-to-br from-[#081024] via-[#121f4a] to-[#312e81] text-white dark:border-[#2a3f78] dark:from-[#0b1533] dark:via-[#162457] dark:to-[#3730a3] dark:text-white',
  info: 'border-2 border-indigo-500/80 bg-indigo-50/70 dark:border-sky-400/60 dark:bg-[#132247]',
  success: 'border-emerald-300 bg-emerald-50/50 dark:border-emerald-700/70 dark:bg-emerald-950/35',
};

export function Card({ className, variant = 'default', children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border shadow-sm transition-colors duration-200',
        cardVariantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: CardProps) {
  return (
    <div className={cn('border-b border-slate-100 px-6 py-4 dark:border-[#1e2e52]', className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: CardProps) {
  return (
    <div className={cn('p-6', className)} {...props}>
      {children}
    </div>
  );
}
