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
  primary: 'bg-[#1e3a5f] text-white hover:bg-[#0f1f3d] focus-visible:ring-2 focus-visible:ring-[#4c6ef5]',
  secondary: 'bg-[#3b5bdb] text-white hover:bg-[#364fc7] focus-visible:ring-2 focus-visible:ring-[#4c6ef5]',
  outline: 'border-2 border-[#1e3a5f] text-[#1e3a5f] bg-white hover:bg-[#f0f4ff]',
  danger: 'bg-[#e03131] text-white hover:bg-[#c92a2a] focus-visible:ring-2 focus-visible:ring-red-400',
  ghost: 'text-slate-700 hover:bg-slate-100',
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
        'inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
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
