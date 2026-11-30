import { cn } from '../utils/helpers';

interface DigiKavachLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showSubtext?: boolean;
  inverted?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-20 w-20',
};

const textSizes = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-2xl',
  xl: 'text-3xl',
};

export function DigiKavachLogo({
  size = 'md',
  showText = true,
  showSubtext = false,
  inverted = false,
  className,
}: DigiKavachLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn('shrink-0', iconSizes[size])}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="dk-armor-bg" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="55%" stopColor="#0f1f3d" />
            <stop offset="100%" stopColor="#2b4acb" />
          </linearGradient>
          <linearGradient id="dk-armor-bevel" x1="32" y1="4" x2="55" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4c6ef5" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0f1f3d" stopOpacity="0.05" />
          </linearGradient>
        </defs>

        {/* Outer Hexagonal Kavach (Armor Shield) */}
        <path
          d="M32 3L9 12.5V31.5C9 45.8 18.8 57.5 32 61C45.2 57.5 55 45.8 55 31.5V12.5L32 3Z"
          fill="url(#dk-armor-bg)"
          stroke="#91a7ff"
          strokeWidth="2"
        />

        {/* Right Armor Bevel */}
        <path
          d="M32 3L55 12.5V31.5C55 45.8 45.2 57.5 32 61V3Z"
          fill="url(#dk-armor-bevel)"
        />

        {/* Inner Protective Armor Plate */}
        <path
          d="M32 8.5L14.5 16V31.2C14.5 42.3 22 51.4 32 54.6C42 51.4 49.5 42.3 49.5 31.2V16L32 8.5Z"
          stroke="#dbe4ff"
          strokeOpacity="0.35"
          strokeWidth="1.4"
        />

        {/* Top Sentinel Diamond (Kavach Crest) */}
        <path d="M32 11.5L35.5 15L32 18.5L28.5 15L32 11.5Z" fill="#f59f00" />

        {/* Geometric Digital "D" (left half) */}
        <path
          d="M19.5 23.5H25.5C29.4 23.5 31.5 26 31.5 31.5C31.5 37 29.4 39.5 25.5 39.5H19.5V23.5Z"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />

        {/* Geometric Digital "K" (right half) */}
        <path
          d="M35 23.5V39.5M44.5 23.5L36.5 31.5L44.5 39.5"
          stroke="#38bdf8"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Digital Circuit Connectors & Nodes */}
        <path
          d="M32 43.5V49.5M23 43.5L27 46.5M41 43.5L37 46.5"
          stroke="#748ffc"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="32" cy="50" r="2" fill="#f59f00" />
        <circle cx="22.5" cy="43.5" r="1.6" fill="#38bdf8" />
        <circle cx="41.5" cy="43.5" r="1.6" fill="#38bdf8" />
      </svg>

      {showText && (
        <span className="flex flex-col leading-none">
          <span className={cn('font-extrabold tracking-tight', textSizes[size])}>
            <span className={inverted ? 'text-white' : 'text-[#0f1f3d] dark:text-white'}>Digi</span>
            <span className={inverted ? 'text-[#74c0fc]' : 'text-[#3b5bdb] dark:text-[#74c0fc]'}>Kavach</span>
          </span>
          {showSubtext && (
            <span
              className={cn(
                'mt-0.5 text-[10px] font-bold uppercase tracking-[0.2em]',
                inverted ? 'text-[#bac8ff]' : 'text-slate-500'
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
