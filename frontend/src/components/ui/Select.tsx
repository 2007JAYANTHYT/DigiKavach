import type { SelectHTMLAttributes } from 'react';
import { cn } from '../../utils/helpers';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function Select({ label, error, id, className, children, ...props }: SelectProps) {
  const selectId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 focus:border-[#3b5bdb] dark:border-[#243b64] dark:bg-[#091326] dark:text-slate-100 dark:focus:border-[#748ffc]',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
