import { cn } from '../utils/helpers';

interface DigiKavachLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  showSubtext?: boolean;
  inverted?: boolean;
  animated?: boolean;
  className?: string;
}

const iconSizes: Record<NonNullable<DigiKavachLogoProps['size']>, string> = {
  sm: 'h-8 w-8 aspect-square',
  md: 'h-10 w-10 aspect-square',
  lg: 'h-12 w-12 aspect-square',
  xl: 'h-20 w-20 aspect-square',
  '2xl': 'h-28 w-28 aspect-square',
};

const pixelSizes: Record<NonNullable<DigiKavachLogoProps['size']>, number> = {
  sm: 32,
  md: 40,
  lg: 48,
  xl: 80,
  '2xl': 112,
};

const textSizes: Record<NonNullable<DigiKavachLogoProps['size']>, string> = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
  xl: 'text-3xl',
  '2xl': 'text-4xl',
};

export function DigiKavachLogo({
  size = 'md',
  showText = true,
  showSubtext = false,
  inverted = false,
  animated = false,
  className,
}: DigiKavachLogoProps) {
  const px = pixelSizes[size];

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <img
        src="/brand/logo.png"
        alt="DigiKavach Logo"
        width={px}
        height={px}
        className={cn(
          'shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-red-500/35',
          iconSizes[size],
          animated && 'animate-pop-in'
        )}
      />

      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn('font-black tracking-tight', textSizes[size])}>
            <span className={inverted ? 'text-white' : 'text-[#0b132b] dark:text-white'}>Digi</span>
            <span
              className={cn(
                'bg-gradient-to-r bg-clip-text text-transparent',
                inverted
                  ? 'from-[#fb7185] to-[#ef4444]'
                  : 'from-[#dc2626] to-[#e11d48] dark:from-[#f87171] dark:to-[#fb7185]'
              )}
            >
              Kavach
            </span>
          </span>
          {showSubtext && (
            <span
              className={cn(
                'mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em]',
                inverted ? 'text-rose-200' : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Learn • Explore • Stay Safe
            </span>
          )}
        </span>
      )}
    </span>
  );
}
