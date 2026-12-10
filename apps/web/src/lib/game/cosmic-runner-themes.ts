import type { VisualizerPalette } from '@ez2listen/core';

export type CosmicThemeId = 'synthwave' | 'lofi' | 'techno' | 'ambient';

export type CosmicGridStyle = 'horizon' | 'soft' | 'pulse' | 'aurora';
export type CosmicPlanetStyle = 'sunset_ringed' | 'lofi_moon' | 'cyber_wireframe' | 'aurora_orb';
export type CosmicParticleStyle = 'spark' | 'bokeh' | 'pixel' | 'mote';

export interface CosmicThemeConfig {
  id: CosmicThemeId;
  label: string;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  horizonGlow: string;
  ceilingLine: string;
  floorLine: string;
  nebulaTintA: string;
  nebulaTintB: string;
  gridColor: string;
  gridAxisColor: string;
  gridStyle: CosmicGridStyle;
  planetStyle: CosmicPlanetStyle;
  planetPrimary: string;
  planetSecondary: string;
  particleStyle: CosmicParticleStyle;
  starTwinkleScale: number;
  starTints: readonly [string, string, string, string];
  hasGrain: boolean;
  hasAurora: boolean;
  paletteBlendWeight: number;
}

export const COSMIC_THEME_IDS: readonly CosmicThemeId[] = [
  'synthwave',
  'lofi',
  'techno',
  'ambient',
] as const;

export const COSMIC_THEMES: Record<CosmicThemeId, CosmicThemeConfig> = {
  synthwave: {
    id: 'synthwave',
    label: 'Synthwave',
    skyTop: '#040314',
    skyMid: '#150934',
    skyBottom: '#260c3a',
    horizonGlow: '#F472B6',
    ceilingLine: '#F472B6',
    floorLine: '#22D3EE',
    nebulaTintA: '#8B5CF6',
    nebulaTintB: '#F472B6',
    gridColor: 'rgba(232, 121, 249, 0.16)',
    gridAxisColor: 'rgba(34, 211, 238, 0.42)',
    gridStyle: 'horizon',
    planetStyle: 'sunset_ringed',
    planetPrimary: '#F472B6',
    planetSecondary: '#22D3EE',
    particleStyle: 'spark',
    starTwinkleScale: 1.0,
    starTints: ['#E2E8F0', '#FBCFE8', '#A5F3FC', '#DDD6FE'],
    hasGrain: false,
    hasAurora: false,
    paletteBlendWeight: 0.4,
  },
  lofi: {
    id: 'lofi',
    label: 'Lo-Fi Dusk',
    skyTop: '#120b21',
    skyMid: '#261436',
    skyBottom: '#3a1c2d',
    horizonGlow: '#FB923C',
    ceilingLine: '#FDBA74',
    floorLine: '#C084FC',
    nebulaTintA: '#FB923C',
    nebulaTintB: '#A78BFA',
    gridColor: 'rgba(253, 186, 116, 0.11)',
    gridAxisColor: 'rgba(251, 146, 60, 0.34)',
    gridStyle: 'soft',
    planetStyle: 'lofi_moon',
    planetPrimary: '#FDE68A',
    planetSecondary: '#FB923C',
    particleStyle: 'bokeh',
    starTwinkleScale: 0.48,
    starTints: ['#FEF3C7', '#FDE68A', '#E9D5FF', '#FED7AA'],
    hasGrain: true,
    hasAurora: false,
    paletteBlendWeight: 0.32,
  },
  techno: {
    id: 'techno',
    label: 'Techno Acid',
    skyTop: '#020504',
    skyMid: '#04120c',
    skyBottom: '#020907',
    horizonGlow: '#4ADE80',
    ceilingLine: '#A3E635',
    floorLine: '#22D3EE',
    nebulaTintA: '#22C55E',
    nebulaTintB: '#06B6D4',
    gridColor: 'rgba(74, 222, 128, 0.14)',
    gridAxisColor: 'rgba(163, 230, 53, 0.45)',
    gridStyle: 'pulse',
    planetStyle: 'cyber_wireframe',
    planetPrimary: '#4ADE80',
    planetSecondary: '#22D3EE',
    particleStyle: 'pixel',
    starTwinkleScale: 1.35,
    starTints: ['#DCFCE7', '#86EFAC', '#A5F3FC', '#ECFCCB'],
    hasGrain: false,
    hasAurora: false,
    paletteBlendWeight: 0.3,
  },
  ambient: {
    id: 'ambient',
    label: 'Ambient Aurora',
    skyTop: '#020a10',
    skyMid: '#05202b',
    skyBottom: '#03121d',
    horizonGlow: '#2DD4BF',
    ceilingLine: '#2DD4BF',
    floorLine: '#38BDF8',
    nebulaTintA: '#14B8A6',
    nebulaTintB: '#38BDF8',
    gridColor: 'rgba(45, 212, 191, 0.1)',
    gridAxisColor: 'rgba(56, 189, 248, 0.3)',
    gridStyle: 'aurora',
    planetStyle: 'aurora_orb',
    planetPrimary: '#5EEAD4',
    planetSecondary: '#38BDF8',
    particleStyle: 'mote',
    starTwinkleScale: 0.65,
    starTints: ['#CCFBF1', '#E0F2FE', '#A5F3FC', '#99F6E4'],
    hasGrain: false,
    hasAurora: true,
    paletteBlendWeight: 0.34,
  },
};

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

export function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace('#', '');
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      Number.parseInt(clean.slice(0, 2), 16),
      Number.parseInt(clean.slice(2, 4), 16),
      Number.parseInt(clean.slice(4, 6), 16),
    ];
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      Number.parseInt(clean[0]! + clean[0]!, 16),
      Number.parseInt(clean[1]! + clean[1]!, 16),
      Number.parseInt(clean[2]! + clean[2]!, 16),
    ];
  }
  return null;
}

export function hexToRgba(hex: string, alpha: number): string {
  const rgb = parseHexRgb(hex);
  const a = clamp01(alpha);
  if (!rgb) {
    return `rgba(139, 92, 246, ${a})`;
  }
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

export function blendHex(baseHex: string, tintHex: string, weight: number): string {
  const a = parseHexRgb(baseHex);
  const b = parseHexRgb(tintHex);
  if (!a || !b) return baseHex;
  const t = clamp01(weight);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  const toHex = (n: number): string => Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

export function resolveThemeColors(
  themeId: CosmicThemeId,
  palette: Required<VisualizerPalette>,
): {
  theme: CosmicThemeConfig;
  ceilingLine: string;
  floorLine: string;
  nebulaA: string;
  nebulaB: string;
  planetPrimary: string;
  planetSecondary: string;
} {
  const theme = COSMIC_THEMES[themeId] ?? COSMIC_THEMES.synthwave;
  const w = theme.paletteBlendWeight;
  return {
    theme,
    ceilingLine: blendHex(theme.ceilingLine, palette.tertiary, w),
    floorLine: blendHex(theme.floorLine, palette.secondary, w),
    nebulaA: blendHex(theme.nebulaTintA, palette.primary, w),
    nebulaB: blendHex(theme.nebulaTintB, palette.secondary, w),
    planetPrimary: blendHex(theme.planetPrimary, palette.tertiary, w * 0.7),
    planetSecondary: blendHex(theme.planetSecondary, palette.secondary, w * 0.7),
  };
}

const LOFI_RE = /(lofi|lo-fi|chill|jazz|hip[\s-]?hop|study)/;
const TECHNO_RE = /(techno|house|edm|dance|trance|drum)/;
const AMBIENT_RE = /(ambient|sleep|nature|classical|meditation)/;
const SYNTH_RE = /(synth|retro|80s|darksynth|outrun|vapor)/;

/**
 * Maps a station genre, category, or mood string to a CosmicThemeId.
 */
export function themeForGenre(genreOrCategory: string | null | undefined): CosmicThemeId {
  if (!genreOrCategory) return 'synthwave';
  const normalized = genreOrCategory.toLowerCase().trim();
  if (!normalized) return 'synthwave';

  if (SYNTH_RE.test(normalized)) return 'synthwave';
  if (LOFI_RE.test(normalized) || normalized.includes('hip hop') || normalized.includes('lofi')) {
    return 'lofi';
  }
  if (TECHNO_RE.test(normalized)) return 'techno';
  if (AMBIENT_RE.test(normalized)) return 'ambient';
  return 'synthwave';
}
