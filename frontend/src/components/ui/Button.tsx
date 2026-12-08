import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/helpers';

type Variant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  isLoading?: boolean;
  children: ReactNode;
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-gradient-to-r from-[#121f4a] to-[#4338ca] text-white shadow-sm hover:from-[#0b132b] hover:to-[#3730a3] dark:from-[#4338ca] dark:to-[#0284c7] dark:hover:from-[#4f46e5] dark:hover:to-[#0ea5e9] focus-visible:ring-2 focus-visible:ring-sky-400',
  secondary: 'bg-gradient-to-r from-[#4338ca] to-[#0284c7] text-white shadow-sm hover:from-[#3730a3] hover:to-[#0369a1] dark:from-[#4f46e5] dark:to-[#0ea5e9] dark:hover:from-[#6366f1] dark:hover:to-[#38bdf8] focus-visible:ring-2 focus-visible:ring-sky-400',
  outline: 'border-2 border-[#1b2a63] text-[#1b2a63] bg-white hover:bg-indigo-50/70 dark:border-sky-400/60 dark:text-sky-200 dark:bg-[#0c162d] dark:hover:bg-[#142347]',
  danger: 'bg-[#e03131] text-white hover:bg-[#c92a2a] focus-visible:ring-2 focus-visible:ring-red-400',
  ghost: 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-[#142347]',
};

const sizeClasses: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-4 py-2.5 text-sm font-medium rounded-lg',
  lg: 'px-6 py-3 text-base font-semibold rounded-xl',
  xl: 'px-7 py-4 text-xl font-bold rounded-2xl min-h-[3.75rem]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {isLoading && (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
