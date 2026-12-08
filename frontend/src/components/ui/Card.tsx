import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type CardVariant = 'default' | 'navy' | 'info' | 'success';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  variant?: CardVariant;
}

const cardVariantClasses: Record<CardVariant, string> = {
  default: 'border-slate-200 bg-white dark:border-[#1f3358] dark:bg-[#0e1a30]',
  navy: 'border-[#0f1f3d] bg-[#0f1f3d] text-white dark:border-[#284475] dark:bg-[#0f1f3d] dark:text-white',
  info: 'border-2 border-[#3b5bdb] bg-[#f0f4ff] dark:border-[#4c6ef5] dark:bg-[#16284a]',
  success: 'border-emerald-300 bg-emerald-50/40 dark:border-emerald-700/70 dark:bg-emerald-950/35',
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
    <div className={cn('border-b border-slate-100 px-6 py-4 dark:border-[#1c2f52]', className)} {...props}>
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
