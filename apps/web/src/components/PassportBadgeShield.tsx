'use client';

import React, { useId } from 'react';
import type { PassportShowcaseBadgeId } from '@ez2listen/core';

export interface PassportBadgeShieldProps {
  badgeId: PassportShowcaseBadgeId;
  size?: 'sm' | 'md' | 'lg';
  locked?: boolean;
  className?: string;
}

interface ShieldTheme {
  topColor: string;
  midColor: string;
  bottomColor: string;
  rimOuter: string;
  rimInner: string;
  accentColor: string;
}

const SHIELD_THEMES: Record<PassportShowcaseBadgeId, ShieldTheme> = {
  newcomer: {
    topColor: '#34d399',
    midColor: '#10b981',
    bottomColor: '#047857',
    rimOuter: '#e2e8f0',
    rimInner: '#a7f3d0',
    accentColor: '#ecfdf5',
  },
  first_hour: {
    topColor: '#fbbf24',
    midColor: '#d97706',
    bottomColor: '#92400e',
    rimOuter: '#fef3c7',
    rimInner: '#f59e0b',
    accentColor: '#fffbeb',
  },
  marathon_10h: {
    topColor: '#f43f5e',
    midColor: '#be123c',
    bottomColor: '#881337',
    rimOuter: '#fde68a',
    rimInner: '#fbbf24',
    accentColor: '#fef9c3',
  },
  country_hopper_3: {
    topColor: '#38bdf8',
    midColor: '#2563eb',
    bottomColor: '#1e3a8a',
    rimOuter: '#e0f2fe',
    rimInner: '#7dd3fc',
    accentColor: '#f0f9ff',
  },
  euro_tour_10: {
    topColor: '#818cf8',
    midColor: '#4f46e5',
    bottomColor: '#312e81',
    rimOuter: '#fde68a',
    rimInner: '#c7d2fe',
    accentColor: '#fef08a',
  },
  global_nomad_25: {
    topColor: '#e879f9',
    midColor: '#9333ea',
    bottomColor: '#4c1d95',
    rimOuter: '#fef08a',
    rimInner: '#f0abfc',
    accentColor: '#ffffff',
  },
  streak_3: {
    topColor: '#fb923c',
    midColor: '#ea580c',
    bottomColor: '#9a3412',
    rimOuter: '#ffedd5',
    rimInner: '#fdba74',
    accentColor: '#fff7ed',
  },
  streak_7: {
    topColor: '#f87171',
    midColor: '#dc2626',
    bottomColor: '#7f1d1d',
    rimOuter: '#fde68a',
    rimInner: '#fca5a5',
    accentColor: '#fef2f2',
  },
  zero_mb_hero: {
    topColor: '#2dd4bf',
    midColor: '#0d9488',
    bottomColor: '#115e59',
    rimOuter: '#ccfbf1',
    rimInner: '#5eead4',
    accentColor: '#f0fdfa',
  },
};

const LOCKED_THEME: ShieldTheme = {
  topColor: '#64748b',
  midColor: '#475569',
  bottomColor: '#334155',
  rimOuter: '#cbd5e1',
  rimInner: '#94a3b8',
  accentColor: '#e2e8f0',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'h-6 w-5',
  md: 'h-11 w-10',
  lg: 'h-14 w-12',
};

function renderShieldEmblem(badgeId: PassportShowcaseBadgeId, accent: string): React.ReactNode {
  switch (badgeId) {
    case 'newcomer':
      // Sprout + musical eighth note (friendly rookie crest)
      return (
        <g fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M26 44V26c0-5 4-9 9-9" />
          <path d="M26 30c-5 0-8-3-8-7 4 0 8 2 8 7Z" fill={accent} fillOpacity="0.28" />
          <circle cx="38" cy="40" r="4" fill={accent} />
          <path d="M42 40V23l6 2" />
        </g>
      );
    case 'first_hour':
      // Hourglass / soundwave pulse
      return (
        <g fill="none" stroke={accent} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 21h18M23 47h18" />
          <path d="M25 21c0 7 7 9 7 13s-7 6-7 13M39 21c0 7-7 9-7 13s7 6 7 13" />
          <circle cx="32" cy="34" r="2.2" fill={accent} />
        </g>
      );
    case 'marathon_10h':
      // Royal Crown + Headphones arc
      return (
        <g fill="none" stroke={accent} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 35l4-10 8 6 8-6 4 10Z" fill={accent} fillOpacity="0.25" />
          <path d="M21 41a11 11 0 0 1 22 0" />
          <rect x="19" y="40" width="5" height="7" rx="2" fill={accent} />
          <rect x="40" y="40" width="5" height="7" rx="2" fill={accent} />
        </g>
      );
    case 'country_hopper_3':
      // 4-point Compass Star
      return (
        <g fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="34" r="12" strokeOpacity="0.65" />
          <path d="M32 19l3.5 11.5L47 34l-11.5 3.5L32 49l-3.5-11.5L17 34l11.5-3.5Z" fill={accent} fillOpacity="0.3" />
          <circle cx="32" cy="34" r="2" fill={accent} />
        </g>
      );
    case 'euro_tour_10':
      // Globe with orbiting stars
      return (
        <g fill="none" stroke={accent} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="32" cy="35" r="11" />
          <ellipse cx="32" cy="35" rx="5" ry="11" />
          <path d="M21 35h22" />
          <path d="M32 18l1.2 2.5 2.8.4-2 1.9.5 2.7-2.5-1.3-2.5 1.3.5-2.7-2-1.9 2.8-.4Z" fill={accent} />
        </g>
      );
    case 'global_nomad_25':
      // Radiant Diamond / Crowned Globe
      return (
        <g fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M32 18l12 12-12 18-12-18Z" fill={accent} fillOpacity="0.28" />
          <path d="M20 30h24M26 24l6 24 6-24" strokeOpacity="0.8" />
          <circle cx="32" cy="30" r="2.2" fill={accent} />
        </g>
      );
    case 'streak_3':
      // Single Flame
      return (
        <path
          d="M33 19c2 6 9 9 9 17a10 10 0 1 1-20 0c0-4 2-8 5-11 0 3 2 5 4 5 0-4 1-8 2-11Z"
          fill={accent}
          fillOpacity="0.32"
          stroke={accent}
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
      );
    case 'streak_7':
      // Double Flame + Star core
      return (
        <g fill="none" stroke={accent} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M32 18c3 6 11 9 11 18a11 11 0 1 1-22 0c0-5 3-9 6-12 0 3 2 5 4 5 0-4 0-8 1-11Z"
            fill={accent}
            fillOpacity="0.3"
          />
          <path d="M32 32l1.5 3 3.2.5-2.3 2.2.5 3.3-2.9-1.6-2.9 1.6.5-3.3-2.3-2.2 3.2-.5Z" fill={accent} />
        </g>
      );
    case 'zero_mb_hero':
      // Eco Leaf + Zero-MB Signal Arcs
      return (
        <g fill="none" stroke={accent} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path
            d="M42 22c-10 0-18 6-18 16 0 3 1 5 3 7 10 0 17-7 17-18 0-2-.5-4-2-5Z"
            fill={accent}
            fillOpacity="0.28"
          />
          <path d="M24 46c3-6 8-11 14-15" />
        </g>
      );
  }
}

export function PassportBadgeShield({
  badgeId,
  size = 'md',
  locked = false,
  className = '',
}: PassportBadgeShieldProps): React.ReactElement {
  const uid = useId().replace(/:/g, '');
  const theme = locked ? LOCKED_THEME : SHIELD_THEMES[badgeId];
  const bodyGradId = `shield-body-${badgeId}-${uid}`;
  const rimGradId = `shield-rim-${badgeId}-${uid}`;
  const glossGradId = `shield-gloss-${badgeId}-${uid}`;

  return (
    <svg
      viewBox="0 0 64 72"
      aria-hidden="true"
      data-testid={`passport-shield-${badgeId}`}
      className={`${SIZE_CLASSES[size]} shrink-0 drop-shadow-sm ${
        locked ? 'opacity-65 grayscale-[60%]' : ''
      } ${className}`.trim()}
    >
      <defs>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={theme.topColor} />
          <stop offset="55%" stopColor={theme.midColor} />
          <stop offset="100%" stopColor={theme.bottomColor} />
        </linearGradient>
        <linearGradient id={rimGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={theme.rimOuter} />
          <stop offset="100%" stopColor={theme.rimInner} />
        </linearGradient>
        <linearGradient id={glossGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Outer heraldic shield silhouette */}
      <path
        d="M32 3 L57 12 V33 C57 49 46 61 32 69 C18 61 7 49 7 33 V12 Z"
        fill={`url(#${rimGradId})`}
      />

      {/* Inner beveled crest body */}
      <path
        d="M32 6.5 L53.5 14.3 V33 C53.5 47.2 43.8 58 32 65.2 C20.2 58 10.5 47.2 10.5 33 V14.3 Z"
        fill={`url(#${bodyGradId})`}
      />

      {/* Top-left heraldic gloss */}
      <path
        d="M32 6.5 L53.5 14.3 V24 C42 26 25 32 10.5 40 V14.3 Z"
        fill={`url(#${glossGradId})`}
      />

      {/* Subtle inner border trim */}
      <path
        d="M32 10 L50 16.5 V33 C50 45 41.8 54.5 32 61 C22.2 54.5 14 45 14 33 V16.5 Z"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />

      {/* Central emblem */}
      {renderShieldEmblem(badgeId, theme.accentColor)}

      {/* Subtle lock indicator at bottom tip when locked */}
      {locked && (
        <g transform="translate(26, 51)">
          <rect x="2" y="5" width="8" height="6" rx="1.5" fill="#0f172a" fillOpacity="0.85" />
          <path
            d="M4 5V3.5a2 2 0 0 1 4 0V5"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  );
}
