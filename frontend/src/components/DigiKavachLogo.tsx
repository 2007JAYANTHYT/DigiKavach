import { cn } from '../utils/helpers';

interface DigiKavachLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  inverted?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-16 w-16',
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
          <linearGradient id="dk-shield-grad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="55%" stopColor="#0f1f3d" />
            <stop offset="100%" stopColor="#3b5bdb" />
          </linearGradient>
          <linearGradient id="dk-facet-grad" x1="32" y1="8" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4c6ef5" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#0f1f3d" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        {/* Outer Kavach Shield */}
        <path
          d="M32 4L10 13.5V30.5C10 44.8 19.6 56.8 32 60C44.4 56.8 54 44.8 54 30.5V13.5L32 4Z"
          fill="url(#dk-shield-grad)"
          stroke="#91a7ff"
          strokeWidth="2"
        />

        {/* Right dimensional facet */}
        <path
          d="M32 4L54 13.5V30.5C54 44.8 44.4 56.8 32 60V4Z"
          fill="url(#dk-facet-grad)"
        />

        {/* Inner Protective Armor Rim */}
        <path
          d="M32 10L16 17V30.5C16 41.3 23 50.5 32 53.5C41 50.5 48 41.3 48 30.5V17L32 10Z"
          stroke="#dbe4ff"
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />

        {/* Digital Circuit Lines */}
        <path
          d="M22 24H27L30 28M42 24H37L34 28M32 39V46"
          stroke="#38bdf8"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="21" cy="24" r="2.2" fill="#38bdf8" />
        <circle cx="43" cy="24" r="2.2" fill="#38bdf8" />

        {/* Central Protective Check / Core Crest */}
        <path
          d="M25.5 31.5L30.2 36.2L39 27.2"
          stroke="#ffffff"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="18.5" r="2.5" fill="#f59f00" />
      </svg>

      {showText && (
        <span className={cn('font-extrabold tracking-tight', textSizes[size])}>
          <span className={inverted ? 'text-white' : 'text-[#0f1f3d]'}>Digi</span>
          <span className={inverted ? 'text-[#91a7ff]' : 'text-[#3b5bdb]'}>Kavach</span>
        </span>
      )}
    </span>
  );
}
