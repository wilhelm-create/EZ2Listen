import { useId } from 'react';

export type BrandLogoSize = 'xs' | 'sm' | 'md' | 'lg';

export interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  wordmarkClassName?: string;
  className?: string;
}

const SIZE_CONFIG: Record<
  BrandLogoSize,
  {
    box: string;
    svg: string;
    gap: string;
    wordmark: string;
  }
> = {
  xs: {
    box: 'h-5 w-5 rounded-2xl',
    svg: 'h-3.5 w-3.5',
    gap: 'gap-1.5',
    wordmark: 'text-xs font-bold tracking-tight text-slate-900 dark:text-white',
  },
  sm: {
    box: 'h-8 w-8 rounded-2xl',
    svg: 'h-5 w-5',
    gap: 'gap-2',
    wordmark: 'text-sm font-bold tracking-tight text-slate-900 dark:text-white',
  },
  md: {
    box: 'h-10 w-10 rounded-2xl',
    svg: 'h-6 w-6',
    gap: 'gap-2.5',
    wordmark: 'text-base font-bold tracking-tight text-slate-900 dark:text-white',
  },
  lg: {
    box: 'h-14 w-14 rounded-2xl',
    svg: 'h-9 w-9',
    gap: 'gap-3',
    wordmark: 'text-xl font-bold tracking-tight text-slate-900 dark:text-white',
  },
};

/**
 * Refractive frosted-glass EZ2Listen brand mark (Light Dawn Opal & Dark Nocturnal Aurora)
 * featuring an intertwined 3-ribbon diaphanous acoustic wave and optional contiguous wordmark.
 */
export function BrandLogo({
  size = 'sm',
  showWordmark = false,
  wordmarkClassName,
  className,
}: BrandLogoProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const cfg = SIZE_CONFIG[size];

  const haloGradId = `ez-halo-${uid}`;
  const ribbon1GradId = `ez-rib1-${uid}`;
  const ribbon2GradId = `ez-rib2-${uid}`;
  const ribbon3GradId = `ez-rib3-${uid}`;

  return (
    <span className={`inline-flex shrink-0 items-center ${cfg.gap} ${className ?? ''}`.trim()}>
      <span
        className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/90 bg-gradient-to-br from-white/95 via-sky-50/85 to-purple-100/75 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.96),inset_0_-1px_0_rgba(192,132,252,0.22),0_4px_14px_-4px_rgba(59,109,246,0.22)] dark:border-indigo-300/20 dark:from-[#16213e]/95 dark:via-[#1b1f44]/90 dark:to-[#271942]/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),inset_0_-1px_0_rgba(167,139,250,0.18),0_6px_18px_-4px_rgba(2,6,23,0.65)] ${cfg.box}`}
      >
        {/* Subtle refractive specular highlight */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-1 top-0.5 h-1/3 rounded-full bg-gradient-to-b from-white/80 to-transparent dark:from-white/15"
        />

        <svg
          viewBox="0 0 64 64"
          aria-hidden="true"
          className={`relative z-10 ${cfg.svg}`}
          fill="none"
        >
          <defs>
            <radialGradient id={haloGradId} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#818cf8" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={ribbon1GradId} x1="8" y1="16" x2="56" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="52%" stopColor="#3b6df6" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>

            <linearGradient id={ribbon2GradId} x1="8" y1="46" x2="56" y2="18" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="52%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>

            <linearGradient id={ribbon3GradId} x1="12" y1="32" x2="52" y2="32" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7dd3fc" />
              <stop offset="50%" stopColor="#c084fc" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>

          {/* Soft diaphanous inner aura */}
          <circle cx="32" cy="32" r="24" fill={`url(#${haloGradId})`} />

          {/* Ribbon 1 — Sky to Sapphire/Iris */}
          <path
            d="M 10 34 C 18 15, 26 15, 32 32 C 38 49, 46 49, 54 30"
            stroke={`url(#${ribbon1GradId})`}
            strokeWidth="7.5"
            strokeOpacity="0.24"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 10 34 C 18 15, 26 15, 32 32 C 38 49, 46 49, 54 30"
            stroke={`url(#${ribbon1GradId})`}
            strokeWidth="4.2"
            strokeOpacity="0.94"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ribbon 2 — Iris to Orchid/Rose */}
          <path
            d="M 10 30 C 18 47, 26 47, 32 32 C 38 17, 46 17, 54 34"
            stroke={`url(#${ribbon2GradId})`}
            strokeWidth="7"
            strokeOpacity="0.22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 10 30 C 18 47, 26 47, 32 32 C 38 17, 46 17, 54 34"
            stroke={`url(#${ribbon2GradId})`}
            strokeWidth="4"
            strokeOpacity="0.9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Ribbon 3 — Harmonic counter-weave */}
          <path
            d="M 12 32 C 20 21, 26 43, 32 32 C 38 21, 44 43, 52 32"
            stroke={`url(#${ribbon3GradId})`}
            strokeWidth="3.2"
            strokeOpacity="0.88"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Specular core highlight */}
          <path
            d="M 14 28 C 20 19, 26 20, 32 32"
            stroke="#ffffff"
            strokeWidth="1.2"
            strokeOpacity="0.55"
            strokeLinecap="round"
          />
        </svg>
      </span>

      {showWordmark ? (
        <span className={wordmarkClassName ?? cfg.wordmark}>
          EZ<span className="ez-brand-text-gradient">2</span>Listen
        </span>
      ) : null}
    </span>
  );
}
