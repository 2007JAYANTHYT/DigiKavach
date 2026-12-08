import { cn } from '../../utils/helpers';

export function Spinner({ className, label = 'Loading...' }: { className?: string; label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-8" role="status" aria-label={label}>
      <div
        className={cn(
          'h-7 w-7 animate-spin rounded-full border-3 border-[#3b5bdb] border-t-transparent',
          className
        )}
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export function Progress({
  value,
  max = 100,
  label,
  className,
}: {
  value: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, Math.round((value / max) * 100)));
  return (
    <div className={cn('space-y-1', className)}>
      {label && (
        <div className="flex justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>{label}</span>
          <span>{pct}%</span>
        </div>
      )}
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-[#1b2e52]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-[#3b5bdb] transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
