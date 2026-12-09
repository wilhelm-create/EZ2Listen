import React, { useId } from 'react';

export type BrandLogoSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
}

const CONTAINER_SIZE_CLASSES: Record<BrandLogoSize, string> = {
  xs: 'h-6 w-6 rounded-lg',
  sm: 'h-7 w-7 rounded-xl',
  md: 'h-8 w-8 sm:h-9 sm:w-9 rounded-2xl',
  lg: 'h-11 w-11 rounded-2xl',
};

const SVG_SIZE_CLASSES: Record<BrandLogoSize, string> = {
  xs: 'h-4 w-4',
  sm: 'h-[18px] w-[18px]',
  md: 'h-5 w-5 sm:h-[22px] sm:w-[22px]',
  lg: 'h-7 w-7',
};

export function BrandLogo({
  size = 'md',
  showWordmark = true,
  wordmarkClassName,
  className,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const skyGradId = `ez-wave-sky-${uid}`;
  const irisGradId = `ez-wave-iris-${uid}`;
  const orchidGradId = `ez-wave-orchid-${uid}`;
  const coreGradId = `ez-wave-core-${uid}`;

  return (
    <span className={`inline-flex items-center gap-2${className ? ` ${className}` : ''}`}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/85 bg-gradient-to-br from-white/90 via-[#eef2ff]/80 to-[#f5d0fe]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_18px_-6px_rgba(79,70,229,0.28)] dark:border-indigo-300/25 dark:from-[#161f38]/90 dark:via-[#1e1b4b]/80 dark:to-[#3b0764]/65 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_8px_20px_-6px_rgba(2,6,23,0.7)] ${CONTAINER_SIZE_CLASSES[size]}`}
      >
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className={SVG_SIZE_CLASSES[size]}
        >
          <defs>
            <linearGradient id={skyGradId} x1="6" y1="18" x2="58" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#3b6df6" />
              <stop offset="55%" stopColor="#7dd3fc" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id={irisGradId} x1="6" y1="44" x2="58" y2="20" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="50%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <linearGradient id={orchidGradId} x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#c084fc" />
              <stop offset="55%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#7dd3fc" />
            </linearGradient>
            <linearGradient id={coreGradId} x1="32" y1="18" x2="32" y2="46" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>

          {/* Back diaphanous wave ribbon (Orchid / Rose) */}
          <path
            d="M8 38C15 20 24 20 32 32C40 44 49 44 56 26"
            stroke={`url(#${orchidGradId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />

          {/* Mid intertwined wave ribbon (Iris) */}
          <path
            d="M8 26C16 44 25 44 32 32C39 20 48 20 56 38"
            stroke={`url(#${irisGradId})`}
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeOpacity="0.82"
          />

          {/* Front prism wave ribbon (Sky / Indigo) */}
          <path
            d="M8 32C14.5 16 23.5 48 32 32C40.5 16 49.5 48 56 32"
            stroke={`url(#${skyGradId})`}
            strokeWidth="4.75"
            strokeLinecap="round"
            strokeOpacity="0.95"
          />

          {/* Subtle center harmonic bars & prism node */}
          <rect x="24" y="27" width="3" height="10" rx="1.5" fill={`url(#${coreGradId})`} fillOpacity="0.88" />
          <rect x="30.5" y="22" width="3" height="20" rx="1.5" fill={`url(#${coreGradId})`} />
          <rect x="37" y="27" width="3" height="10" rx="1.5" fill={`url(#${coreGradId})`} fillOpacity="0.88" />
        </svg>
      </span>
      {showWordmark ? (
        <span className={wordmarkClassName ?? 'font-bold tracking-tight text-slate-900 dark:text-white'}>
          EZ
          <span className="bg-gradient-to-r from-[#3b6df6] via-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent dark:from-[#7dd3fc] dark:via-[#c084fc] dark:to-[#f472b6]">
            2
          </span>
          Listen
        </span>
      ) : null}
    </span>
  );
}
