import { useId } from 'react';
import { cn } from '../utils/helpers';

interface DigiKavachLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  showText?: boolean;
  showSubtext?: boolean;
  inverted?: boolean;
  animated?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-8 w-8 aspect-square',
  md: 'h-10 w-10 aspect-square',
  lg: 'h-12 w-12 aspect-square',
  xl: 'h-20 w-20 aspect-square',
  '2xl': 'h-28 w-28 aspect-square',
};

const textSizes = {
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
  const uid = useId().replace(/:/g, '');
  const plateId = `dk-plate-${uid}`;
  const plateRimId = `dk-plate-rim-${uid}`;
  const shieldFillId = `dk-shield-fill-${uid}`;
  const shieldRimId = `dk-shield-rim-${uid}`;
  const ringId = `dk-core-ring-${uid}`;

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn('shrink-0 drop-shadow-sm', iconSizes[size])}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={plateId} x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#050A18" />
            <stop offset="52%" stopColor="#121F4A" />
            <stop offset="100%" stopColor="#312E81" />
          </linearGradient>
          <linearGradient id={plateRimId} x1="3" y1="3" x2="61" y2="61" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.85" />
            <stop offset="55%" stopColor="#818CF8" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={shieldFillId} x1="15" y1="11" x2="49" y2="53" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="60%" stopColor="#1E2F6F" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
          <linearGradient id={shieldRimId} x1="15" y1="11" x2="49" y2="53" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#A5B4FC" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id={ringId} x1="23" y1="25" x2="41" y2="43" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>

        {/* True 1:1 Cyber Obsidian Squircle Badge */}
        <rect
          x="2.5"
          y="2.5"
          width="59"
          height="59"
          rx="16.5"
          fill={`url(#${plateId})`}
          stroke={`url(#${plateRimId})`}
          strokeWidth="2"
        />

        {/* Subtle Top-Right Crystalline Sheen */}
        <path
          d="M32 3.5H45C54.1 3.5 60.5 9.9 60.5 19V32L32 3.5Z"
          fill="#38BDF8"
          fillOpacity="0.09"
        />

        {/* Subtle Inner Cyber Orbit Accent */}
        <circle
          cx="32"
          cy="32"
          r="23.5"
          stroke="#38BDF8"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Centered Layered Prism Shield */}
        <path
          d="M32 10.5L49 17.5V30.5C49 41.6 41.7 50 32 53.5C22.3 50 15 41.6 15 30.5V17.5L32 10.5Z"
          fill={`url(#${shieldFillId})`}
          stroke={`url(#${shieldRimId})`}
          strokeWidth="2.1"
          strokeLinejoin="round"
          className={animated ? 'dk-stroke-shield' : undefined}
        />

        {/* Inner Facet & Sovereign Amber Sentinel Diamond */}
        <path
          d="M32 10.5L49 17.5V30.5C49 41.6 41.7 50 32 53.5V10.5Z"
          fill="#38BDF8"
          fillOpacity="0.12"
        />
        <path d="M32 14.5L34.9 17.4L32 20.3L29.1 17.4L32 14.5Z" fill="#F59E0B" />

        {/* Radiant Verification Ring */}
        <circle
          cx="32"
          cy="33.8"
          r="9.6"
          fill="#0EA5E9"
          fillOpacity="0.16"
          stroke={`url(#${ringId})`}
          strokeWidth="2.2"
          className={animated ? 'dk-stroke-ring' : undefined}
        />

        {/* Crisp Verified Armor Checkmark */}
        <path
          d="M27.3 34.1L30.8 37.6L37.5 30.1"
          stroke="#FFFFFF"
          strokeWidth="2.9"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animated ? 'dk-stroke-check' : undefined}
        />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn('font-black tracking-tight', textSizes[size])}>
            <span className={inverted ? 'text-white' : 'text-[#0B132B] dark:text-white'}>Digi</span>
            <span
              className={cn(
                'bg-gradient-to-r bg-clip-text text-transparent',
                inverted
                  ? 'from-[#A5B4FC] to-[#38BDF8]'
                  : 'from-[#4338CA] to-[#0284C7] dark:from-[#818CF8] dark:to-[#38BDF8]'
              )}
            >
              Kavach
            </span>
          </span>
          {showSubtext && (
            <span
              className={cn(
                'mt-0.5 text-[10px] font-bold uppercase tracking-[0.22em]',
                inverted ? 'text-[#93C5FD]' : 'text-slate-500 dark:text-slate-400'
              )}
            >
              Cyber Armor
            </span>
          )}
        </span>
      )}
    </span>
  );
}
