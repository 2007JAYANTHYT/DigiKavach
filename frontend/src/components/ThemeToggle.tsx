import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import { cn } from '../utils/helpers';

interface ThemeToggleProps {
  compact?: boolean;
  large?: boolean;
  className?: string;
}

export function ThemeToggle({ compact = false, large = false, className }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const label = isDark ? t('theme.toDay') : t('theme.toNight');

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={cn(
        'group inline-flex items-center justify-center gap-2 rounded-xl border transition-all duration-200 cursor-pointer active:scale-95',
        large
          ? 'min-h-[3.25rem] px-4 py-2.5 text-base font-bold rounded-2xl border-2 border-[#1e3a5f] bg-white text-[#0f1f3d] hover:bg-[#f0f4ff] dark:border-[#748ffc] dark:bg-[#111f38] dark:text-slate-100 dark:hover:bg-[#182b4d]'
          : compact
            ? 'h-9 px-2.5 text-xs font-semibold border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-[#243b64] dark:bg-[#101e38] dark:text-slate-200 dark:hover:bg-[#16294b]'
            : 'px-3 py-1.5 text-sm font-medium border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-[#243b64] dark:bg-[#101e38] dark:text-slate-200 dark:hover:bg-[#16294b]',
        className
      )}
    >
      <span className="relative inline-flex h-4 w-4 items-center justify-center">
        {isDark ? (
          <Sun
            className="h-4 w-4 text-amber-400 transition-transform duration-300 group-hover:rotate-45"
            aria-hidden="true"
          />
        ) : (
          <Moon
            className="h-4 w-4 text-[#1e3a5f] transition-transform duration-300 group-hover:-rotate-12"
            aria-hidden="true"
          />
        )}
      </span>
      <span>{isDark ? t('theme.day') : t('theme.night')}</span>
    </button>
  );
}
