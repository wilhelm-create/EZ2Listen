export type VisualizerModeId =
  | 'mix'
  | 'kaleidoscope'
  | 'aurora'
  | 'prism'
  | 'nebula'
  | 'synthwave'
  | 'fluid'
  | 'wave'
  | 'vortex'
  | 'fireflies'
  | 'cyberpulse'
  | 'lightning'
  | 'hypercube'
  | 'supernova';

export type VisualizerSceneId = Exclude<VisualizerModeId, 'mix'>;

export interface VisualizerModeMeta {
  id: VisualizerModeId;
  name: string;
  shortLabel: string;
  description: string;
}

export const VISUALIZER_MODES: readonly VisualizerModeMeta[] = [
  {
    id: 'mix',
    name: 'Auto Mix',
    shortLabel: 'Mix',
    description: 'Smoothly blends and morphs across all visual scenes in sync with the music.',
  },
  {
    id: 'kaleidoscope',
    name: 'Kaleidoscope',
    shortLabel: 'Mandala',
    description: 'Mirror-wedge stained-glass mandala with counter-rotating petals and luminous prisms.',
  },
  {
    id: 'aurora',
    name: 'Aurora Silk',
    shortLabel: 'Aurora',
    description: 'Flowing liquid-silk aurora curtains, breathing bokeh orbs, and translucent glass halos.',
  },
  {
    id: 'prism',
    name: 'Prism Tunnel',
    shortLabel: 'Prism',
    description: 'Infinite concentric sacred-geometry tunnel with beat shockwaves and radial rays.',
  },
  {
    id: 'nebula',
    name: 'Harmonic Nebula',
    shortLabel: 'Nebula',
    description: 'Orbiting luminous particles and energy filaments pulsing around a harmonic core.',
  },
  {
    id: 'synthwave',
    name: 'Synthwave Horizon',
    shortLabel: 'Synthwave',
    description: 'Sliced retro sunset over FFT-reactive neon mountains and an infinite laser grid.',
  },
  {
    id: 'fluid',
    name: 'Liquid Plasma',
    shortLabel: 'Plasma',
    description: 'Iridescent lava-lamp metaballs, organic silk contours, and glossy chromatic sheen.',
  },
  {
    id: 'wave',
    name: 'Harmonic Waves',
    shortLabel: 'Waves',
    description: 'Layered 3D silk waveforms driven by spectral bands with a mirrored water reflection.',
  },
  {
    id: 'vortex',
    name: 'Hyperspace Vortex',
    shortLabel: 'Vortex',
    description: 'Twisted logarithmic spiral wormhole with warp-speed star streaks and beat rings.',
  },
  {
    id: 'fireflies',
    name: 'Bioluminescent Fireflies',
    shortLabel: 'Fireflies',
    description: 'Nocturnal fireflies drifting through a breathing lotus halo with treble ripple rings.',
  },
  {
    id: 'cyberpulse',
    name: 'Cyber Equalizer',
    shortLabel: 'Cyber EQ',
    description: 'Radial 48-band neon equalizer with gravity peak caps, pulsing sub-bass core, and HUD arcs.',
  },
  {
    id: 'lightning',
    name: 'Electric Storm',
    shortLabel: 'Storm',
    description: 'High-voltage fractal plasma arcs and Tesla poles crackling and forking on every drum hit.',
  },
  {
    id: 'hypercube',
    name: 'Hypercube 3D',
    shortLabel: 'Hypercube',
    description: 'Real-time 4D-to-2D projected tesseract and nested wireframe crystal tumbling to the beat.',
  },
  {
    id: 'supernova',
    name: 'Supernova',
    shortLabel: 'Supernova',
    description: 'Beat-synced cosmic firework bursts, pulsar lighthouse beams, and gravity-curved comet trails.',
  },
] as const;

export interface VisualizerPalette {
  primary: string;
  secondary: string;
  tertiary?: string;
}

export interface AudioReactiveMetrics {
  bass: number;      // 0..1 smoothed sub-bass + bass
  mid: number;       // 0..1 smoothed mids
  treble: number;    // 0..1 smoothed highs
  energy: number;    // 0..1 overall energy
  beat: number;      // 0..1 transient beat impulse with smooth decay
  peakFlux: number;  // 0..1 spectral flux
  isLiveFft: boolean;
}

export interface VisualizerFrameInput {
  bins: ArrayLike<number> | null;
  isPlaying: boolean;
  dtSec: number;
  mode: VisualizerModeId;
  palette?: VisualizerPalette;
  intensity?: number; // 0.4..1.6, default 1.0
  reducedMotion?: boolean;
}

interface HslColor {
  h: number; // 0..360
  s: number; // 0..100
  l: number; // 0..100
}

interface ResolvedPalette {
  primary: HslColor;
  secondary: HslColor;
  tertiary: HslColor;
}

interface NebulaParticle {
  angle: number;
  baseRadius: number;
  orbitRatio: number;
  angularSpeed: number;
  size: number;
  bandIndex: number;
  hueSlot: 0 | 1 | 2;
  phase: number;
  zDepth: number;
  x: number;
  y: number;
}

interface BokehOrb {
  baseX: number;
  baseY: number;
  radiusScale: number;
  driftSpeedX: number;
  driftSpeedY: number;
  phase: number;
  hueSlot: 0 | 1 | 2;
}

interface ShockwaveRing {
  active: boolean;
  age: number;
  duration: number;
  strength: number;
  hueSlot: 0 | 1 | 2;
}

interface SynthStar {
  x: number;
  y: number;
  size: number;
  twinkleSpeed: number;
  phase: number;
  hueSlot: 0 | 1 | 2;
}

interface FluidBlob {
  baseX: number;
  baseY: number;
  orbitRx: number;
  orbitRy: number;
  freqX: number;
  freqY: number;
  radiusScale: number;
  phase: number;
  wobblePhase: number;
  hueSlot: 0 | 1 | 2;
  bandIndex: number;
}

interface VortexStar {
  angle: number;
  z: number;
  speed: number;
  lengthScale: number;
  hueSlot: 0 | 1 | 2;
  bandIndex: number;
}

interface FireflyEntity {
  x: number;
  y: number;
  trailX: Float32Array;
  trailY: Float32Array;
  phase: number;
  speed: number;
  size: number;
  hueSlot: 0 | 1 | 2;
  warmTint: boolean;
  bandIndex: number;
  glowFreq: number;
}

interface FireflyRipple {
  active: boolean;
  x: number;
  y: number;
  age: number;
  duration: number;
  maxRadius: number;
  strength: number;
  hueSlot: 0 | 1 | 2;
}

interface LightningSpark {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  hueSlot: 0 | 1 | 2;
}

interface SupernovaParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  trailX: Float32Array;
  trailY: Float32Array;
  age: number;
  life: number;
  size: number;
  hueSlot: 0 | 1 | 2;
}

interface SceneRenderContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cx: number;
  cy: number;
  minDim: number;
  maxDim: number;
  metrics: AudioReactiveMetrics;
  effectiveBeat: number;
  effectiveFlux: number;
  kickPulse: number;
  snarePulse: number;
  beatCounter: number;
  intensity: number;
  reducedMotion: boolean;
  palette: ResolvedPalette;
  hueDrift: number;
  timeSec: number;
  phaseSec: number;
  effectiveDt: number;
  alpha: number;
}

const DEFAULT_PRIMARY_HEX = '#6366F1';
const DEFAULT_SECONDARY_HEX = '#06B6D4';
const DEFAULT_TERTIARY_HEX = '#F472B6';
const OBSIDIAN_BG_RGB = '5, 8, 20';
const OBSIDIAN_BG_HEX = '#050814';

const SPECTRUM_BANDS = 48;
const NEBULA_PARTICLE_COUNT = 88;
const BOKEH_ORB_COUNT = 18;
const SHOCKWAVE_POOL_SIZE = 8;
const SYNTH_STAR_COUNT = 56;
const FLUID_BLOB_COUNT = 12;
const VORTEX_STAR_COUNT = 90;
const FIREFLY_COUNT = 75;
const FIREFLY_TRAIL_LENGTH = 5;
const FIREFLY_RIPPLE_POOL_SIZE = 14;
const LIGHTNING_SPARK_POOL_SIZE = 48;
const SUPERNOVA_PARTICLE_COUNT = 140;
const SUPERNOVA_TRAIL_LENGTH = 5;
const LIVE_FFT_SIGNAL_THRESHOLD = 3;

const HYPERCUBE_VERTICES: ReadonlyArray<readonly [number, number, number, number]> = Array.from(
  { length: 16 },
  (_, i) => [
    i & 1 ? 1 : -1,
    i & 2 ? 1 : -1,
    i & 4 ? 1 : -1,
    i & 8 ? 1 : -1,
  ],
);

const HYPERCUBE_EDGES: ReadonlyArray<readonly [number, number]> = (() => {
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < 16; i += 1) {
    for (let bit = 0; bit < 4; bit += 1) {
      const j = i ^ (1 << bit);
      if (i < j) edges.push([i, j]);
    }
  }
  return edges;
})();

const HYPERCUBE_INNER_FACES: ReadonlyArray<readonly [number, number, number, number]> = [
  [0, 1, 3, 2],
  [4, 5, 7, 6],
  [0, 1, 5, 4],
  [2, 3, 7, 6],
  [0, 2, 6, 4],
  [1, 3, 7, 5],
];

const OCTAHEDRON_VERTICES: ReadonlyArray<readonly [number, number, number]> = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];

const OCTAHEDRON_EDGES: ReadonlyArray<readonly [number, number]> = [
  [0, 2], [0, 3], [0, 4], [0, 5],
  [1, 2], [1, 3], [1, 4], [1, 5],
  [2, 4], [4, 3], [3, 5], [5, 2],
];

export const MIX_SCENE_ORDER: readonly VisualizerSceneId[] = [
  'kaleidoscope',
  'aurora',
  'prism',
  'nebula',
  'synthwave',
  'fluid',
  'wave',
  'vortex',
  'fireflies',
  'cyberpulse',
  'lightning',
  'hypercube',
  'supernova',
] as const;
const MIX_SCENE_DURATION_SEC = 18;
const MIX_CROSSFADE_DURATION_SEC = 3.5;

const TAU = Math.PI * 2;

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function sanitizeDt(dtSec?: number): number {
  if (typeof dtSec !== 'number' || !Number.isFinite(dtSec) || dtSec <= 0) {
    return 1 / 60;
  }
  return clamp(dtSec, 0.001, 0.1);
}

function wrapHue(h: number): number {
  const mod = h % 360;
  return mod < 0 ? mod + 360 : mod;
}

function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = clamp(r, 0, 255) / 255;
  const gn = clamp(g, 0, 255) / 255;
  const bn = clamp(b, 0, 255) / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  const d = max - min;

  if (d === 0) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  } else if (max === gn) {
    h = ((bn - rn) / d + 2) * 60;
  } else {
    h = ((rn - gn) / d + 4) * 60;
  }

  return { h: wrapHue(h), s: s * 100, l: l * 100 };
}

function parseColorToHsl(color: string | undefined, fallback: HslColor): HslColor {
  if (!color || typeof color !== 'string') {
    return { ...fallback };
  }
  const trimmed = color.trim();
  if (!trimmed) {
    return { ...fallback };
  }

  if (trimmed.startsWith('#')) {
    const hex = trimmed.slice(1);
    if (hex.length === 3 && /^[0-9a-fA-F]{3}$/.test(hex)) {
      const r = parseInt(hex[0] + hex[0], 16);
      const g = parseInt(hex[1] + hex[1], 16);
      const b = parseInt(hex[2] + hex[2], 16);
      return rgbToHsl(r, g, b);
    }
    if ((hex.length === 6 || hex.length === 8) && /^[0-9a-fA-F]{6,8}$/.test(hex)) {
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      return rgbToHsl(r, g, b);
    }
    return { ...fallback };
  }

  const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/i.exec(trimmed);
  if (rgbMatch) {
    return rgbToHsl(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
  }

  const hslMatch = /^hsla?\(\s*([-\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%/i.exec(trimmed);
  if (hslMatch) {
    return {
      h: wrapHue(Number(hslMatch[1])),
      s: clamp(Number(hslMatch[2]), 0, 100),
      l: clamp(Number(hslMatch[3]), 0, 100),
    };
  }

  return { ...fallback };
}

const DEFAULT_PRIMARY_HSL = parseColorToHsl(DEFAULT_PRIMARY_HEX, { h: 239, s: 84, l: 67 });
const DEFAULT_SECONDARY_HSL = parseColorToHsl(DEFAULT_SECONDARY_HEX, { h: 189, s: 94, l: 43 });
const DEFAULT_TERTIARY_HSL = parseColorToHsl(DEFAULT_TERTIARY_HEX, { h: 330, s: 86, l: 70 });

function resolvePalette(palette?: VisualizerPalette): ResolvedPalette {
  const primary = parseColorToHsl(palette?.primary, DEFAULT_PRIMARY_HSL);
  const secondary = parseColorToHsl(palette?.secondary, DEFAULT_SECONDARY_HSL);

  let tertiary: HslColor;
  if (palette?.tertiary) {
    tertiary = parseColorToHsl(palette.tertiary, DEFAULT_TERTIARY_HSL);
  } else if (!palette?.primary && !palette?.secondary) {
    tertiary = { ...DEFAULT_TERTIARY_HSL };
  } else {
    // Derive a luminous harmonic accent complementing primary & secondary
    const midHue = wrapHue((primary.h + secondary.h) * 0.5 + 150);
    tertiary = {
      h: midHue,
      s: clamp(Math.max(primary.s, secondary.s, 72), 68, 94),
      l: clamp((primary.l + secondary.l) * 0.5 + 8, 56, 76),
    };
  }

  return { primary, secondary, tertiary };
}

function hsla(
  color: HslColor,
  alpha: number,
  hueShift = 0,
  lightnessShift = 0,
  satShift = 0,
): string {
  const h = Math.round(wrapHue(color.h + hueShift));
  const s = Math.round(clamp(color.s + satShift, 15, 100));
  const l = Math.round(clamp(color.l + lightnessShift, 8, 96));
  const a = clamp01(alpha);
  return `hsla(${h}, ${s}%, ${l}%, ${a.toFixed(3)})`;
}

function pickPaletteSlot(palette: ResolvedPalette, slot: 0 | 1 | 2): HslColor {
  if (slot === 0) return palette.primary;
  if (slot === 1) return palette.secondary;
  return palette.tertiary;
}

function createSafeRadialGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: ReadonlyArray<readonly [number, string]>,
  fallbackColor: string,
): CanvasGradient | string {
  if (typeof ctx.createRadialGradient !== 'function') {
    return fallbackColor;
  }
  const safeR0 = Math.max(0, r0);
  const safeR1 = Math.max(safeR0 + 0.001, r1);
  try {
    const grad = ctx.createRadialGradient(x0, y0, safeR0, x1, y1, safeR1);
    if (!grad || typeof grad.addColorStop !== 'function') {
      return fallbackColor;
    }
    for (let i = 0; i < stops.length; i += 1) {
      grad.addColorStop(clamp01(stops[i][0]), stops[i][1]);
    }
    return grad;
  } catch {
    return fallbackColor;
  }
}

function createSafeLinearGradient(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<readonly [number, string]>,
  fallbackColor: string,
): CanvasGradient | string {
  if (typeof ctx.createLinearGradient !== 'function') {
    return fallbackColor;
  }
  try {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    if (!grad || typeof grad.addColorStop !== 'function') {
      return fallbackColor;
    }
    for (let i = 0; i < stops.length; i += 1) {
      grad.addColorStop(clamp01(stops[i][0]), stops[i][1]);
    }
    return grad;
  } catch {
    return fallbackColor;
  }
}

function smoothAsymmetric(prev: number, target: number, dtSec: number, attackRate: number, releaseRate: number): number {
  const rate = target >= prev ? attackRate : releaseRate;
  const factor = 1 - Math.exp(-dtSec * rate);
  return prev + (target - prev) * factor;
}

function createZeroMetrics(): AudioReactiveMetrics {
  return {
    bass: 0.08,
    mid: 0.09,
    treble: 0.06,
    energy: 0.08,
    beat: 0,
    peakFlux: 0.03,
    isLiveFft: false,
  };
}

/**
 * Extracts normalized, smoothed audio-reactive metrics from Web Audio FFT bins.
 * Falls back gracefully to an expressive multi-harmonic groove envelope when
 * playback is active but FFT data is unavailable or zeroed (e.g. CORS-blocked streams),
 * and drifts calmly when paused.
 */
export function extractAudioMetrics(
  bins: ArrayLike<number> | null,
  isPlaying: boolean,
  timeSec: number,
  prev?: AudioReactiveMetrics,
  dtSec?: number,
): AudioReactiveMetrics {
  const dt = sanitizeDt(dtSec);
  const t = Number.isFinite(timeSec) ? timeSec : 0;

  let maxBin = 0;
  const binCount = bins ? bins.length : 0;
  if (bins && binCount > 0) {
    for (let i = 0; i < binCount; i += 1) {
      const value = bins[i];
      if (Number.isFinite(value) && value > maxBin) {
        maxBin = value;
      }
    }
  }

  const hasLiveFft = isPlaying && binCount > 0 && maxBin > LIVE_FFT_SIGNAL_THRESHOLD;

  if (hasLiveFft && bins) {
    let rawBass = 0;
    let rawMid = 0;
    let rawTreble = 0;

    if (binCount >= 256) {
      // High-resolution FFT (e.g. 512 bins from fftSize=1024, ~46.8 Hz/bin at 48 kHz)
      // Musical boundaries: Bass ~45-280 Hz, Mid ~280-2600 Hz, Treble ~2600-12600 Hz
      const bassStart = 1;
      const bassEnd = Math.max(bassStart + 4, Math.min(binCount, Math.round(binCount * 0.012)));
      const midEnd = Math.max(bassEnd + 4, Math.min(binCount, Math.round(binCount * 0.11)));
      const trebleEnd = Math.max(midEnd + 8, Math.min(binCount, Math.round(binCount * 0.54)));

      let bassSum = clamp(bins[0], 0, 255) * 0.45;
      let bassWeight = 0.45;
      let bassPeak = clamp(bins[0], 0, 255) * 0.45;
      for (let i = bassStart; i < bassEnd; i += 1) {
        const val = clamp(bins[i], 0, 255);
        const w = 1.3 - ((i - bassStart) / Math.max(1, bassEnd - bassStart)) * 0.3;
        bassSum += val * w;
        bassWeight += w;
        if (val > bassPeak) bassPeak = val;
      }

      let midSum = 0;
      let midCount = 0;
      let midPeak = 0;
      for (let i = bassEnd; i < midEnd; i += 1) {
        const val = clamp(bins[i], 0, 255);
        midSum += val;
        midCount += 1;
        if (val > midPeak) midPeak = val;
      }

      let trebleSum = 0;
      let trebleCount = 0;
      let treblePeak = 0;
      for (let i = midEnd; i < trebleEnd; i += 1) {
        const val = clamp(bins[i], 0, 255);
        trebleSum += val;
        trebleCount += 1;
        if (val > treblePeak) treblePeak = val;
      }

      const bassAvg = bassWeight > 0 ? bassSum / (bassWeight * 255) : 0;
      const midAvg = midCount > 0 ? midSum / (midCount * 255) : 0;
      const trebleAvg = trebleCount > 0 ? trebleSum / (trebleCount * 255) : 0;

      rawBass = clamp01(bassAvg * 0.55 + (bassPeak / 255) * 0.45);
      rawMid = clamp01((midAvg * 0.65 + (midPeak / 255) * 0.35) * 1.12);
      rawTreble = clamp01((trebleAvg * 0.65 + (treblePeak / 255) * 0.35) * 1.28);
    } else {
      const bassEnd = Math.max(1, Math.min(binCount, Math.floor(binCount * 0.14)));
      const midEnd = Math.max(bassEnd + 1, Math.min(binCount, Math.floor(binCount * 0.52)));

      let bassSum = 0;
      let bassWeight = 0;
      for (let i = 0; i < bassEnd; i += 1) {
        const w = 1.25 - (i / Math.max(1, bassEnd)) * 0.35;
        bassSum += clamp(bins[i], 0, 255) * w;
        bassWeight += w;
      }

      let midSum = 0;
      let midCount = 0;
      for (let i = bassEnd; i < midEnd; i += 1) {
        midSum += clamp(bins[i], 0, 255);
        midCount += 1;
      }

      let trebleSum = 0;
      let trebleCount = 0;
      for (let i = midEnd; i < binCount; i += 1) {
        trebleSum += clamp(bins[i], 0, 255);
        trebleCount += 1;
      }

      rawBass = clamp01(bassWeight > 0 ? bassSum / (bassWeight * 255) : 0);
      rawMid = clamp01(midCount > 0 ? (midSum / (midCount * 255)) * 1.12 : 0);
      rawTreble = clamp01(trebleCount > 0 ? (trebleSum / (trebleCount * 255)) * 1.25 : 0);
    }

    const rawEnergy = clamp01(rawBass * 0.46 + rawMid * 0.34 + rawTreble * 0.20);

    if (!prev) {
      const initialBeat = rawBass > 0.52 ? clamp01((rawBass - 0.42) * 1.45) : 0;
      const initialFlux = clamp01(rawEnergy * 0.55);
      return {
        bass: rawBass,
        mid: rawMid,
        treble: rawTreble,
        energy: rawEnergy,
        beat: initialBeat,
        peakFlux: initialFlux,
        isLiveFft: true,
      };
    }

    const bassDelta = Math.max(0, rawBass - prev.bass);
    const midDelta = Math.max(0, rawMid - prev.mid);
    const energyDelta = Math.max(0, rawEnergy - prev.energy);
    const rawFlux = clamp01(bassDelta * 2.75 + midDelta * 1.25 + energyDelta * 1.55);

    const bass = clamp01(smoothAsymmetric(prev.bass, rawBass, dt, 28, 9.5));
    const mid = clamp01(smoothAsymmetric(prev.mid, rawMid, dt, 24, 9.0));
    const treble = clamp01(smoothAsymmetric(prev.treble, rawTreble, dt, 26, 10.5));
    const energy = clamp01(smoothAsymmetric(prev.energy, rawEnergy, dt, 22, 8.5));

    const decayedFlux = prev.peakFlux * Math.exp(-dt * 9.0);
    const peakFlux = clamp01(Math.max(rawFlux, decayedFlux));

    const decayedBeat = prev.beat * Math.exp(-dt * 7.2);
    const isBeatHit =
      (bassDelta > 0.065 && rawBass > 0.24) ||
      (energyDelta > 0.09 && rawEnergy > 0.28) ||
      rawFlux > 0.22;
    const beatImpulse = isBeatHit
      ? clamp01(0.54 + rawFlux * 0.7 + rawBass * 0.35)
      : 0;
    const beat = clamp01(Math.max(decayedBeat, beatImpulse));

    return {
      bass,
      mid,
      treble,
      energy,
      beat,
      peakFlux,
      isLiveFft: true,
    };
  }

  if (isPlaying) {
    // Organic, non-robotic multi-harmonic groove envelope for CORS-blocked / zero-FFT playback
    const phraseSwell =
      0.62 +
      0.24 * Math.sin(t * 0.29 + 0.4) +
      0.14 * Math.cos(t * 0.17 - 0.8);

    // ~115 BPM groove with subtle organic swing
    const beatFreq = 1.915;
    const beatCycle = t * beatFreq + 0.035 * Math.sin(t * 0.53);
    const beatPhase = ((beatCycle % 1) + 1) % 1;
    const barBeat = Math.floor(((beatCycle % 4) + 4) % 4);
    const downbeatAccent = barBeat === 0 ? 1.14 : barBeat === 2 ? 1.05 : 0.94;

    const kick = Math.pow(Math.max(0, 1 - beatPhase * 3.2), 2.15) * downbeatAccent;
    const syncopationPhase = (((beatCycle + 0.625) % 1) + 1) % 1;
    const ghostKick = Math.pow(Math.max(0, 1 - syncopationPhase * 4.5), 2.5) * 0.36;

    const bassSway = 0.5 + 0.5 * Math.sin(t * 1.43 + Math.sin(t * 0.41) * 0.8);
    const rawBass = clamp01((0.22 + kick * 0.48 + ghostKick * 0.2 + bassSway * 0.16) * phraseSwell);

    const midWaveA = 0.5 + 0.5 * Math.sin(t * 2.17 + 0.6);
    const midWaveB = 0.5 + 0.5 * Math.sin(t * 3.49 - 1.1 + Math.cos(t * 0.73));
    const midWaveC = 0.5 + 0.5 * Math.cos(t * 0.87 + 2.0);
    const rawMid = clamp01((0.2 + midWaveA * 0.28 + midWaveB * 0.24 + midWaveC * 0.18) * phraseSwell);

    const hiHatPhase = (((beatCycle * 2 + 0.5) % 1) + 1) % 1;
    const hiHat = Math.pow(Math.max(0, 1 - hiHatPhase * 4.2), 2.0);
    const airShimmer = 0.5 + 0.5 * Math.sin(t * 6.31 + Math.sin(t * 2.71));
    const rawTreble = clamp01((0.15 + hiHat * 0.36 + airShimmer * 0.24) * (0.72 + 0.28 * phraseSwell));

    const rawEnergy = clamp01(rawBass * 0.45 + rawMid * 0.35 + rawTreble * 0.20);
    const rawBeat = clamp01(kick * 0.88 * (0.75 + 0.25 * phraseSwell));
    const rawFlux = clamp01(kick * 0.55 + hiHat * 0.25 + ghostKick * 0.28);

    if (!prev) {
      return {
        bass: rawBass,
        mid: rawMid,
        treble: rawTreble,
        energy: rawEnergy,
        beat: rawBeat,
        peakFlux: rawFlux,
        isLiveFft: false,
      };
    }

    const bass = clamp01(smoothAsymmetric(prev.bass, rawBass, dt, 18, 8));
    const mid = clamp01(smoothAsymmetric(prev.mid, rawMid, dt, 14, 7));
    const treble = clamp01(smoothAsymmetric(prev.treble, rawTreble, dt, 18, 9));
    const energy = clamp01(smoothAsymmetric(prev.energy, rawEnergy, dt, 14, 7));
    const beat = clamp01(Math.max(prev.beat * Math.exp(-dt * 5.8), rawBeat));
    const peakFlux = clamp01(Math.max(prev.peakFlux * Math.exp(-dt * 7.2), rawFlux));

    return {
      bass,
      mid,
      treble,
      energy,
      beat,
      peakFlux,
      isLiveFft: false,
    };
  }

  // Paused / idle: serene, slow-breathing ambient drift
  const breathA = 0.5 + 0.5 * Math.sin(t * 0.55);
  const breathB = 0.5 + 0.5 * Math.cos(t * 0.37 + 1.1);
  const breathC = 0.5 + 0.5 * Math.sin(t * 0.79 + 2.3);

  const idleBass = 0.05 + breathA * 0.08;
  const idleMid = 0.06 + breathB * 0.09;
  const idleTreble = 0.04 + breathC * 0.07;
  const idleEnergy = clamp01(idleBass * 0.45 + idleMid * 0.35 + idleTreble * 0.20);
  const idleFlux = 0.02 + breathA * 0.03;

  if (!prev) {
    return {
      bass: idleBass,
      mid: idleMid,
      treble: idleTreble,
      energy: idleEnergy,
      beat: 0,
      peakFlux: idleFlux,
      isLiveFft: false,
    };
  }

  return {
    bass: clamp01(smoothAsymmetric(prev.bass, idleBass, dt, 5, 4.5)),
    mid: clamp01(smoothAsymmetric(prev.mid, idleMid, dt, 5, 4.5)),
    treble: clamp01(smoothAsymmetric(prev.treble, idleTreble, dt, 5, 5)),
    energy: clamp01(smoothAsymmetric(prev.energy, idleEnergy, dt, 5, 4.5)),
    beat: clamp01(prev.beat * Math.exp(-dt * 5.5)),
    peakFlux: clamp01(smoothAsymmetric(prev.peakFlux, idleFlux, dt, 4, 5)),
    isLiveFft: false,
  };
}

function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export class MusicVisualizerEngine {
  private timeSec = 0;
  private phaseSec = 0;
  private mixElapsedSec = 0;
  private metrics: AudioReactiveMetrics = createZeroMetrics();
  private spectrum = new Float32Array(SPECTRUM_BANDS);
  private prevRawSpectrum = new Float32Array(SPECTRUM_BANDS);
  private spectrumPeaks = new Float32Array(SPECTRUM_BANDS);
  private rollingBassAvg = 0.2;
  private rollingLowFluxAvg = 0.04;
  private rollingLowFluxVar = 0.002;
  private rollingMidFluxAvg = 0.04;
  private kickPulse = 0;
  private snarePulse = 0;
  private onsetCooldown = 0;
  private beatCounter = 0;

  private particles: NebulaParticle[] = [];
  private bokehOrbs: BokehOrb[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private synthStars: SynthStar[] = [];
  private fluidBlobs: FluidBlob[] = [];
  private vortexStars: VortexStar[] = [];
  private fireflies: FireflyEntity[] = [];
  private fireflyRipples: FireflyRipple[] = [];
  private lightningSparks: LightningSpark[] = [];
  private supernovaParticles: SupernovaParticle[] = [];
  private shockwaveCooldown = 0;
  private shockwaveHueToggle: 0 | 1 | 2 = 0;
  private synthGridScroll = 0;
  private fireflyRippleCooldown = 0;
  private fireflyRippleCursor = 0;
  private lightningArcJitter = 0;
  private supernovaBurstCooldown = 0;
  private supernovaBurstCursor = 0;
  private supernovaBurstToggle = 0;

  private hasRenderedFrame = false;
  private lastWidth = 0;
  private lastHeight = 0;

  private cachedPaletteKey = '';
  private cachedPalette: ResolvedPalette = resolvePalette(undefined);

  constructor() {
    this.initPools();
  }

  private initPools(): void {
    this.particles = [];
    for (let i = 0; i < NEBULA_PARTICLE_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 3.17 + 1.1);
      const r2 = pseudoRandom(i * 5.31 + 2.7);
      const r3 = pseudoRandom(i * 7.89 + 4.3);
      const r4 = pseudoRandom(i * 11.13 + 6.9);
      const direction = i % 3 === 0 ? -1 : 1;
      this.particles.push({
        angle: r1 * TAU,
        baseRadius: 0.08 + Math.pow(r2, 0.85) * 0.44,
        orbitRatio: 0.62 + r3 * 0.52,
        angularSpeed: direction * (0.18 + (1 - r2) * 0.55),
        size: 1.5 + r4 * 3.8,
        bandIndex: i % SPECTRUM_BANDS,
        hueSlot: (i % 3) as 0 | 1 | 2,
        phase: r3 * TAU,
        zDepth: 0.4 + r4 * 0.6,
        x: 0,
        y: 0,
      });
    }

    this.bokehOrbs = [];
    for (let i = 0; i < BOKEH_ORB_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 13.7 + 19.3);
      const r2 = pseudoRandom(i * 17.9 + 23.1);
      const r3 = pseudoRandom(i * 21.3 + 29.7);
      this.bokehOrbs.push({
        baseX: 0.08 + r1 * 0.84,
        baseY: 0.12 + r2 * 0.76,
        radiusScale: 0.045 + r3 * 0.095,
        driftSpeedX: 0.14 + r2 * 0.24,
        driftSpeedY: 0.12 + r1 * 0.22,
        phase: r3 * TAU,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }

    this.shockwaves = [];
    for (let i = 0; i < SHOCKWAVE_POOL_SIZE; i += 1) {
      this.shockwaves.push({
        active: false,
        age: 0,
        duration: 1.1,
        strength: 0,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }

    this.synthStars = [];
    for (let i = 0; i < SYNTH_STAR_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 4.13 + 31.7);
      const r2 = pseudoRandom(i * 6.79 + 41.3);
      const r3 = pseudoRandom(i * 9.41 + 53.9);
      this.synthStars.push({
        x: 0.02 + r1 * 0.96,
        y: 0.02 + Math.pow(r2, 1.15) * 0.48,
        size: 0.8 + r3 * 1.9,
        twinkleSpeed: 1.4 + r1 * 2.8,
        phase: r2 * TAU,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }

    this.fluidBlobs = [];
    for (let i = 0; i < FLUID_BLOB_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 15.31 + 61.1);
      const r2 = pseudoRandom(i * 19.87 + 71.9);
      const r3 = pseudoRandom(i * 23.43 + 83.3);
      const r4 = pseudoRandom(i * 29.17 + 97.7);
      this.fluidBlobs.push({
        baseX: 0.14 + r1 * 0.72,
        baseY: 0.16 + r2 * 0.68,
        orbitRx: 0.08 + r3 * 0.16,
        orbitRy: 0.07 + r4 * 0.15,
        freqX: (i % 2 === 0 ? 1 : -1) * (0.24 + r1 * 0.28),
        freqY: (i % 3 === 0 ? -1 : 1) * (0.21 + r2 * 0.26),
        radiusScale: 0.12 + r3 * 0.11,
        phase: r4 * TAU,
        wobblePhase: r1 * TAU,
        hueSlot: (i % 3) as 0 | 1 | 2,
        bandIndex: (i * 4) % SPECTRUM_BANDS,
      });
    }

    this.vortexStars = [];
    for (let i = 0; i < VORTEX_STAR_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 8.23 + 101.3);
      const r2 = pseudoRandom(i * 12.67 + 113.7);
      const r3 = pseudoRandom(i * 16.91 + 127.1);
      this.vortexStars.push({
        angle: r1 * TAU,
        z: 0.04 + r2 * 0.96,
        speed: 0.34 + r3 * 0.62,
        lengthScale: 0.75 + r1 * 0.85,
        hueSlot: (i % 3) as 0 | 1 | 2,
        bandIndex: i % SPECTRUM_BANDS,
      });
    }

    this.fireflies = [];
    for (let i = 0; i < FIREFLY_COUNT; i += 1) {
      const r1 = pseudoRandom(i * 10.37 + 139.5);
      const r2 = pseudoRandom(i * 14.83 + 149.9);
      const r3 = pseudoRandom(i * 18.29 + 163.3);
      const r4 = pseudoRandom(i * 22.51 + 173.7);
      const x = 0.04 + r1 * 0.92;
      const y = 0.06 + r2 * 0.88;
      const trailX = new Float32Array(FIREFLY_TRAIL_LENGTH);
      const trailY = new Float32Array(FIREFLY_TRAIL_LENGTH);
      trailX.fill(x);
      trailY.fill(y);
      this.fireflies.push({
        x,
        y,
        trailX,
        trailY,
        phase: r3 * TAU,
        speed: 0.022 + r4 * 0.036,
        size: 1.6 + r3 * 2.8,
        hueSlot: (i % 3) as 0 | 1 | 2,
        warmTint: i % 3 === 0,
        bandIndex: (i * 2) % SPECTRUM_BANDS,
        glowFreq: 1.1 + r4 * 2.1,
      });
    }

    this.fireflyRipples = [];
    for (let i = 0; i < FIREFLY_RIPPLE_POOL_SIZE; i += 1) {
      this.fireflyRipples.push({
        active: false,
        x: 0.5,
        y: 0.5,
        age: 0,
        duration: 1.4,
        maxRadius: 0.1,
        strength: 0,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }

    this.lightningSparks = [];
    for (let i = 0; i < LIGHTNING_SPARK_POOL_SIZE; i += 1) {
      this.lightningSparks.push({
        active: false,
        x: 0.5,
        y: 0.5,
        vx: 0,
        vy: 0,
        age: 0,
        life: 0.5,
        size: 1.5 + pseudoRandom(i * 7.3 + 211) * 2.2,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }

    this.supernovaParticles = [];
    for (let i = 0; i < SUPERNOVA_PARTICLE_COUNT; i += 1) {
      const trailX = new Float32Array(SUPERNOVA_TRAIL_LENGTH);
      const trailY = new Float32Array(SUPERNOVA_TRAIL_LENGTH);
      trailX.fill(0.5);
      trailY.fill(0.5);
      this.supernovaParticles.push({
        active: false,
        x: 0.5,
        y: 0.5,
        vx: 0,
        vy: 0,
        trailX,
        trailY,
        age: 0,
        life: 1.4,
        size: 1.4 + pseudoRandom(i * 9.7 + 307) * 2.4,
        hueSlot: (i % 3) as 0 | 1 | 2,
      });
    }
  }

  reset(): void {
    this.timeSec = 0;
    this.phaseSec = 0;
    this.mixElapsedSec = 0;
    this.metrics = createZeroMetrics();
    this.spectrum.fill(0);
    this.prevRawSpectrum.fill(0);
    this.spectrumPeaks.fill(0);
    this.rollingBassAvg = 0.2;
    this.rollingLowFluxAvg = 0.04;
    this.rollingLowFluxVar = 0.002;
    this.rollingMidFluxAvg = 0.04;
    this.kickPulse = 0;
    this.snarePulse = 0;
    this.onsetCooldown = 0;
    this.beatCounter = 0;
    this.shockwaveCooldown = 0;
    this.shockwaveHueToggle = 0;
    this.synthGridScroll = 0;
    this.fireflyRippleCooldown = 0;
    this.fireflyRippleCursor = 0;
    this.lightningArcJitter = 0;
    this.supernovaBurstCooldown = 0;
    this.supernovaBurstCursor = 0;
    this.supernovaBurstToggle = 0;
    this.hasRenderedFrame = false;
    this.lastWidth = 0;
    this.lastHeight = 0;
    this.initPools();
  }

  getMetrics(): AudioReactiveMetrics {
    return { ...this.metrics };
  }

  getActiveMixScene(): VisualizerSceneId {
    const cycleIndex = Math.floor(this.mixElapsedSec / MIX_SCENE_DURATION_SEC) % MIX_SCENE_ORDER.length;
    return MIX_SCENE_ORDER[cycleIndex >= 0 ? cycleIndex : 0];
  }

  private getResolvedPalette(palette?: VisualizerPalette): ResolvedPalette {
    const key = palette
      ? `${palette.primary}|${palette.secondary}|${palette.tertiary ?? ''}`
      : 'default';
    if (key !== this.cachedPaletteKey) {
      this.cachedPaletteKey = key;
      this.cachedPalette = resolvePalette(palette);
    }
    return this.cachedPalette;
  }

  private updateSpectrum(bins: ArrayLike<number> | null, dt: number): void {
    const attack = 1 - Math.exp(-dt * 32);
    const release = 1 - Math.exp(-dt * 11);

    this.onsetCooldown = Math.max(0, this.onsetCooldown - dt);
    this.kickPulse = Math.max(0, this.kickPulse * Math.exp(-dt * 8.5));
    this.snarePulse = Math.max(0, this.snarePulse * Math.exp(-dt * 11.0));

    if (this.metrics.isLiveFft && bins && bins.length > 0) {
      const len = bins.length;
      const highRes = len >= 256;
      const minBin = highRes ? 1 : 0;
      const maxBin = highRes ? Math.max(minBin + SPECTRUM_BANDS, Math.floor(len * 0.56)) : len;
      const binSpan = Math.max(1, maxBin - minBin);

      let lowFluxSum = 0;
      let midFluxSum = 0;

      for (let i = 0; i < SPECTRUM_BANDS; i += 1) {
        const exp = highRes ? 1.95 : 1.35;
        const t0 = Math.pow(i / SPECTRUM_BANDS, exp);
        const t1 = Math.pow((i + 1) / SPECTRUM_BANDS, exp);
        const startIdx = clamp(minBin + Math.floor(t0 * binSpan), 0, len - 1);
        const endIdx = clamp(minBin + Math.ceil(t1 * binSpan), startIdx + 1, len);

        let sum = 0;
        let maxVal = 0;
        for (let j = startIdx; j < endIdx; j += 1) {
          const val = clamp(bins[j], 0, 255);
          sum += val;
          if (val > maxVal) maxVal = val;
        }
        const avgNorm = sum / ((endIdx - startIdx) * 255);
        const peakNorm = maxVal / 255;
        const target = clamp01(highRes ? avgNorm * 0.55 + peakNorm * 0.45 : avgNorm * 0.65 + peakNorm * 0.35);

        const flux = Math.max(0, target - this.prevRawSpectrum[i]);
        this.prevRawSpectrum[i] = target;
        if (i < 10) {
          lowFluxSum += flux;
        } else if (i < 28) {
          midFluxSum += flux;
        }

        const prev = this.spectrum[i];
        const smoothed = prev + (target - prev) * (target >= prev ? attack : release);
        this.spectrum[i] = smoothed;
        this.spectrumPeaks[i] = Math.max(smoothed, this.spectrumPeaks[i] - dt * 0.52);
      }

      const lowFlux = lowFluxSum / 10;
      const midFlux = midFluxSum / 18;
      const emaAlpha = 1 - Math.exp(-dt * 2.2);

      this.rollingBassAvg += (this.metrics.bass - this.rollingBassAvg) * emaAlpha;
      const fluxDiff = lowFlux - this.rollingLowFluxAvg;
      this.rollingLowFluxAvg += fluxDiff * emaAlpha;
      this.rollingLowFluxVar += (fluxDiff * fluxDiff - this.rollingLowFluxVar) * emaAlpha;
      this.rollingMidFluxAvg += (midFlux - this.rollingMidFluxAvg) * emaAlpha;

      const kickThresh =
        this.rollingLowFluxAvg +
        1.3 * Math.sqrt(Math.max(0.0004, this.rollingLowFluxVar)) +
        0.025;

      if (
        this.onsetCooldown <= 0 &&
        lowFlux > kickThresh &&
        this.metrics.bass > Math.max(0.14, this.rollingBassAvg * 1.05)
      ) {
        const hitStrength = clamp01((lowFlux - kickThresh) * 5.5 + 0.55);
        this.kickPulse = Math.max(this.kickPulse, hitStrength);
        this.metrics = {
          ...this.metrics,
          beat: clamp01(Math.max(this.metrics.beat, 0.72 + hitStrength * 0.28)),
        };
        this.onsetCooldown = 0.15;
        this.beatCounter += 1;
      }

      if (midFlux > this.rollingMidFluxAvg * 1.55 + 0.03) {
        this.snarePulse = clamp01(
          Math.max(this.snarePulse, (midFlux - this.rollingMidFluxAvg) * 4.5),
        );
      }
      return;
    }

    // Synthesize musical spectrum shape from reactive metrics for fallback / idle states
    const { bass, mid, treble, beat } = this.metrics;
    for (let i = 0; i < SPECTRUM_BANDS; i += 1) {
      const norm = i / (SPECTRUM_BANDS - 1);
      const lowWeight = Math.exp(-norm * 4.5);
      const midWeight = Math.exp(-Math.pow((norm - 0.38) / 0.24, 2));
      const highWeight = Math.exp(-Math.pow((norm - 0.8) / 0.24, 2));
      const ripple =
        0.78 +
        0.22 * Math.sin(this.phaseSec * 3.1 + i * 0.47) * Math.cos(this.timeSec * 1.3 - i * 0.19);
      const target = clamp01(
        (bass * lowWeight * 1.15 + mid * midWeight * 1.05 + treble * highWeight * 1.1 + beat * lowWeight * 0.35) *
          ripple,
      );
      this.prevRawSpectrum[i] = target;
      const prev = this.spectrum[i];
      const smoothed = prev + (target - prev) * (target >= prev ? attack : release);
      this.spectrum[i] = smoothed;
      this.spectrumPeaks[i] = Math.max(smoothed, this.spectrumPeaks[i] - dt * 0.45);
    }

    if (beat > 0.42 && this.onsetCooldown <= 0) {
      this.kickPulse = Math.max(this.kickPulse, beat);
      this.onsetCooldown = 0.24;
      this.beatCounter += 1;
    }
    this.snarePulse = Math.max(this.snarePulse, this.metrics.peakFlux * 0.7);
  }

  private updateShockwaves(dt: number, effectiveBeat: number, reducedMotion: boolean): void {
    this.shockwaveCooldown = Math.max(0, this.shockwaveCooldown - dt);

    if (!reducedMotion && effectiveBeat > 0.42 && this.shockwaveCooldown <= 0) {
      for (let i = 0; i < this.shockwaves.length; i += 1) {
        if (!this.shockwaves[i].active) {
          this.shockwaves[i].active = true;
          this.shockwaves[i].age = 0;
          this.shockwaves[i].duration = 1.05 + (1 - effectiveBeat) * 0.45;
          this.shockwaves[i].strength = clamp01(0.55 + effectiveBeat * 0.45);
          this.shockwaves[i].hueSlot = this.shockwaveHueToggle;
          this.shockwaveHueToggle = ((this.shockwaveHueToggle + 1) % 3) as 0 | 1 | 2;
          this.shockwaveCooldown = 0.26;
          break;
        }
      }
    }

    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      wave.age += dt;
      if (wave.age >= wave.duration) {
        wave.active = false;
      }
    }
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    input: VisualizerFrameInput,
  ): AudioReactiveMetrics {
    const dt = sanitizeDt(input.dtSec);
    const reducedMotion = Boolean(input.reducedMotion);
    const motionScale = reducedMotion ? 0.25 : 1;
    const intensity = clamp(input.intensity ?? 1.0, 0.4, 1.6);

    this.timeSec += dt;
    this.metrics = extractAudioMetrics(input.bins, input.isPlaying, this.timeSec, this.metrics, dt);

    this.updateSpectrum(input.bins, dt);

    const effectiveBeat = reducedMotion ? this.metrics.beat * 0.2 : this.metrics.beat;
    const effectiveFlux = reducedMotion ? this.metrics.peakFlux * 0.35 : this.metrics.peakFlux;
    const effectiveKick = reducedMotion ? this.kickPulse * 0.2 : this.kickPulse;
    const effectiveSnare = reducedMotion ? this.snarePulse * 0.25 : this.snarePulse;

    const energyBoost = input.isPlaying
      ? 0.45 + this.metrics.energy * 1.25 + effectiveKick * 1.45
      : 0.24;
    const effectiveDt = dt * motionScale;
    this.phaseSec += effectiveDt * energyBoost;
    this.mixElapsedSec += dt * (reducedMotion ? 0.4 : 1);

    this.updateShockwaves(effectiveDt, Math.max(effectiveBeat, effectiveKick), reducedMotion);

    // Zero-size or invalid canvas guard: skip all drawing safely
    if (
      !ctx ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      width <= 0 ||
      height <= 0
    ) {
      return this.getMetrics();
    }

    const palette = this.getResolvedPalette(input.palette);
    const hueDrift = Math.sin(this.timeSec * 0.14) * 14 + Math.cos(this.timeSec * 0.08) * 8;
    const cx = width * 0.5;
    const cy = height * 0.5;
    const minDim = Math.min(width, height);
    const maxDim = Math.max(width, height);

    const sizeChanged = !this.hasRenderedFrame || width !== this.lastWidth || height !== this.lastHeight;
    this.lastWidth = width;
    this.lastHeight = height;
    this.hasRenderedFrame = true;

    // 1. Deep obsidian backdrop with silky motion-trail persistence
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    if (sizeChanged) {
      ctx.fillStyle = OBSIDIAN_BG_HEX;
      ctx.fillRect(0, 0, width, height);
    } else {
      const trailClearAlpha = this.getTrailClearAlpha(input.mode, reducedMotion);
      ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, ${trailClearAlpha})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle ambient harmonic nebula wash on the obsidian canvas
    const ambientGain = 0.72 + intensity * 0.2;
    const ambientRadius = maxDim * (0.56 + this.metrics.bass * 0.16 * intensity);
    const ambientGrad = createSafeRadialGradient(
      ctx,
      cx,
      cy,
      0,
      cx,
      cy,
      ambientRadius,
      [
        [0, hsla(palette.primary, (0.065 + this.metrics.energy * 0.045) * ambientGain, hueDrift, -14)],
        [0.52, hsla(palette.secondary, (0.038 + this.metrics.mid * 0.03) * ambientGain, hueDrift * 0.7, -18)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      `rgba(${OBSIDIAN_BG_RGB}, 0)`,
    );
    ctx.fillStyle = ambientGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    const baseSceneCtx: Omit<SceneRenderContext, 'alpha'> = {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      maxDim,
      metrics: this.metrics,
      effectiveBeat,
      effectiveFlux,
      kickPulse: effectiveKick,
      snarePulse: effectiveSnare,
      beatCounter: this.beatCounter,
      intensity,
      reducedMotion,
      palette,
      hueDrift,
      timeSec: this.timeSec,
      phaseSec: this.phaseSec,
      effectiveDt,
    };

    // 2. Render active scene (or crossfaded Auto Mix scenes)
    if (input.mode === 'mix') {
      const totalCycle = MIX_SCENE_DURATION_SEC * MIX_SCENE_ORDER.length;
      const wrapped = ((this.mixElapsedSec % totalCycle) + totalCycle) % totalCycle;
      const sceneIdx = Math.floor(wrapped / MIX_SCENE_DURATION_SEC) % MIX_SCENE_ORDER.length;
      const nextIdx = (sceneIdx + 1) % MIX_SCENE_ORDER.length;
      const sceneLocalSec = wrapped - sceneIdx * MIX_SCENE_DURATION_SEC;

      const fadeStart = MIX_SCENE_DURATION_SEC - MIX_CROSSFADE_DURATION_SEC;
      if (sceneLocalSec >= fadeStart) {
        const blend = smoothstep(fadeStart, MIX_SCENE_DURATION_SEC, sceneLocalSec);
        const currAlpha = 1 - blend;
        const nextAlpha = blend;
        if (currAlpha > 0.01) {
          this.renderSceneById(MIX_SCENE_ORDER[sceneIdx], { ...baseSceneCtx, alpha: currAlpha });
        }
        if (nextAlpha > 0.01) {
          this.renderSceneById(MIX_SCENE_ORDER[nextIdx], { ...baseSceneCtx, alpha: nextAlpha });
        }
      } else {
        this.renderSceneById(MIX_SCENE_ORDER[sceneIdx], { ...baseSceneCtx, alpha: 1 });
      }

      // Subtle crystalline kaleidoscope shimmer accent on strong beats when another scene leads
      if (
        !reducedMotion &&
        effectiveBeat > 0.34 &&
        MIX_SCENE_ORDER[sceneIdx] !== 'kaleidoscope'
      ) {
        const shimmerAlpha = clamp01((effectiveBeat - 0.3) * 0.36 * intensity);
        if (shimmerAlpha > 0.02) {
          this.renderKaleidoscopeShimmerOverlay({ ...baseSceneCtx, alpha: shimmerAlpha });
        }
      }
    } else {
      this.renderSceneById(input.mode, { ...baseSceneCtx, alpha: 1 });
    }

    return this.getMetrics();
  }

  private getTrailClearAlpha(mode: VisualizerModeId, reducedMotion: boolean): number {
    if (reducedMotion) return 0.42;
    switch (mode) {
      case 'kaleidoscope':
        return 0.34;
      case 'aurora':
        return 0.32;
      case 'prism':
        return 0.28;
      case 'nebula':
        return 0.24;
      case 'synthwave':
        return 0.38;
      case 'fluid':
        return 0.26;
      case 'wave':
        return 0.28;
      case 'vortex':
        return 0.22;
      case 'fireflies':
        return 0.2;
      case 'cyberpulse':
        return 0.32;
      case 'lightning':
        return 0.28;
      case 'hypercube':
        return 0.26;
      case 'supernova':
        return 0.24;
      case 'mix':
      default:
        return 0.3;
    }
  }

  private renderSceneById(scene: VisualizerSceneId, rc: SceneRenderContext): void {
    switch (scene) {
      case 'kaleidoscope':
        this.renderKaleidoscopeScene(rc);
        break;
      case 'aurora':
        this.renderAuroraScene(rc);
        break;
      case 'prism':
        this.renderPrismScene(rc);
        break;
      case 'nebula':
        this.renderNebulaScene(rc);
        break;
      case 'synthwave':
        this.renderSynthwaveScene(rc);
        break;
      case 'fluid':
        this.renderFluidScene(rc);
        break;
      case 'wave':
        this.renderWaveScene(rc);
        break;
      case 'vortex':
        this.renderVortexScene(rc);
        break;
      case 'fireflies':
        this.renderFirefliesScene(rc);
        break;
      case 'cyberpulse':
        this.renderCyberpulseScene(rc);
        break;
      case 'lightning':
        this.renderLightningScene(rc);
        break;
      case 'hypercube':
        this.renderHypercubeScene(rc);
        break;
      case 'supernova':
        this.renderSupernovaScene(rc);
        break;
    }
  }

  /**
   * Mode 1: Stained-glass mirror-wedge Kaleidoscope Mandala (10-14 slices)
   */
  private renderKaleidoscopeScene(rc: SceneRenderContext): void {
    const {
      ctx,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      effectiveFlux,
      kickPulse,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      alpha,
    } = rc;

    // 12 seamless mirror-wedge slices whose angular aperture breathes smoothly with bass & beat
    const sliceCount = 12;
    const wedgeAngle = TAU / sliceCount;
    const outerRadius =
      minDim *
      (0.42 + metrics.bass * 0.08 * intensity + effectiveBeat * 0.05 * intensity + kickPulse * 0.09 * intensity);
    const midRadius = outerRadius * (0.58 + metrics.mid * 0.08);
    const baseRotation = phaseSec * 0.18;
    const counterRotation = -phaseSec * 0.26;

    // Soft-clamped luminance gain prevents white blowout even at Vivid (1.35-1.6) intensity
    const alphaGain = 0.68 + intensity * 0.24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp01(alpha);

    // Mirror-wedge stained-glass petals, diamond prisms, luminous arcs, and treble sparkles
    for (let i = 0; i < sliceCount; i += 1) {
      ctx.save();
      ctx.rotate(baseRotation + i * wedgeAngle);
      if (i % 2 === 1) {
        ctx.scale(1, -1);
      }

      const bandLow = this.spectrum[(i * 2) % 16];
      const bandMid = this.spectrum[16 + (i % 16)];
      const bandHigh = this.spectrum[32 + (i % 16)];
      const petalSpread = wedgeAngle * (0.48 + metrics.bass * 0.12 + bandLow * 0.12);

      // Outer stained-glass Bezier petal (broad fill in 'screen' with jewel-toned saturation)
      const tipR = outerRadius * (0.86 + bandLow * 0.22 * intensity);
      const cp1R = outerRadius * (0.36 + metrics.mid * 0.09);
      const cp2R = outerRadius * (0.68 + bandMid * 0.14);

      const petalGrad = createSafeLinearGradient(
        ctx,
        outerRadius * 0.12,
        0,
        tipR,
        0,
        [
          [0, hsla(palette.primary, 0.03 * alphaGain, hueDrift + i * 3, -18, 6)],
          [0.34, hsla(palette.primary, (0.14 + bandLow * 0.1) * alphaGain, hueDrift + i * 2, -10, 8)],
          [0.68, hsla(palette.secondary, (0.18 + bandMid * 0.14) * alphaGain, hueDrift - 8, -4, 6)],
          [0.92, hsla(palette.tertiary, (0.22 + effectiveBeat * 0.14) * alphaGain, hueDrift + 12, 0, 6)],
          [1, hsla(palette.primary, 0.04 * alphaGain, hueDrift + 20, 4)],
        ],
        hsla(palette.secondary, 0.16 * alphaGain, hueDrift, -8),
      );

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(outerRadius * 0.14, 0);
      ctx.bezierCurveTo(
        Math.cos(petalSpread * 0.52) * cp1R,
        Math.sin(petalSpread * 0.52) * cp1R,
        Math.cos(petalSpread * 0.36) * cp2R,
        Math.sin(petalSpread * 0.36) * cp2R,
        tipR,
        0,
      );
      ctx.bezierCurveTo(
        Math.cos(-petalSpread * 0.36) * cp2R,
        Math.sin(-petalSpread * 0.36) * cp2R,
        Math.cos(-petalSpread * 0.52) * cp1R,
        Math.sin(-petalSpread * 0.52) * cp1R,
        outerRadius * 0.14,
        0,
      );
      ctx.closePath();
      ctx.fillStyle = petalGrad;
      ctx.fill();

      // Secondary counter-swaying stained-glass ribbon inside wedge ('source-over' jewel depth)
      ctx.globalCompositeOperation = 'source-over';
      const ribbonTilt = Math.sin(counterRotation + i * 0.4) * wedgeAngle * 0.2;
      const innerTipR = midRadius * (0.82 + bandMid * 0.3 * intensity);
      ctx.beginPath();
      ctx.moveTo(outerRadius * 0.18, 0);
      ctx.quadraticCurveTo(
        Math.cos(petalSpread * 0.38 + ribbonTilt) * innerTipR * 0.62,
        Math.sin(petalSpread * 0.38 + ribbonTilt) * innerTipR * 0.62,
        Math.cos(ribbonTilt) * innerTipR,
        Math.sin(ribbonTilt) * innerTipR,
      );
      ctx.quadraticCurveTo(
        Math.cos(-petalSpread * 0.38 + ribbonTilt) * innerTipR * 0.62,
        Math.sin(-petalSpread * 0.38 + ribbonTilt) * innerTipR * 0.62,
        outerRadius * 0.18,
        0,
      );
      ctx.closePath();
      ctx.fillStyle = hsla(palette.tertiary, (0.14 + bandMid * 0.14) * alphaGain, hueDrift - 14, -8, 8);
      ctx.fill();

      // Faceted diamond prism floating along wedge spine
      ctx.globalCompositeOperation = 'screen';
      const prismR = outerRadius * (0.52 + 0.08 * Math.sin(phaseSec * 1.4 + i) + effectiveBeat * 0.05);
      const prismLen = minDim * (0.04 + metrics.bass * 0.025 * intensity);
      const prismWid = prismLen * (0.42 + metrics.mid * 0.2);
      ctx.beginPath();
      ctx.moveTo(prismR + prismLen, 0);
      ctx.lineTo(prismR, prismWid);
      ctx.lineTo(prismR - prismLen * 0.72, 0);
      ctx.lineTo(prismR, -prismWid);
      ctx.closePath();
      ctx.fillStyle = hsla(palette.secondary, (0.18 + effectiveBeat * 0.16) * alphaGain, hueDrift + 18, 2, 8);
      ctx.fill();

      // Thin specular highlights & glints strictly in 'lighter' for crisp stained-glass leading
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 0.9 + effectiveBeat * 0.7;
      ctx.strokeStyle = hsla(palette.primary, (0.28 + metrics.treble * 0.22) * alphaGain, hueDrift + 10, 12);
      ctx.stroke();

      // Crisp petal spine leading line
      ctx.beginPath();
      ctx.moveTo(outerRadius * 0.18, 0);
      ctx.lineTo(tipR * 0.94, 0);
      ctx.lineWidth = 0.8 + bandLow * 0.8;
      ctx.strokeStyle = hsla(palette.secondary, (0.18 + metrics.mid * 0.18) * alphaGain, hueDrift - 6, 14);
      ctx.stroke();

      // Luminous harmonic arc
      const arcR = outerRadius * (0.72 + bandHigh * 0.15);
      ctx.beginPath();
      ctx.arc(0, 0, arcR, -wedgeAngle * 0.36, wedgeAngle * 0.36);
      ctx.lineWidth = 1.1 + bandMid * 1.6;
      ctx.strokeStyle = hsla(palette.tertiary, (0.24 + bandHigh * 0.32) * alphaGain, hueDrift + 24, 14);
      ctx.stroke();

      // Treble sparkle glints
      const sparkleAlpha = (0.18 + metrics.treble * 0.44 + effectiveFlux * 0.2) * alphaGain;
      const spR = outerRadius * (0.34 + 0.56 * ((i * 0.37 + phaseSec * 0.18) % 1));
      const spAng = wedgeAngle * 0.26 * Math.sin(phaseSec * 2.1 + i * 1.7);
      const spX = Math.cos(spAng) * spR;
      const spY = Math.sin(spAng) * spR;
      const spSize = 1.2 + bandHigh * 2.4 + effectiveBeat * 1.0;
      ctx.beginPath();
      ctx.arc(spX, spY, spSize, 0, TAU);
      ctx.fillStyle = hsla(palette.secondary, sparkleAlpha, hueDrift + 30, 24);
      ctx.fill();

      ctx.restore();
    }

    // Counter-rotating outer sacred filigree ring
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.rotate(counterRotation * 0.65);
    const filigreeR = outerRadius * (0.94 + effectiveBeat * 0.04);
    ctx.beginPath();
    ctx.arc(0, 0, filigreeR, 0, TAU);
    ctx.lineWidth = 1.2 + metrics.mid * 1.2;
    ctx.strokeStyle = hsla(palette.secondary, (0.28 + metrics.energy * 0.2) * alphaGain, hueDrift, 10);
    ctx.stroke();
    ctx.restore();

    // Crystalline center iris: deep obsidian medallion backing prevents center white blowout
    const irisRadius = minDim * (0.092 + metrics.bass * 0.045 * intensity + effectiveBeat * 0.032 * intensity);
    ctx.globalCompositeOperation = 'source-over';
    const backingGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      irisRadius * 1.9,
      [
        [0, `rgba(${OBSIDIAN_BG_RGB}, 0.86)`],
        [0.58, `rgba(${OBSIDIAN_BG_RGB}, 0.68)`],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      `rgba(${OBSIDIAN_BG_RGB}, 0.72)`,
    );
    ctx.beginPath();
    ctx.arc(0, 0, irisRadius * 1.9, 0, TAU);
    ctx.fillStyle = backingGrad;
    ctx.fill();

    // Rich jewel-toned radial iris glow ('screen')
    ctx.globalCompositeOperation = 'screen';
    const irisGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      irisRadius * 0.14,
      0,
      0,
      irisRadius * 1.75,
      [
        [0, hsla(palette.tertiary, (0.52 + effectiveBeat * 0.2) * alphaGain, hueDrift, 14, 10)],
        [0.36, hsla(palette.primary, (0.42 + metrics.mid * 0.18) * alphaGain, hueDrift + 8, 2, 8)],
        [0.72, hsla(palette.secondary, (0.2 + metrics.bass * 0.14) * alphaGain, hueDrift - 10, -6)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.primary, 0.36 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, irisRadius * 1.75, 0, TAU);
    ctx.fillStyle = irisGrad;
    ctx.fill();

    // Faceted inner star iris with crisp crystalline outline
    ctx.save();
    ctx.rotate(counterRotation * 1.25);
    const starPoints = sliceCount;
    ctx.beginPath();
    for (let i = 0; i <= starPoints * 2; i += 1) {
      const a = (i / (starPoints * 2)) * TAU;
      const r = i % 2 === 0 ? irisRadius * 1.12 : irisRadius * 0.52;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = hsla(palette.primary, (0.34 + effectiveBeat * 0.18) * alphaGain, hueDrift + 15, -4, 10);
    ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = hsla(palette.secondary, (0.52 + metrics.treble * 0.26) * alphaGain, hueDrift, 22);
    ctx.stroke();

    // Delicate inner pupil ring
    ctx.beginPath();
    ctx.arc(0, 0, irisRadius * 0.34, 0, TAU);
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = hsla(palette.tertiary, (0.58 + effectiveBeat * 0.25) * alphaGain, hueDrift + 18, 24);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  /**
   * Subtle crystalline kaleidoscope shimmer layered in Auto Mix on strong beats
   */
  private renderKaleidoscopeShimmerOverlay(rc: SceneRenderContext): void {
    const { ctx, cx, cy, minDim, palette, hueDrift, phaseSec, alpha, intensity } = rc;
    const slices = 12;
    const step = TAU / slices;
    const r = minDim * 0.42;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(phaseSec * 0.22);
    ctx.globalAlpha = clamp01(alpha);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < slices; i += 1) {
      ctx.save();
      ctx.rotate(i * step);
      ctx.beginPath();
      ctx.moveTo(r * 0.16, 0);
      ctx.lineTo(r * 0.62, r * 0.08);
      ctx.lineTo(r * 0.94, 0);
      ctx.lineTo(r * 0.62, -r * 0.08);
      ctx.closePath();
      ctx.strokeStyle = hsla(palette.tertiary, 0.55 * intensity, hueDrift + i * 5, 24);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Mode 2: Flowing liquid-silk Aurora curtains, breathing bokeh orbs, and translucent glass halos
   */
  private renderAuroraScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      timeSec,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Translucent glassmorphic halos drifting in the background
    ctx.globalCompositeOperation = 'screen';
    for (let h = 0; h < 3; h += 1) {
      const haloAngle = phaseSec * (0.14 + h * 0.07) * (h % 2 === 0 ? 1 : -1) + h * 1.9;
      const hx = cx + Math.cos(haloAngle) * width * 0.18;
      const hy = cy + Math.sin(haloAngle * 0.8) * height * 0.14;
      const hr = minDim * (0.24 + h * 0.09 + metrics.bass * 0.045 * intensity);
      const color = pickPaletteSlot(palette, (h % 3) as 0 | 1 | 2);

      const haloGrad = createSafeRadialGradient(
        ctx,
        hx,
        hy,
        hr * 0.72,
        hx,
        hy,
        hr,
        [
          [0, hsla(color, 0, hueDrift)],
          [0.84, hsla(color, (0.045 + metrics.mid * 0.04) * alphaGain, hueDrift + h * 12, 2)],
          [0.96, hsla(color, (0.15 + effectiveBeat * 0.1) * alphaGain, hueDrift + h * 12, 16)],
          [1, hsla(color, 0, hueDrift)],
        ],
        hsla(color, 0.06 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(hx, hy, hr, 0, TAU);
      ctx.fillStyle = haloGrad;
      ctx.fill();
    }

    // 2. Five overlapping liquid-silk aurora curtains modulated by FFT bins ('screen' prevents white blowout)
    const curtainCount = 5;
    const segments = 24;

    for (let c = 0; c < curtainCount; c += 1) {
      const progress = c / (curtainCount - 1);
      const baseY = height * (0.14 + progress * 0.56);
      const ribbonHeight = height * (0.13 + metrics.bass * 0.075 * intensity + (c % 2) * 0.035);
      const colorA = pickPaletteSlot(palette, (c % 3) as 0 | 1 | 2);
      const colorB = pickPaletteSlot(palette, ((c + 1) % 3) as 0 | 1 | 2);
      const waveSpeed = 0.65 + c * 0.22;
      const waveAmp = height * (0.045 + metrics.mid * 0.068 * intensity + effectiveBeat * 0.024);

      const topPointsX: number[] = [];
      const topPointsY: number[] = [];
      const botPointsY: number[] = [];

      for (let s = 0; s <= segments; s += 1) {
        const u = s / segments;
        const x = -width * 0.04 + u * width * 1.08;
        const binIdx = Math.min(SPECTRUM_BANDS - 1, Math.floor((u * 0.8 + c * 0.06) * SPECTRUM_BANDS) % SPECTRUM_BANDS);
        const binEnergy = this.spectrum[binIdx];

        const primaryWave = Math.sin(u * 5.2 + phaseSec * waveSpeed + c * 1.35) * waveAmp;
        const secondaryWave =
          Math.cos(u * 9.6 - phaseSec * (waveSpeed * 1.35) + c * 0.8) * waveAmp * (0.38 + metrics.treble * 0.4);
        const fftLift = (binEnergy - 0.35) * height * 0.13 * intensity;

        const yTop = baseY + primaryWave + secondaryWave - fftLift;
        const localThickness =
          ribbonHeight * (0.64 + 0.38 * Math.sin(u * Math.PI) + binEnergy * 0.45);

        topPointsX.push(x);
        topPointsY.push(yTop);
        botPointsY.push(yTop + localThickness);
      }

      const curtainGrad = createSafeLinearGradient(
        ctx,
        0,
        baseY - ribbonHeight * 0.85,
        0,
        baseY + ribbonHeight * 1.45,
        [
          [0, hsla(colorA, 0, hueDrift + c * 10)],
          [0.24, hsla(colorA, (0.14 + metrics.energy * 0.1) * alphaGain, hueDrift + c * 10, -4, 10)],
          [0.58, hsla(colorB, (0.11 + metrics.mid * 0.09) * alphaGain, hueDrift - c * 8, -10, 8)],
          [1, hsla(colorB, 0, hueDrift)],
        ],
        hsla(colorA, 0.13 * alphaGain, hueDrift, -6),
      );

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(topPointsX[0], topPointsY[0]);
      for (let s = 1; s < segments; s += 1) {
        const xc = (topPointsX[s] + topPointsX[s + 1]) * 0.5;
        const yc = (topPointsY[s] + topPointsY[s + 1]) * 0.5;
        ctx.quadraticCurveTo(topPointsX[s], topPointsY[s], xc, yc);
      }
      ctx.lineTo(topPointsX[segments], topPointsY[segments]);
      ctx.lineTo(topPointsX[segments], botPointsY[segments]);
      for (let s = segments - 1; s >= 1; s -= 1) {
        const xc = (topPointsX[s] + topPointsX[s - 1]) * 0.5;
        const yc = (botPointsY[s] + botPointsY[s - 1]) * 0.5;
        ctx.quadraticCurveTo(topPointsX[s], botPointsY[s], xc, yc);
      }
      ctx.lineTo(topPointsX[0], botPointsY[0]);
      ctx.closePath();
      ctx.fillStyle = curtainGrad;
      ctx.fill();

      // Thin luminous silk crest edge strictly in 'lighter' highlighting treble shimmer
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(topPointsX[0], topPointsY[0]);
      for (let s = 1; s < segments; s += 1) {
        const xc = (topPointsX[s] + topPointsX[s + 1]) * 0.5;
        const yc = (topPointsY[s] + topPointsY[s + 1]) * 0.5;
        ctx.quadraticCurveTo(topPointsX[s], topPointsY[s], xc, yc);
      }
      ctx.lineTo(topPointsX[segments], topPointsY[segments]);
      ctx.lineWidth = 1.0 + metrics.treble * 1.25;
      ctx.strokeStyle = hsla(colorA, (0.22 + metrics.treble * 0.24 + effectiveBeat * 0.12) * alphaGain, hueDrift + c * 9, 18);
      ctx.stroke();
    }

    // 3. Glowing bokeh orbs breathing with bass ('screen' for translucent glass depth)
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < this.bokehOrbs.length; i += 1) {
      const orb = this.bokehOrbs[i];
      const ox =
        (orb.baseX + 0.08 * Math.sin(timeSec * orb.driftSpeedX + orb.phase)) * width;
      const oy =
        (orb.baseY + 0.07 * Math.cos(timeSec * orb.driftSpeedY + orb.phase * 1.3)) * height;
      const breath = 0.78 + 0.22 * Math.sin(phaseSec * 1.5 + orb.phase);
      const radius =
        minDim * orb.radiusScale * breath * (0.85 + metrics.bass * 0.48 * intensity + effectiveBeat * 0.2);
      const color = pickPaletteSlot(palette, orb.hueSlot);

      const orbGrad = createSafeRadialGradient(
        ctx,
        ox,
        oy,
        0,
        ox,
        oy,
        radius,
        [
          [0, hsla(color, (0.16 + metrics.bass * 0.12) * alphaGain, hueDrift + i * 4, 12, 8)],
          [0.55, hsla(color, (0.07 + metrics.mid * 0.06) * alphaGain, hueDrift + i * 4, 0)],
          [1, hsla(color, 0, hueDrift)],
        ],
        hsla(color, 0.09 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(ox, oy, radius, 0, TAU);
      ctx.fillStyle = orbGrad;
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Mode 3: Infinite zooming concentric sacred-geometry Prism Tunnel with shockwaves & radial spectrum rays
   */
  private renderPrismScene(rc: SceneRenderContext): void {
    const {
      ctx,
      cx,
      cy,
      minDim,
      maxDim,
      metrics,
      effectiveBeat,
      kickPulse,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      alpha,
    } = rc;

    // Gentle vanishing-point Lissajous drift for organic tunnel curvature
    const vpX = cx + Math.sin(phaseSec * 0.47) * minDim * 0.055;
    const vpY = cy + Math.cos(phaseSec * 0.39) * minDim * 0.045;

    const alphaGain = 0.68 + intensity * 0.24;

    ctx.save();
    ctx.translate(vpX, vpY);
    ctx.globalAlpha = clamp01(alpha);
    ctx.globalCompositeOperation = 'screen';

    // 1. Radial spectrum rays bursting from the prism core
    const rayCount = 40;
    const innerRayR = minDim * (0.065 + metrics.bass * 0.03 + kickPulse * 0.025 * intensity);
    const maxRayLen = maxDim * (0.48 + metrics.energy * 0.14 * intensity);

    for (let i = 0; i < rayCount; i += 1) {
      const angle = (i / rayCount) * TAU + phaseSec * 0.12;
      const binVal = this.spectrum[i % SPECTRUM_BANDS];
      const rayLen = innerRayR + maxRayLen * (0.14 + binVal * 0.86 * intensity);
      const color = pickPaletteSlot(palette, (i % 3) as 0 | 1 | 2);

      const x0 = Math.cos(angle) * innerRayR;
      const y0 = Math.sin(angle) * innerRayR;
      const x1 = Math.cos(angle) * rayLen;
      const y1 = Math.sin(angle) * rayLen;

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 1 + binVal * 1.9;
      ctx.strokeStyle = hsla(color, (0.12 + binVal * 0.34 + effectiveBeat * 0.14) * alphaGain, hueDrift + i * 2, 10);
      ctx.stroke();
    }

    // 2. Infinite zooming concentric sacred-geometry polygons & star-bursts
    const layerCount = 14;
    const tunnelFlow = phaseSec * 0.36;

    for (let i = 0; i < layerCount; i += 1) {
      // Depth z in (0..1], where z -> 0 is closest to viewer (largest), z -> 1 is distant vanishing point
      const rawZ = (i / layerCount - (tunnelFlow % 1) + 1) % 1;
      const z = Math.max(0.02, rawZ);
      const perspective = 1 / (0.14 + z * 2.35);
      const radius = minDim * 0.13 * perspective * (1 + metrics.bass * 0.12 * intensity);
      if (radius > maxDim * 1.15) continue;

      const fadeNear = smoothstep(0.02, 0.14, z);
      const fadeFar = 1 - smoothstep(0.75, 1.0, z);
      const depthAlpha = fadeNear * fadeFar;
      if (depthAlpha <= 0.01) continue;

      const sides = i % 3 === 0 ? 6 : i % 3 === 1 ? 8 : 12;
      const isStar = i % 2 === 1;
      const spin = phaseSec * (i % 2 === 0 ? 0.24 : -0.21) + i * 0.35;
      const color = pickPaletteSlot(palette, (i % 3) as 0 | 1 | 2);

      ctx.save();
      ctx.rotate(spin);
      ctx.beginPath();
      const vertexCount = isStar ? sides * 2 : sides;
      for (let v = 0; v <= vertexCount; v += 1) {
        const a = (v / vertexCount) * TAU;
        const rMod = isStar && v % 2 === 1 ? 0.72 - metrics.mid * 0.1 : 1;
        const px = Math.cos(a) * radius * rMod;
        const py = Math.sin(a) * radius * rMod;
        if (v === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Subtle stained-glass fill on closer layers ('source-over' keeps contrast deep)
      if (z < 0.45) {
        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = hsla(color, depthAlpha * 0.045 * alphaGain, hueDrift + i * 7, -6);
        ctx.fill();
      }

      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = (1.1 + (1 - z) * 2.2) * (1 + effectiveBeat * 0.3);
      ctx.strokeStyle = hsla(color, depthAlpha * (0.38 + metrics.energy * 0.32) * alphaGain, hueDrift + i * 7, 12);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Beat-triggered expanding shockwave rings (thin luminous highlights in 'lighter')
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      const progress = clamp01(wave.age / wave.duration);
      const eased = 1 - Math.pow(1 - progress, 2.6);
      const ringR = minDim * (0.06 + eased * 0.78);
      const ringAlpha = (1 - progress) * wave.strength * 0.56 * alphaGain;
      const color = pickPaletteSlot(palette, wave.hueSlot);

      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.lineWidth = 2.4 * (1 - progress) + 0.7;
      ctx.strokeStyle = hsla(color, ringAlpha, hueDrift + 12, 20);
      ctx.stroke();

      // Chromatic echo ring
      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.96, 0, TAU);
      ctx.lineWidth = 1.1 * (1 - progress) + 0.4;
      ctx.strokeStyle = hsla(palette.secondary, ringAlpha * 0.48, hueDrift - 16, 24);
      ctx.stroke();
    }

    // 4. Radiant prism vanishing-point core (obsidian backing + jewel 'screen' glow)
    const coreR = minDim * (0.075 + metrics.bass * 0.04 * intensity + effectiveBeat * 0.03);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 1.15, 0, TAU);
    ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, 0.72)`;
    ctx.fill();

    ctx.globalCompositeOperation = 'screen';
    const coreGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      coreR * 2.2,
      [
        [0, hsla(palette.tertiary, (0.54 + effectiveBeat * 0.2) * alphaGain, hueDrift, 18)],
        [0.42, hsla(palette.primary, (0.34 + metrics.mid * 0.16) * alphaGain, hueDrift, 4)],
        [1, hsla(palette.secondary, 0, hueDrift)],
      ],
      hsla(palette.primary, 0.35 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 2.2, 0, TAU);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.restore();
  }

  /**
   * Mode 4: Harmonic Particle Nebula with ~88 orbiting glowing particles, energy filaments & pulsing core
   */
  private renderNebulaScene(rc: SceneRenderContext): void {
    const {
      ctx,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      kickPulse,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      timeSec,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp01(alpha);
    ctx.globalCompositeOperation = 'screen';

    // 1. Soft rotating nebular plasma clouds ('screen' with deep jewel saturation)
    for (let c = 0; c < 4; c += 1) {
      const orbitA = phaseSec * (0.18 + c * 0.05) * (c % 2 === 0 ? 1 : -1) + (c * TAU) / 4;
      const dist = minDim * (0.15 + 0.06 * Math.sin(timeSec * 0.6 + c) + metrics.bass * 0.06);
      const px = Math.cos(orbitA) * dist;
      const py = Math.sin(orbitA) * dist * 0.78;
      const cloudR = minDim * (0.21 + metrics.bass * 0.08 * intensity + effectiveBeat * 0.035);
      const color = pickPaletteSlot(palette, (c % 3) as 0 | 1 | 2);

      const cloudGrad = createSafeRadialGradient(
        ctx,
        px,
        py,
        0,
        px,
        py,
        cloudR,
        [
          [0, hsla(color, (0.1 + metrics.energy * 0.08) * alphaGain, hueDrift + c * 14, -2, 8)],
          [0.55, hsla(color, (0.045 + metrics.mid * 0.04) * alphaGain, hueDrift + c * 14, -10)],
          [1, hsla(color, 0, hueDrift)],
        ],
        hsla(color, 0.08 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(px, py, cloudR, 0, TAU);
      ctx.fillStyle = cloudGrad;
      ctx.fill();
    }

    // 2. Compute particle positions along harmonic swirling orbits
    const count = this.particles.length;
    const expansion = 1 + metrics.bass * 0.24 * intensity + effectiveBeat * 0.16 * intensity + kickPulse * 0.2 * intensity;
    const swirlWarp = metrics.mid * 0.65;

    for (let i = 0; i < count; i += 1) {
      const p = this.particles[i];
      const binVal = this.spectrum[p.bandIndex];
      const angle = p.angle + phaseSec * p.angularSpeed + Math.sin(phaseSec * 0.7 + p.phase) * swirlWarp;
      const r =
        minDim *
        p.baseRadius *
        expansion *
        (0.86 + binVal * 0.34 * intensity + 0.08 * Math.sin(phaseSec * 1.9 + p.phase));

      const tilt = p.phase * 0.25;
      const lx = Math.cos(angle) * r;
      const ly = Math.sin(angle) * r * p.orbitRatio;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      p.x = lx * cosT - ly * sinT;
      p.y = lx * sinT + ly * cosT;
    }

    // 3. Energy filaments connecting nearby orbiting particles (O(N) bounded neighbor check)
    const maxLinkDist = minDim * (0.145 + metrics.mid * 0.04);
    const maxLinkDistSq = maxLinkDist * maxLinkDist;
    const filamentStride = 7;

    for (let i = 0; i < count; i += 1) {
      const a = this.particles[i];
      for (let offset = 1; offset <= filamentStride; offset += 1) {
        const b = this.particles[(i + offset) % count];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distSq = dx * dx + dy * dy;
        if (distSq > 0.001 && distSq < maxLinkDistSq) {
          const proximity = 1 - Math.sqrt(distSq) / maxLinkDist;
          const color = pickPaletteSlot(palette, a.hueSlot);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.lineWidth = 0.6 + proximity * 1.15;
          ctx.strokeStyle = hsla(
            color,
            proximity * (0.18 + metrics.mid * 0.22 + metrics.treble * 0.16) * alphaGain,
            hueDrift + i * 2,
            12,
          );
          ctx.stroke();
        }
      }
    }

    // 4. Draw luminous particles with soft 'screen' halos + pinpoint star cores
    for (let i = 0; i < count; i += 1) {
      const p = this.particles[i];
      const binVal = this.spectrum[p.bandIndex];
      const color = pickPaletteSlot(palette, p.hueSlot);
      const radius = p.size * p.zDepth * (0.85 + binVal * 0.78 * intensity + effectiveBeat * 0.34);
      const glowR = radius * 3.1;

      const glowGrad = createSafeRadialGradient(
        ctx,
        p.x,
        p.y,
        0,
        p.x,
        p.y,
        glowR,
        [
          [0, hsla(color, (0.58 + metrics.treble * 0.18) * p.zDepth * alphaGain, hueDrift, 20)],
          [0.45, hsla(color, (0.2 + binVal * 0.18) * p.zDepth * alphaGain, hueDrift, 4)],
          [1, hsla(color, 0, hueDrift)],
        ],
        hsla(color, 0.36 * alphaGain, hueDrift),
      );

      ctx.beginPath();
      ctx.arc(p.x, p.y, glowR, 0, TAU);
      ctx.fillStyle = glowGrad;
      ctx.fill();
    }

    // 5. Pulsing harmonic core (obsidian heart + jewel 'screen' aura + crisp 'lighter' orbital rings)
    const coreR = minDim * (0.072 + metrics.bass * 0.042 * intensity + effectiveBeat * 0.034 * intensity);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 1.2, 0, TAU);
    ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, 0.72)`;
    ctx.fill();

    ctx.globalCompositeOperation = 'screen';
    const coreGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      coreR * 2.5,
      [
        [0, hsla(palette.tertiary, (0.58 + effectiveBeat * 0.18) * alphaGain, hueDrift, 20)],
        [0.36, hsla(palette.primary, (0.38 + metrics.energy * 0.2) * alphaGain, hueDrift + 8, 6)],
        [0.72, hsla(palette.secondary, (0.14 + metrics.mid * 0.12) * alphaGain, hueDrift - 8, -4)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.primary, 0.38 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 2.5, 0, TAU);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    // Two tilted orbital energy rings around the core
    ctx.globalCompositeOperation = 'lighter';
    for (let ring = 0; ring < 2; ring += 1) {
      ctx.save();
      ctx.rotate(phaseSec * (ring === 0 ? 0.55 : -0.42) + ring * 1.1);
      ctx.scale(1, 0.42 + metrics.mid * 0.14);
      ctx.beginPath();
      ctx.arc(0, 0, coreR * (1.55 + ring * 0.52), 0, TAU);
      ctx.lineWidth = 1.2 + effectiveBeat * 1.1;
      const ringColor = ring === 0 ? palette.secondary : palette.tertiary;
      ctx.strokeStyle = hsla(ringColor, (0.36 + metrics.treble * 0.26) * alphaGain, hueDrift + ring * 16, 18);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Mode 5: Synthwave Horizon — twilight starry sky, sliced retro sunset sun,
   * twin FFT-reactive neon mountain silhouettes, and an infinite perspective laser grid
   */
  private renderSynthwaveScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      minDim,
      metrics,
      effectiveBeat,
      kickPulse,
      intensity,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      effectiveDt,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;
    const horizonY = height * 0.54;
    const sunR = minDim * (0.21 + metrics.bass * 0.036 * intensity + effectiveBeat * 0.022 * intensity + kickPulse * 0.03 * intensity);
    const sunCy = horizonY - sunR * 0.08;

    // Advance perspective grid scroll (surges cleanly on bass & beat)
    const gridSpeed = 0.48 + metrics.bass * 1.35 * intensity + effectiveBeat * 0.85 * intensity + kickPulse * 1.15 * intensity;
    this.synthGridScroll = (this.synthGridScroll + effectiveDt * gridSpeed) % 1;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Deep twilight indigo/magenta sky wash above the horizon ('source-over' + 'screen' haze)
    ctx.globalCompositeOperation = 'source-over';
    const skyGrad = createSafeLinearGradient(
      ctx,
      0,
      0,
      0,
      horizonY,
      [
        [0, hsla(palette.primary, 0.22 * alphaGain, hueDrift - 8, -38, 6)],
        [0.52, hsla(palette.primary, 0.26 * alphaGain, hueDrift + 12, -26, 10)],
        [0.86, hsla(palette.tertiary, (0.28 + metrics.energy * 0.1) * alphaGain, hueDrift + 6, -14, 12)],
        [1, hsla(palette.tertiary, (0.36 + effectiveBeat * 0.12) * alphaGain, hueDrift - 10, -4, 14)],
      ],
      hsla(palette.primary, 0.24 * alphaGain, hueDrift, -26),
    );
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // Subtle atmospheric horizon glow haze behind the sun ('screen')
    ctx.globalCompositeOperation = 'screen';
    const hazeR = Math.max(width * 0.52, sunR * 2.5);
    const hazeGrad = createSafeRadialGradient(
      ctx,
      cx,
      horizonY,
      sunR * 0.2,
      cx,
      horizonY,
      hazeR,
      [
        [0, hsla(palette.tertiary, (0.3 + metrics.bass * 0.14 + effectiveBeat * 0.1) * alphaGain, hueDrift + 8, 8, 12)],
        [0.42, hsla(palette.primary, (0.16 + metrics.mid * 0.08) * alphaGain, hueDrift - 10, -4, 8)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.tertiary, 0.18 * alphaGain, hueDrift),
    );
    ctx.fillStyle = hazeGrad;
    ctx.fillRect(0, 0, width, horizonY + height * 0.08);

    // 2. Twinkling high-altitude stars above the horizon
    for (let i = 0; i < this.synthStars.length; i += 1) {
      const star = this.synthStars[i];
      const sx = star.x * width;
      const sy = star.y * height;
      const twinkle = 0.42 + 0.58 * Math.sin(timeSec * star.twinkleSpeed + star.phase);
      const starBright = clamp01(twinkle * (0.65 + metrics.treble * 0.55));
      const color = pickPaletteSlot(palette, star.hueSlot);
      const sr = star.size * (0.75 + starBright * 0.65);

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.arc(sx, sy, sr * 1.45, 0, TAU);
      ctx.fillStyle = hsla(color, starBright * 0.48 * alphaGain, hueDrift + i * 3, 24);
      ctx.fill();

      // Crisp 1px starlight sparkle cross on brighter high-altitude stars ('lighter' stroke only)
      if (starBright > 0.62 && i % 2 === 0) {
        const arm = sr * (2.4 + metrics.treble * 1.6);
        ctx.globalCompositeOperation = 'lighter';
        ctx.beginPath();
        ctx.moveTo(sx - arm, sy);
        ctx.lineTo(sx + arm, sy);
        ctx.moveTo(sx, sy - arm);
        ctx.lineTo(sx, sy + arm);
        ctx.lineWidth = 0.75;
        ctx.strokeStyle = hsla(color, starBright * 0.46 * alphaGain, hueDrift + 12, 28);
        ctx.stroke();
      }
    }

    // 3. Large glowing sliced retro sunset sun centered on the horizon (~54% height)
    // Outer solar corona ('screen')
    ctx.globalCompositeOperation = 'screen';
    const coronaGrad = createSafeRadialGradient(
      ctx,
      cx,
      sunCy,
      sunR * 0.72,
      cx,
      sunCy,
      sunR * 1.95,
      [
        [0, hsla(palette.tertiary, (0.34 + metrics.bass * 0.16) * alphaGain, hueDrift - 18, 12, 12)],
        [0.48, hsla(palette.tertiary, (0.14 + effectiveBeat * 0.08) * alphaGain, hueDrift + 4, 2, 10)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.tertiary, 0.2 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(cx, sunCy, sunR * 1.95, 0, TAU);
    ctx.fillStyle = coronaGrad;
    ctx.fill();

    // Rich vertical retro-sunset gradient (warm amber-gold top -> neon rose-magenta bottom)
    const sunGrad = createSafeLinearGradient(
      ctx,
      cx,
      sunCy - sunR,
      cx,
      horizonY,
      [
        [0, `hsla(${Math.round(wrapHue(42 + hueDrift * 0.35))}, 96%, 68%, ${(0.92 * alphaGain).toFixed(3)})`],
        [0.38, hsla(palette.tertiary, 0.88 * alphaGain, hueDrift - 16, 10, 14)],
        [0.74, hsla(palette.tertiary, 0.84 * alphaGain, hueDrift + 8, -2, 14)],
        [1, hsla(palette.primary, 0.8 * alphaGain, hueDrift + 18, -8, 12)],
      ],
      hsla(palette.tertiary, 0.82 * alphaGain, hueDrift),
    );

    // Draw top solid dome of sun (above scanline split) via exact circular arc
    const splitStartY = sunCy + sunR * 0.04;
    const domeCos = clamp((splitStartY - sunCy) / Math.max(1, sunR), -1, 1);
    const domeAngle = Math.asin(domeCos);

    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(cx, sunCy, sunR, Math.PI - domeAngle, TAU + domeAngle, false);
    ctx.closePath();
    ctx.fillStyle = sunGrad;
    ctx.fill();

    // Draw 7 crisp horizontal scanline slices between splitStartY and horizonY using exact chord geometry
    const sliceCount = 7;
    const slicedSpan = Math.max(1, horizonY - splitStartY);
    const shimmerShift = Math.sin(phaseSec * 1.4) * 0.015;
    for (let s = 0; s < sliceCount; s += 1) {
      const t0 = s / sliceCount;
      const t1 = (s + 1) / sliceCount;
      // Progressive scanline gap widens smoothly toward the horizon
      const gapFraction = clamp(0.16 + t0 * 0.42 + shimmerShift, 0.14, 0.64);
      const yTop = splitStartY + t0 * slicedSpan;
      const yBot = Math.min(horizonY, splitStartY + (t0 + (t1 - t0) * (1 - gapFraction)) * slicedSpan);
      if (yBot <= yTop + 0.5) continue;

      const dyTop = yTop - sunCy;
      const dyBot = yBot - sunCy;
      if (Math.abs(dyTop) >= sunR) continue;
      const halfTop = Math.sqrt(Math.max(0, sunR * sunR - dyTop * dyTop));
      const halfBot = Math.abs(dyBot) >= sunR ? 0 : Math.sqrt(Math.max(0, sunR * sunR - dyBot * dyBot));

      ctx.beginPath();
      ctx.moveTo(cx - halfTop, yTop);
      ctx.lineTo(cx + halfTop, yTop);
      ctx.lineTo(cx + halfBot, yBot);
      ctx.lineTo(cx - halfBot, yBot);
      ctx.closePath();
      ctx.fillStyle = sunGrad;
      ctx.fill();
    }

    // Crisp luminous rim on the upper sun arc ('lighter' thin stroke)
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(cx, sunCy, sunR, Math.PI - domeAngle, TAU + domeAngle, false);
    ctx.lineWidth = 1.2 + effectiveBeat * 0.8;
    ctx.strokeStyle = hsla(palette.tertiary, (0.36 + metrics.treble * 0.22) * alphaGain, hueDrift - 14, 22);
    ctx.stroke();

    // 4. Twin layered FFT-reactive mountain silhouettes rising along the horizon
    const drawMountainLayer = (
      segments: number,
      maxPeakHeight: number,
      seedOffset: number,
      bandOffset: number,
      fillColor: string,
      ridgeColor: HslColor,
      ridgeHueShift: number,
      ridgeWidth: number,
    ): void => {
      const ptsX: number[] = [];
      const ptsY: number[] = [];

      for (let i = 0; i <= segments; i += 1) {
        const u = i / segments;
        const x = u * width;
        // Central valley dips near cx so the retro sun shines dramatically between twin ranges
        const distFromCenter = Math.abs(u - 0.5) * 2; // 0 at center, 1 at edges
        const valleyEnvelope = 0.12 + 0.88 * Math.pow(distFromCenter, 1.35);
        const ridgeNoise =
          0.42 +
          0.32 * Math.sin(u * 13.7 + seedOffset) +
          0.26 * Math.abs(Math.cos(u * 27.3 - seedOffset * 1.6));
        const binIdx = (bandOffset + Math.floor(distFromCenter * 22)) % SPECTRUM_BANDS;
        const binEnergy = this.spectrum[binIdx];
        const peakH =
          maxPeakHeight *
          valleyEnvelope *
          (ridgeNoise * 0.68 + binEnergy * (0.65 * intensity) + effectiveBeat * 0.14);

        ptsX.push(x);
        ptsY.push(horizonY - Math.max(2, peakH));
      }

      // Silhouette body ('source-over' deep obsidian contrast)
      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 1);
      for (let i = 0; i <= segments; i += 1) {
        ctx.lineTo(ptsX[i], ptsY[i]);
      }
      ctx.lineTo(width, horizonY + 1);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();

      // Neon ridge highlight ('lighter' crisp 1-2px stroke)
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(ptsX[0], ptsY[0]);
      for (let i = 1; i <= segments; i += 1) {
        ctx.lineTo(ptsX[i], ptsY[i]);
      }
      ctx.lineWidth = ridgeWidth;
      ctx.strokeStyle = hsla(ridgeColor, (0.44 + metrics.mid * 0.28 + effectiveBeat * 0.18) * alphaGain, ridgeHueShift, 18);
      ctx.stroke();
    };

    // Far mountain range (softer indigo twilight ridge)
    drawMountainLayer(
      28,
      height * 0.22,
      1.7,
      14,
      hsla(palette.primary, 0.72, hueDrift - 6, -42, -10),
      palette.primary,
      hueDrift + 12,
      1.0 + metrics.mid * 0.6,
    );

    // Near mountain range (crisp obsidian peaks with bright neon cyan/magenta ridge)
    drawMountainLayer(
      34,
      height * 0.17,
      4.3,
      2,
      `rgba(${OBSIDIAN_BG_RGB}, 0.94)`,
      palette.secondary,
      hueDrift - 8,
      1.35 + effectiveBeat * 0.85,
    );

    // 5. Infinite perspective laser grid below the horizon
    const groundH = Math.max(1, height - horizonY);
    ctx.globalCompositeOperation = 'source-over';
    const groundGrad = createSafeLinearGradient(
      ctx,
      0,
      horizonY,
      0,
      height,
      [
        [0, hsla(palette.primary, 0.24 * alphaGain, hueDrift + 8, -36, 8)],
        [0.24, `rgba(${OBSIDIAN_BG_RGB}, 0.92)`],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0.98)`],
      ],
      `rgba(${OBSIDIAN_BG_RGB}, 0.94)`,
    );
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, horizonY, width, groundH);

    // Central sunset reflection glow on the grid floor ('screen')
    ctx.globalCompositeOperation = 'screen';
    const floorGlow = createSafeRadialGradient(
      ctx,
      cx,
      horizonY,
      0,
      cx,
      horizonY + groundH * 0.25,
      Math.max(width * 0.36, sunR * 1.8),
      [
        [0, hsla(palette.tertiary, (0.24 + metrics.bass * 0.12) * alphaGain, hueDrift - 8, 6, 12)],
        [0.5, hsla(palette.secondary, (0.1 + metrics.mid * 0.08) * alphaGain, hueDrift + 10, -4)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.tertiary, 0.12 * alphaGain, hueDrift),
    );
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, horizonY, width, groundH);

    // Perspective vertical laser rails radiating from vanishing point (cx, horizonY)
    const railHalfCount = 8;
    const gridSway = Math.sin(phaseSec * 0.35) * width * 0.025 * (0.4 + metrics.mid * 0.6);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = -railHalfCount; i <= railHalfCount; i += 1) {
      const spread = i / railHalfCount;
      const topX = cx + spread * width * 0.06 + gridSway * 0.2;
      const botX = cx + spread * width * 1.48 + gridSway;
      const edgeFade = 1 - Math.abs(spread) * 0.38;

      ctx.beginPath();
      ctx.moveTo(topX, horizonY);
      ctx.lineTo(botX, height);
      ctx.lineWidth = (0.85 + (1 - Math.abs(spread) * 0.45) * 0.85) * (1 + effectiveBeat * 0.25);
      ctx.strokeStyle = hsla(
        i === 0 ? palette.tertiary : palette.secondary,
        (0.24 + metrics.energy * 0.24 + effectiveBeat * 0.14) * edgeFade * alphaGain,
        hueDrift + i * 3,
        14,
      );
      ctx.stroke();
    }

    // Scrolling horizontal perspective depth lines rushing toward the viewer
    const horizLines = 14;
    for (let i = 0; i < horizLines; i += 1) {
      const z = (i + this.synthGridScroll) / horizLines;
      const p = Math.pow(z, 2.35);
      const y = horizonY + p * groundH;
      const depthAlpha = smoothstep(0.02, 0.22, z) * (0.22 + p * 0.48 + effectiveBeat * 0.18);
      const color = i % 3 === 0 ? palette.tertiary : palette.secondary;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.lineWidth = 0.7 + p * 1.45 + effectiveBeat * 0.35;
      ctx.strokeStyle = hsla(color, depthAlpha * alphaGain, hueDrift - z * 14, 16);
      ctx.stroke();
    }

    // Crisp neon horizon laser line
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.lineWidth = 1.6 + effectiveBeat * 1.1;
    ctx.strokeStyle = hsla(palette.tertiary, (0.58 + metrics.bass * 0.25) * alphaGain, hueDrift, 22);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Mode 6: Liquid Plasma / Liquid Ink — iridescent metaball blobs, deformed harmonic
   * organic Bezier contours, flowing caustic ribbons, and glossy glass sheen rings
   */
  private renderFluidScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      maxDim,
      metrics,
      effectiveBeat,
      intensity,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;
    const chromaShift = hueDrift + metrics.mid * 24 - metrics.treble * 16;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Subtle iridescent dual-pole liquid backdrop ('screen')
    ctx.globalCompositeOperation = 'screen';
    const washX = cx + Math.cos(phaseSec * 0.28) * width * 0.18;
    const washY = cy + Math.sin(phaseSec * 0.22) * height * 0.16;
    const washGrad = createSafeRadialGradient(
      ctx,
      washX,
      washY,
      0,
      washX,
      washY,
      maxDim * 0.62,
      [
        [0, hsla(palette.primary, (0.1 + metrics.mid * 0.08) * alphaGain, chromaShift, -6, 10)],
        [0.52, hsla(palette.secondary, (0.06 + metrics.treble * 0.06) * alphaGain, chromaShift + 22, -12, 8)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.08 * alphaGain, chromaShift),
    );
    ctx.fillStyle = washGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Flowing liquid-silk caustic ribbons weaving across the viewport (3 organic streams)
    const ribbonCount = 3;
    const ribbonSegs = 20;
    for (let r = 0; r < ribbonCount; r += 1) {
      const color = pickPaletteSlot(palette, (r % 3) as 0 | 1 | 2);
      const baseY = height * (0.26 + r * 0.24);
      const thickness = minDim * (0.065 + metrics.bass * 0.04 * intensity);
      const rx: number[] = [];
      const ryTop: number[] = [];
      const ryBot: number[] = [];

      for (let s = 0; s <= ribbonSegs; s += 1) {
        const u = s / ribbonSegs;
        const x = -width * 0.05 + u * width * 1.1;
        const binVal = this.spectrum[(r * 12 + s * 2) % SPECTRUM_BANDS];
        const swell =
          Math.sin(u * 4.4 + phaseSec * (0.55 + r * 0.18) + r * 2.1) * height * (0.08 + metrics.mid * 0.06) +
          Math.cos(u * 7.8 - phaseSec * 0.8 + r) * height * (0.03 + metrics.treble * 0.03);
        const yCenter = baseY + swell;
        const localHalf = thickness * (0.55 + 0.45 * Math.sin(u * Math.PI + r) + binVal * 0.42);
        rx.push(x);
        ryTop.push(yCenter - localHalf);
        ryBot.push(yCenter + localHalf);
      }

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(rx[0], ryTop[0]);
      for (let s = 1; s < ribbonSegs; s += 1) {
        const mx = (rx[s] + rx[s + 1]) * 0.5;
        const my = (ryTop[s] + ryTop[s + 1]) * 0.5;
        ctx.quadraticCurveTo(rx[s], ryTop[s], mx, my);
      }
      ctx.lineTo(rx[ribbonSegs], ryTop[ribbonSegs]);
      ctx.lineTo(rx[ribbonSegs], ryBot[ribbonSegs]);
      for (let s = ribbonSegs - 1; s >= 1; s -= 1) {
        const mx = (rx[s] + rx[s - 1]) * 0.5;
        const my = (ryBot[s] + ryBot[s - 1]) * 0.5;
        ctx.quadraticCurveTo(rx[s], ryBot[s], mx, my);
      }
      ctx.lineTo(rx[0], ryBot[0]);
      ctx.closePath();

      const ribGrad = createSafeLinearGradient(
        ctx,
        0,
        baseY - thickness * 1.6,
        0,
        baseY + thickness * 1.6,
        [
          [0, hsla(color, 0, chromaShift + r * 18)],
          [0.5, hsla(color, (0.1 + metrics.energy * 0.07) * alphaGain, chromaShift + r * 18, -4, 12)],
          [1, hsla(color, 0, chromaShift + r * 18)],
        ],
        hsla(color, 0.09 * alphaGain, chromaShift),
      );
      ctx.fillStyle = ribGrad;
      ctx.fill();
    }

    // 3. Twelve iridescent liquid-ink metaball blobs with deformed harmonic organic Bezier contours
    const pulseScale = 1 + metrics.bass * 0.24 * intensity + effectiveBeat * 0.16 * intensity;
    const lobeCount = 8;

    for (let i = 0; i < this.fluidBlobs.length; i += 1) {
      const blob = this.fluidBlobs[i];
      const binVal = this.spectrum[blob.bandIndex];
      const bx =
        (blob.baseX +
          Math.sin(phaseSec * blob.freqX + blob.phase) * blob.orbitRx +
          Math.cos(timeSec * 0.31 + blob.wobblePhase) * 0.04) *
        width;
      const by =
        (blob.baseY +
          Math.cos(phaseSec * blob.freqY + blob.phase * 1.2) * blob.orbitRy +
          Math.sin(timeSec * 0.27 - blob.wobblePhase) * 0.04) *
        height;

      const baseR = minDim * blob.radiusScale * pulseScale * (0.86 + binVal * 0.32 * intensity);
      const colorA = pickPaletteSlot(palette, blob.hueSlot);
      const colorB = pickPaletteSlot(palette, ((blob.hueSlot + 1) % 3) as 0 | 1 | 2);
      const blobHue = chromaShift + i * 11;

      // 3a. Soft multi-stop iridescent metaball aura ('screen' — zero white blowout)
      ctx.globalCompositeOperation = 'screen';
      const auraGrad = createSafeRadialGradient(
        ctx,
        bx - baseR * 0.18,
        by - baseR * 0.18,
        baseR * 0.08,
        bx,
        by,
        baseR * 1.55,
        [
          [0, hsla(colorA, (0.24 + metrics.mid * 0.12) * alphaGain, blobHue + 14, 10, 12)],
          [0.42, hsla(colorB, (0.16 + binVal * 0.1) * alphaGain, blobHue - 10, -2, 10)],
          [0.78, hsla(colorA, (0.07 + metrics.bass * 0.05) * alphaGain, blobHue, -14, 6)],
          [1, hsla(colorA, 0, blobHue)],
        ],
        hsla(colorA, 0.14 * alphaGain, blobHue),
      );
      ctx.beginPath();
      ctx.arc(bx, by, baseR * 1.55, 0, TAU);
      ctx.fillStyle = auraGrad;
      ctx.fill();

      // 3b. Deformed harmonic organic Bezier contour (liquid-ink body)
      const ptsX: number[] = [];
      const ptsY: number[] = [];
      for (let k = 0; k < lobeCount; k += 1) {
        const ang = (k / lobeCount) * TAU + phaseSec * (i % 2 === 0 ? 0.22 : -0.19);
        const harmonic =
          1 +
          0.14 * Math.sin(ang * 3 + phaseSec * 1.55 + blob.wobblePhase) +
          0.09 * Math.cos(ang * 5 - phaseSec * 1.15 + blob.phase) +
          binVal * 0.12 * Math.sin(ang * 2 - timeSec * 2.1);
        const rr = baseR * 0.88 * harmonic;
        ptsX.push(bx + Math.cos(ang) * rr);
        ptsY.push(by + Math.sin(ang) * rr);
      }

      ctx.beginPath();
      const startMx = (ptsX[lobeCount - 1] + ptsX[0]) * 0.5;
      const startMy = (ptsY[lobeCount - 1] + ptsY[0]) * 0.5;
      ctx.moveTo(startMx, startMy);
      for (let k = 0; k < lobeCount; k += 1) {
        const next = (k + 1) % lobeCount;
        const mx = (ptsX[k] + ptsX[next]) * 0.5;
        const my = (ptsY[k] + ptsY[next]) * 0.5;
        ctx.quadraticCurveTo(ptsX[k], ptsY[k], mx, my);
      }
      ctx.closePath();

      // Alternating 'source-over' deep ink and 'screen' luminous silk creates rich liquid depth
      ctx.globalCompositeOperation = i % 3 === 0 ? 'source-over' : 'screen';
      const inkGrad = createSafeRadialGradient(
        ctx,
        bx - baseR * 0.26,
        by - baseR * 0.24,
        baseR * 0.05,
        bx,
        by,
        baseR * 1.08,
        [
          [0, hsla(colorB, (0.3 + effectiveBeat * 0.12) * alphaGain, blobHue + 18, 12, 12)],
          [0.58, hsla(colorA, (0.2 + metrics.energy * 0.1) * alphaGain, blobHue - 6, -6, 10)],
          [1, hsla(colorA, 0.06 * alphaGain, blobHue - 18, -16)],
        ],
        hsla(colorA, 0.2 * alphaGain, blobHue),
      );
      ctx.fillStyle = inkGrad;
      ctx.fill();

      // Iridescent glass membrane edge ('lighter' thin 1px stroke)
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineWidth = 0.9 + metrics.treble * 0.75 + effectiveBeat * 0.45;
      ctx.strokeStyle = hsla(colorB, (0.24 + metrics.treble * 0.24) * alphaGain, blobHue + 22, 20);
      ctx.stroke();

      // 3c. Translucent glass sheen highlight arc inside larger blobs
      if (i % 2 === 0) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(-0.6 + Math.sin(phaseSec * 0.4 + blob.phase) * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, baseR * 0.58, -Math.PI * 0.78, -Math.PI * 0.28);
        ctx.lineWidth = 1.15 + metrics.treble * 0.7;
        ctx.strokeStyle = hsla(colorB, (0.28 + metrics.treble * 0.22) * alphaGain, blobHue + 28, 28);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 4. Beat-triggered organic fluid ripples expanding outward ('lighter' thin strokes)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      const progress = clamp01(wave.age / wave.duration);
      const eased = 1 - Math.pow(1 - progress, 2.3);
      const ringR = minDim * (0.08 + eased * 0.62);
      const ringAlpha = (1 - progress) * wave.strength * 0.44 * alphaGain;
      const color = pickPaletteSlot(palette, wave.hueSlot);

      const segs = 28;
      ctx.beginPath();
      for (let s = 0; s <= segs; s += 1) {
        const ang = (s / segs) * TAU;
        const wobble = 1 + 0.055 * Math.sin(ang * 4 + phaseSec * 2.2 + i) * (1 - progress * 0.5);
        const px = cx + Math.cos(ang) * ringR * wobble;
        const py = cy + Math.sin(ang) * ringR * wobble * 0.88;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.lineWidth = 1.6 * (1 - progress) + 0.65;
      ctx.strokeStyle = hsla(color, ringAlpha, chromaShift + 16, 22);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Mode 7: Harmonic Waves / Oscilloscope — 7 layered 3D-feel silk waveforms & spectral ribbons
   * driven by real FFT bin slices (sub-bass -> treble), soft water-mirror reflection underneath,
   * and glowing frequency nodes dancing on wave peaks
   */
  private renderWaveScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      minDim,
      metrics,
      effectiveBeat,
      intensity,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;
    const waterlineY = height * 0.48;
    const strandCount = 7;
    const segments = 44;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Subtle deep water-basin ambient glow around waterline ('screen')
    ctx.globalCompositeOperation = 'screen';
    const centerAura = createSafeRadialGradient(
      ctx,
      cx,
      waterlineY,
      0,
      cx,
      waterlineY,
      width * 0.54,
      [
        [0, hsla(palette.primary, (0.12 + metrics.energy * 0.08) * alphaGain, hueDrift, -6, 10)],
        [0.5, hsla(palette.secondary, (0.06 + metrics.mid * 0.05) * alphaGain, hueDrift + 12, -14)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.08 * alphaGain, hueDrift),
    );
    ctx.fillStyle = centerAura;
    ctx.fillRect(0, 0, width, height);

    // Subtle dark water-mirror depth sheen below waterline ('source-over')
    ctx.globalCompositeOperation = 'source-over';
    const waterBg = createSafeLinearGradient(
      ctx,
      0,
      waterlineY,
      0,
      height,
      [
        [0, hsla(palette.primary, 0.08 * alphaGain, hueDrift, -34)],
        [0.35, `rgba(${OBSIDIAN_BG_RGB}, 0.36)`],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0.72)`],
      ],
      `rgba(${OBSIDIAN_BG_RGB}, 0.45)`,
    );
    ctx.fillStyle = waterBg;
    ctx.fillRect(0, waterlineY, width, height - waterlineY);

    // 2. Seven layered 3D-feel harmonic waveforms (sub-bass -> bass -> mid -> treble)
    for (let strand = 0; strand < strandCount; strand += 1) {
      const depth = strand / (strandCount - 1); // 0 = farthest back (sub-bass), 1 = foreground (treble)
      const sliceStart = Math.floor(depth * (SPECTRUM_BANDS - 8));
      const sliceLen = 8;
      const strandBaseY = waterlineY - (1 - depth) * height * 0.055;
      const colorA = pickPaletteSlot(palette, (strand % 3) as 0 | 1 | 2);
      const colorB = pickPaletteSlot(palette, ((strand + 1) % 3) as 0 | 1 | 2);
      const strandHue = hueDrift + strand * 11 - 18;

      const bandScale =
        strand <= 1
          ? 0.65 + metrics.bass * 0.95
          : strand <= 4
            ? 0.58 + metrics.mid * 0.95
            : 0.52 + metrics.treble * 1.05;
      const maxAmp = height * (0.165 - depth * 0.032) * (0.68 + intensity * 0.34);

      const xs: number[] = [];
      const ys: number[] = [];
      const refYs: number[] = [];

      for (let s = 0; s <= segments; s += 1) {
        const u = s / segments;
        const x = u * width;
        // Plucked-string edge envelope so strands taper smoothly at viewport sides
        const windowEnv = Math.pow(Math.sin(u * Math.PI), 0.76);

        let disp: number;
        if (metrics.isLiveFft) {
          // Real FFT bin slice sampling mirrored symmetrically around center for sculptural balance
          const symU = 1 - Math.abs(u * 2 - 1);
          const fIdx = sliceStart + symU * (sliceLen - 1);
          const idx0 = clamp(Math.floor(fIdx), 0, SPECTRUM_BANDS - 1);
          const idx1 = clamp(idx0 + 1, 0, SPECTRUM_BANDS - 1);
          const frac = fIdx - Math.floor(fIdx);
          const binVal = this.spectrum[idx0] * (1 - frac) + this.spectrum[idx1] * frac;

          const carrier =
            Math.sin(u * (5.2 + strand * 1.35) + phaseSec * (1.2 + strand * 0.34) + strand * 0.9) * 0.58 +
            Math.cos(u * (9.4 + strand * 1.9) - phaseSec * (1.55 + strand * 0.25)) * 0.42;
          disp = (binVal * (0.68 + carrier * 0.42) + effectiveBeat * 0.14 * (1 - depth * 0.5)) * maxAmp * windowEnv;
        } else {
          // Organic multi-harmonic wave synthesis in fallback / idle mode
          const h1 = Math.sin(u * (4.8 + strand * 1.25) + phaseSec * (1.05 + strand * 0.28) + strand * 1.15);
          const h2 = Math.sin(u * (8.6 + strand * 1.7) - phaseSec * (1.42 + strand * 0.22) + strand * 0.5) * 0.52;
          const h3 = Math.cos(u * (13.4 + strand * 2.1) + phaseSec * 0.88 - strand) * 0.26;
          const composite = (0.34 + 0.66 * Math.abs(h1 + h2 + h3) * 0.62) * bandScale;
          disp = composite * maxAmp * windowEnv;
        }

        const y = strandBaseY - disp;
        // Soft water-mirror reflection with gentle shimmering horizontal ripple
        const mirrorRipple = Math.sin(u * 22 + timeSec * 2.6 + strand * 1.3) * (1.8 + metrics.treble * 2.2);
        const refY = waterlineY + (waterlineY - y) * (0.48 + depth * 0.14) + mirrorRipple;

        xs.push(x);
        ys.push(y);
        refYs.push(refY);
      }

      // 2a. Translucent silk waveform ribbon fill ('screen' — zero white blowout)
      const ribbonGrad = createSafeLinearGradient(
        ctx,
        0,
        strandBaseY - maxAmp,
        0,
        waterlineY,
        [
          [0, hsla(colorA, (0.16 + depth * 0.12) * alphaGain, strandHue, 6, 12)],
          [0.62, hsla(colorB, (0.09 + depth * 0.06) * alphaGain, strandHue - 12, -6, 8)],
          [1, hsla(colorB, 0, strandHue)],
        ],
        hsla(colorA, 0.1 * alphaGain, strandHue),
      );

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(xs[0], waterlineY);
      ctx.lineTo(xs[0], ys[0]);
      for (let s = 1; s < segments; s += 1) {
        const mx = (xs[s] + xs[s + 1]) * 0.5;
        const my = (ys[s] + ys[s + 1]) * 0.5;
        ctx.quadraticCurveTo(xs[s], ys[s], mx, my);
      }
      ctx.lineTo(xs[segments], ys[segments]);
      ctx.lineTo(xs[segments], waterlineY);
      ctx.closePath();
      ctx.fillStyle = ribbonGrad;
      ctx.fill();

      // 2b. Soft water-mirror reflection fill below waterline ('screen', lower alpha for dreamy depth)
      const reflectGrad = createSafeLinearGradient(
        ctx,
        0,
        waterlineY,
        0,
        waterlineY + maxAmp * 0.72,
        [
          [0, hsla(colorB, (0.1 + depth * 0.06) * alphaGain, strandHue - 8, -4, 8)],
          [0.65, hsla(colorA, (0.045 + depth * 0.03) * alphaGain, strandHue, -14)],
          [1, hsla(colorA, 0, strandHue)],
        ],
        hsla(colorB, 0.06 * alphaGain, strandHue),
      );
      ctx.beginPath();
      ctx.moveTo(xs[0], waterlineY);
      for (let s = 1; s < segments; s += 1) {
        const mx = (xs[s] + xs[s + 1]) * 0.5;
        const my = (refYs[s] + refYs[s + 1]) * 0.5;
        ctx.quadraticCurveTo(xs[s], refYs[s], mx, my);
      }
      ctx.lineTo(xs[segments], refYs[segments]);
      ctx.lineTo(xs[segments], waterlineY);
      ctx.closePath();
      ctx.fillStyle = reflectGrad;
      ctx.fill();

      // Soft mirrored wave crest shimmer line ('screen' stroke)
      ctx.beginPath();
      ctx.moveTo(xs[0], refYs[0]);
      for (let s = 1; s < segments; s += 1) {
        const mx = (xs[s] + xs[s + 1]) * 0.5;
        const my = (refYs[s] + refYs[s + 1]) * 0.5;
        ctx.quadraticCurveTo(xs[s], refYs[s], mx, my);
      }
      ctx.lineTo(xs[segments], refYs[segments]);
      ctx.lineWidth = 0.9 + depth * 0.7;
      ctx.strokeStyle = hsla(colorB, (0.18 + depth * 0.14) * alphaGain, strandHue - 10, 6);
      ctx.stroke();

      // 2c. Crisp luminous oscilloscope waveform strand core ('lighter' thin stroke)
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(xs[0], ys[0]);
      for (let s = 1; s < segments; s += 1) {
        const mx = (xs[s] + xs[s + 1]) * 0.5;
        const my = (ys[s] + ys[s + 1]) * 0.5;
        ctx.quadraticCurveTo(xs[s], ys[s], mx, my);
      }
      ctx.lineTo(xs[segments], ys[segments]);
      ctx.lineWidth = 1.05 + depth * 1.15 + effectiveBeat * 0.45;
      ctx.strokeStyle = hsla(colorA, (0.28 + depth * 0.34 + metrics.energy * 0.16) * alphaGain, strandHue, 18);
      ctx.stroke();

      // 2d. Glowing frequency nodes dancing on prominent local wave peaks (up to 3 per strand)
      let nodesPlaced = 0;
      for (let s = 4; s < segments - 4 && nodesPlaced < 3; s += 2) {
        if (ys[s] < ys[s - 1] && ys[s] <= ys[s + 1] && waterlineY - ys[s] > maxAmp * 0.24) {
          const nx = xs[s];
          const ny = ys[s];
          const rNy = refYs[s];
          const nodeR = minDim * (0.009 + depth * 0.006 + metrics.treble * 0.005);

          // Soft halo glow in 'screen'
          ctx.globalCompositeOperation = 'screen';
          const nodeGrad = createSafeRadialGradient(
            ctx,
            nx,
            ny,
            0,
            nx,
            ny,
            nodeR * 3.4,
            [
              [0, hsla(colorA, (0.62 + effectiveBeat * 0.2) * alphaGain, strandHue + 10, 24)],
              [0.45, hsla(colorB, 0.24 * alphaGain, strandHue, 6)],
              [1, hsla(colorB, 0, strandHue)],
            ],
            hsla(colorA, 0.4 * alphaGain, strandHue),
          );
          ctx.beginPath();
          ctx.arc(nx, ny, nodeR * 3.4, 0, TAU);
          ctx.fillStyle = nodeGrad;
          ctx.fill();

          // Soft mirrored peak reflection glow in 'screen'
          ctx.beginPath();
          ctx.arc(nx, rNy, nodeR * 2.2, 0, TAU);
          ctx.fillStyle = hsla(colorB, 0.14 * alphaGain, strandHue, 8);
          ctx.fill();

          // Crisp luminous node ring in 'lighter' stroke
          ctx.globalCompositeOperation = 'lighter';
          ctx.beginPath();
          ctx.arc(nx, ny, nodeR * 0.85, 0, TAU);
          ctx.lineWidth = 1.1;
          ctx.strokeStyle = hsla(colorA, (0.56 + metrics.treble * 0.28) * alphaGain, strandHue + 14, 26);
          ctx.stroke();

          nodesPlaced += 1;
        }
      }
    }

    // 3. Delicate liquid-glass waterline horizon shimmer
    ctx.globalCompositeOperation = 'screen';
    const lineGrad = createSafeLinearGradient(
      ctx,
      0,
      waterlineY,
      width,
      waterlineY,
      [
        [0, hsla(palette.primary, 0, hueDrift)],
        [0.2, hsla(palette.secondary, (0.28 + metrics.mid * 0.2) * alphaGain, hueDrift, 12)],
        [0.5, hsla(palette.tertiary, (0.38 + effectiveBeat * 0.22) * alphaGain, hueDrift + 8, 18)],
        [0.8, hsla(palette.secondary, (0.28 + metrics.mid * 0.2) * alphaGain, hueDrift, 12)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.secondary, 0.26 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.moveTo(0, waterlineY);
    ctx.lineTo(width, waterlineY);
    ctx.lineWidth = 1.2 + effectiveBeat * 0.6;
    ctx.strokeStyle = lineGrad;
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Mode 8: Hyperspace Vortex — 7 twisted logarithmic spiral galaxy arms rotating around a
   * dark obsidian core, 90 warp-speed radial star streaks, and beat-triggered chromatic warp rings
   */
  private renderVortexScene(rc: SceneRenderContext): void {
    const {
      ctx,
      cx,
      cy,
      minDim,
      maxDim,
      metrics,
      effectiveBeat,
      kickPulse,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      effectiveDt,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;
    const vpX = cx + Math.sin(phaseSec * 0.41) * minDim * 0.036;
    const vpY = cy + Math.cos(phaseSec * 0.33) * minDim * 0.03;
    const coreR = minDim * (0.078 + metrics.bass * 0.022 * intensity + effectiveBeat * 0.016 + kickPulse * 0.024 * intensity);
    const maxArmR = maxDim * 0.76;

    ctx.save();
    ctx.translate(vpX, vpY);
    ctx.globalAlpha = clamp01(alpha);

    // 1. Deep spiral galaxy nebula backdrop glow ('screen')
    ctx.globalCompositeOperation = 'screen';
    const nebulaGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      coreR * 0.8,
      0,
      0,
      maxArmR * 0.85,
      [
        [0, hsla(palette.primary, (0.18 + metrics.energy * 0.1) * alphaGain, hueDrift, -4, 10)],
        [0.45, hsla(palette.secondary, (0.1 + metrics.mid * 0.08) * alphaGain, hueDrift + 14, -10, 8)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.1 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, maxArmR * 0.85, 0, TAU);
    ctx.fillStyle = nebulaGrad;
    ctx.fill();

    // 2. Seven twisted luminous logarithmic spiral arms
    const armCount = 7;
    const armSteps = 22;
    const armSpin = phaseSec * (0.46 + metrics.energy * 0.34);
    const twistAmount = 2.65 + metrics.mid * 0.85 + effectiveBeat * 0.22;

    for (let a = 0; a < armCount; a += 1) {
      const baseAngle = (a / armCount) * TAU + armSpin;
      const color = pickPaletteSlot(palette, (a % 3) as 0 | 1 | 2);
      const armHue = hueDrift + a * 12;

      const spineX: number[] = [];
      const spineY: number[] = [];
      const outerX: number[] = [];
      const outerY: number[] = [];
      const innerX: number[] = [];
      const innerY: number[] = [];

      for (let s = 0; s <= armSteps; s += 1) {
        const u = s / armSteps;
        // Logarithmic radial growth from event horizon outward
        const r = coreR * 0.92 * Math.pow(maxArmR / Math.max(1, coreR * 0.92), u);
        const binVal = this.spectrum[(a * 6 + s) % SPECTRUM_BANDS];
        const theta = baseAngle + u * twistAmount + Math.sin(phaseSec * 0.9 + u * 4 + a) * 0.08;
        const halfSpread = (0.04 + u * 0.16 + binVal * 0.055 * intensity) * (1 - u * 0.25);

        spineX.push(Math.cos(theta) * r);
        spineY.push(Math.sin(theta) * r);
        outerX.push(Math.cos(theta + halfSpread) * r);
        outerY.push(Math.sin(theta + halfSpread) * r);
        innerX.push(Math.cos(theta - halfSpread) * r);
        innerY.push(Math.sin(theta - halfSpread) * r);
      }

      // Tapered luminous spiral arm plasma ribbon ('screen' fill — never white-blown)
      const armGrad = createSafeRadialGradient(
        ctx,
        0,
        0,
        coreR,
        0,
        0,
        maxArmR,
        [
          [0, hsla(color, (0.06 + metrics.bass * 0.06) * alphaGain, armHue, -6, 10)],
          [0.36, hsla(color, (0.14 + metrics.mid * 0.1) * alphaGain, armHue + 10, 0, 12)],
          [0.75, hsla(color, (0.08 + metrics.treble * 0.06) * alphaGain, armHue - 8, -8)],
          [1, hsla(color, 0, armHue)],
        ],
        hsla(color, 0.1 * alphaGain, armHue),
      );

      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(outerX[0], outerY[0]);
      for (let s = 1; s <= armSteps; s += 1) {
        ctx.lineTo(outerX[s], outerY[s]);
      }
      for (let s = armSteps; s >= 0; s -= 1) {
        ctx.lineTo(innerX[s], innerY[s]);
      }
      ctx.closePath();
      ctx.fillStyle = armGrad;
      ctx.fill();

      // Crisp twisted spiral filament core ('lighter' thin stroke)
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(spineX[0], spineY[0]);
      for (let s = 1; s < armSteps; s += 1) {
        const mx = (spineX[s] + spineX[s + 1]) * 0.5;
        const my = (spineY[s] + spineY[s + 1]) * 0.5;
        ctx.quadraticCurveTo(spineX[s], spineY[s], mx, my);
      }
      ctx.lineTo(spineX[armSteps], spineY[armSteps]);
      ctx.lineWidth = 0.95 + metrics.treble * 0.9 + effectiveBeat * 0.55;
      ctx.strokeStyle = hsla(color, (0.24 + metrics.energy * 0.24 + effectiveBeat * 0.14) * alphaGain, armHue + 14, 18);
      ctx.stroke();
    }

    // 3. Ninety warp-speed radial star streaks accelerating outward on bass/energy
    const warpAccel = 0.42 + metrics.bass * 1.25 * intensity + metrics.energy * 0.65 * intensity + effectiveBeat * 0.9 * intensity + kickPulse * 1.2 * intensity;
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < this.vortexStars.length; i += 1) {
      const star = this.vortexStars[i];
      star.z -= effectiveDt * star.speed * warpAccel;
      if (star.z <= 0.03) {
        star.z = 0.98 - (0.03 - star.z) * 0.5;
        if (star.z < 0.2) star.z = 0.96;
        star.angle = (star.angle + 0.37) % TAU;
      }

      const z = clamp(star.z, 0.03, 1);
      const perspective = 1 / (0.12 + z * 1.68);
      const rHead = minDim * 0.085 * perspective;
      if (rHead < coreR * 0.85 || rHead > maxDim * 1.25) continue;

      const binVal = this.spectrum[star.bandIndex];
      const streakFrac = clamp(0.14 + (1 - z) * 0.24 * star.lengthScale + warpAccel * 0.06, 0.12, 0.46);
      const rTail = Math.max(coreR * 0.85, rHead * (1 - streakFrac));
      const swirlAngle = star.angle + phaseSec * 0.16 + (1 - z) * 0.38;
      const tailAngle = swirlAngle - 0.045 * (1 - z);

      const x0 = Math.cos(tailAngle) * rTail;
      const y0 = Math.sin(tailAngle) * rTail;
      const x1 = Math.cos(swirlAngle) * rHead;
      const y1 = Math.sin(swirlAngle) * rHead;

      const fadeNear = smoothstep(0.03, 0.12, z);
      const fadeFar = 1 - smoothstep(0.76, 1.0, z);
      const streakAlpha = fadeNear * fadeFar * (0.28 + (1 - z) * 0.48 + binVal * 0.22) * alphaGain;
      const color = pickPaletteSlot(palette, star.hueSlot);

      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.lineWidth = 0.75 + (1 - z) * 1.4 + effectiveBeat * 0.35;
      ctx.strokeStyle = hsla(color, streakAlpha, hueDrift + i * 2, 22);
      ctx.stroke();
    }

    // 4. Beat-triggered chromatic warp rings blasting toward the viewer ('lighter' strokes)
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      const progress = clamp01(wave.age / wave.duration);
      const eased = Math.pow(progress, 1.55); // accelerates toward viewer like hyperspace warp
      const ringR = coreR + eased * maxDim * 0.74;
      const ringAlpha = (1 - progress) * wave.strength * 0.54 * alphaGain;
      const color = pickPaletteSlot(palette, wave.hueSlot);

      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.lineWidth = 1.2 + progress * 1.8;
      ctx.strokeStyle = hsla(color, ringAlpha, hueDrift + 16, 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, ringR * 0.955, 0, TAU);
      ctx.lineWidth = 0.8 + progress * 0.9;
      ctx.strokeStyle = hsla(palette.secondary, ringAlpha * 0.55, hueDrift - 18, 24);
      ctx.stroke();
    }

    // 5. Dark obsidian event-horizon core (strictly prevents center white blowout!)
    ctx.globalCompositeOperation = 'source-over';
    const coreDarkGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      coreR * 1.65,
      [
        [0, `rgba(${OBSIDIAN_BG_RGB}, 0.98)`],
        [0.58, `rgba(${OBSIDIAN_BG_RGB}, 0.92)`],
        [0.82, `rgba(${OBSIDIAN_BG_RGB}, 0.55)`],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      `rgba(${OBSIDIAN_BG_RGB}, 0.94)`,
    );
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 1.65, 0, TAU);
    ctx.fillStyle = coreDarkGrad;
    ctx.fill();

    // Luminous accretion halo & razor photon ring hugging the obsidian horizon
    ctx.globalCompositeOperation = 'screen';
    const accretionGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      coreR * 0.78,
      0,
      0,
      coreR * 1.95,
      [
        [0, hsla(palette.primary, 0, hueDrift)],
        [0.32, hsla(palette.tertiary, (0.44 + effectiveBeat * 0.22) * alphaGain, hueDrift + 12, 16, 12)],
        [0.62, hsla(palette.secondary, (0.2 + metrics.mid * 0.12) * alphaGain, hueDrift - 10, 2)],
        [1, hsla(palette.primary, 0, hueDrift)],
      ],
      hsla(palette.tertiary, 0.26 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 1.95, 0, TAU);
    ctx.fillStyle = accretionGrad;
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 1.04, 0, TAU);
    ctx.lineWidth = 1.25 + effectiveBeat * 0.95;
    ctx.strokeStyle = hsla(palette.tertiary, (0.56 + metrics.treble * 0.26) * alphaGain, hueDrift + 10, 24);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Mode 9: Bioluminescent Fireflies — serene breathing lotus halo in the background,
   * ~75 glowing firefly orbs drifting along curl/trig flow currents with fading tails,
   * and delicate expanding treble ripple rings
   */
  private renderFirefliesScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      effectiveFlux,
      intensity,
      reducedMotion,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      effectiveDt,
      alpha,
    } = rc;

    const alphaGain = 0.68 + intensity * 0.24;
    const warmGold: HslColor = {
      h: wrapHue(44 + Math.sin(timeSec * 0.11) * 8),
      s: 90,
      l: 64,
    };

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Soft, slowly breathing bioluminescent lotus halo in the background ('screen')
    const lotusCy = cy * 1.03;
    const breath = 0.5 + 0.5 * Math.sin(timeSec * 0.68);
    const lotusR = minDim * (0.27 + breath * 0.045 + metrics.bass * 0.055 * intensity);

    ctx.globalCompositeOperation = 'screen';
    const lotusAuraGrad = createSafeRadialGradient(
      ctx,
      cx,
      lotusCy,
      0,
      cx,
      lotusCy,
      lotusR * 1.95,
      [
        [0, hsla(palette.secondary, (0.14 + breath * 0.06 + metrics.bass * 0.05) * alphaGain, hueDrift - 8, 6, 8)],
        [0.45, hsla(palette.primary, (0.08 + metrics.mid * 0.05) * alphaGain, hueDrift + 10, -8, 6)],
        [0.82, hsla(palette.tertiary, (0.035 + metrics.treble * 0.03) * alphaGain, hueDrift + 18, -14)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.secondary, 0.1 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(cx, lotusCy, lotusR * 1.95, 0, TAU);
    ctx.fillStyle = lotusAuraGrad;
    ctx.fill();

    // Two translucent counter-breathing bioluminescent lotus petal tiers (8 petals each)
    const petalCount = 8;
    const petalStep = TAU / petalCount;
    for (let tier = 0; tier < 2; tier += 1) {
      const tierR = lotusR * (tier === 0 ? 1.0 : 0.66);
      const tierRot = phaseSec * (tier === 0 ? 0.055 : -0.075) + tier * (petalStep * 0.5);
      const tierColor = tier === 0 ? palette.primary : palette.secondary;

      ctx.save();
      ctx.translate(cx, lotusCy);
      ctx.rotate(tierRot);

      for (let p = 0; p < petalCount; p += 1) {
        ctx.save();
        ctx.rotate(p * petalStep);
        const spread = petalStep * (0.34 + breath * 0.06 + metrics.mid * 0.04);
        const tipR = tierR * (0.94 + 0.08 * Math.sin(timeSec * 0.9 + p + tier));
        const cpR = tipR * 0.62;

        const petalGrad = createSafeLinearGradient(
          ctx,
          0,
          0,
          tipR,
          0,
          [
            [0, hsla(warmGold, (0.04 + breath * 0.03) * alphaGain, 0, 8)],
            [0.52, hsla(tierColor, (0.09 + metrics.energy * 0.05) * alphaGain, hueDrift + p * 4, 2, 10)],
            [1, hsla(palette.tertiary, 0.02 * alphaGain, hueDrift + 14, 8)],
          ],
          hsla(tierColor, 0.07 * alphaGain, hueDrift),
        );

        ctx.globalCompositeOperation = 'screen';
        ctx.beginPath();
        ctx.moveTo(tierR * 0.08, 0);
        ctx.bezierCurveTo(
          Math.cos(spread) * cpR,
          Math.sin(spread) * cpR,
          Math.cos(spread * 0.52) * tipR * 0.86,
          Math.sin(spread * 0.52) * tipR * 0.86,
          tipR,
          0,
        );
        ctx.bezierCurveTo(
          Math.cos(-spread * 0.52) * tipR * 0.86,
          Math.sin(-spread * 0.52) * tipR * 0.86,
          Math.cos(-spread) * cpR,
          Math.sin(-spread) * cpR,
          tierR * 0.08,
          0,
        );
        ctx.closePath();
        ctx.fillStyle = petalGrad;
        ctx.fill();

        // Delicate bioluminescent petal edge highlight ('screen' stroke)
        ctx.lineWidth = 0.85;
        ctx.strokeStyle = hsla(tierColor, (0.14 + breath * 0.08) * alphaGain, hueDrift + p * 4, 16);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // 2. Update & render ~75 bioluminescent fireflies along smooth curl/trig flow currents
    const flowSpeed = 0.65 + metrics.energy * 0.85 * intensity + metrics.mid * 0.35;
    for (let i = 0; i < this.fireflies.length; i += 1) {
      const f = this.fireflies[i];

      // Shift fixed trail ring (zero per-frame allocation)
      for (let t = FIREFLY_TRAIL_LENGTH - 1; t > 0; t -= 1) {
        f.trailX[t] = f.trailX[t - 1];
        f.trailY[t] = f.trailY[t - 1];
      }
      f.trailX[0] = f.x;
      f.trailY[0] = f.y;

      // Smooth curl-inspired trigonometric flow current
      const flowAngle =
        Math.sin(f.y * 5.2 + timeSec * 0.32 + f.phase * 0.35) * 1.85 +
        Math.cos(f.x * 4.7 - timeSec * 0.26 + f.phase * 0.25) * 1.65 +
        Math.sin((f.x + f.y) * 3.1 + phaseSec * 0.24) * 0.6;
      const stepDist = f.speed * flowSpeed * effectiveDt;
      f.x += Math.cos(flowAngle) * stepDist;
      f.y += Math.sin(flowAngle) * stepDist;

      // Gentle toroidal margin wrap (resets trail so wrap never draws a screen-spanning line)
      let wrapped = false;
      if (f.x < -0.05) {
        f.x = 1.05;
        wrapped = true;
      } else if (f.x > 1.05) {
        f.x = -0.05;
        wrapped = true;
      }
      if (f.y < -0.05) {
        f.y = 1.05;
        wrapped = true;
      } else if (f.y > 1.05) {
        f.y = -0.05;
        wrapped = true;
      }
      if (wrapped) {
        f.trailX.fill(f.x);
        f.trailY.fill(f.y);
      }

      const fx = f.x * width;
      const fy = f.y * height;
      const binVal = this.spectrum[f.bandIndex];
      const pulse = 0.45 + 0.55 * Math.sin(timeSec * f.glowFreq + f.phase);
      const lum = clamp01(pulse * (0.62 + binVal * 0.52 * intensity + metrics.treble * 0.24));
      const baseColor = f.warmTint ? warmGold : pickPaletteSlot(palette, f.hueSlot);
      const orbHue = f.warmTint ? hueDrift * 0.2 : hueDrift + i * 3;
      const orbR = f.size * (0.8 + lum * 0.72 + effectiveBeat * 0.22);

      // 2a. Luminous fading tail along trail history ('screen' stroke + ultra-thin 'lighter' glint)
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      for (let t = 0; t < FIREFLY_TRAIL_LENGTH; t += 1) {
        ctx.lineTo(f.trailX[t] * width, f.trailY[t] * height);
      }
      ctx.lineWidth = Math.max(0.8, orbR * 0.65);
      ctx.strokeStyle = hsla(baseColor, lum * 0.3 * alphaGain, orbHue, 14);
      ctx.stroke();

      // 2b. Soft bioluminescent radial halo ('screen' fill — never blows out to white)
      const haloR = orbR * 3.8;
      const orbGrad = createSafeRadialGradient(
        ctx,
        fx,
        fy,
        0,
        fx,
        fy,
        haloR,
        [
          [0, hsla(baseColor, (0.68 * lum + 0.14) * alphaGain, orbHue, 26, 10)],
          [0.36, hsla(baseColor, 0.28 * lum * alphaGain, orbHue, 8, 8)],
          [1, hsla(baseColor, 0, orbHue)],
        ],
        hsla(baseColor, 0.35 * lum * alphaGain, orbHue),
      );
      ctx.beginPath();
      ctx.arc(fx, fy, haloR, 0, TAU);
      ctx.fillStyle = orbGrad;
      ctx.fill();
    }

    // 3. Delicate expanding treble ripple rings when high frequencies sparkle
    this.fireflyRippleCooldown = Math.max(0, this.fireflyRippleCooldown - effectiveDt);
    const trebleTrigger = metrics.treble > 0.22 || effectiveFlux > 0.24;
    if (trebleTrigger && this.fireflyRippleCooldown <= 0) {
      for (let i = 0; i < this.fireflyRipples.length; i += 1) {
        const rip = this.fireflyRipples[i];
        if (!rip.active) {
          const anchor = this.fireflies[this.fireflyRippleCursor % this.fireflies.length];
          this.fireflyRippleCursor = (this.fireflyRippleCursor + 7) % this.fireflies.length;
          rip.active = true;
          rip.x = clamp(anchor.x, 0.08, 0.92);
          rip.y = clamp(anchor.y, 0.08, 0.92);
          rip.age = 0;
          rip.duration = 1.35 + (1 - clamp01(metrics.treble)) * 0.65;
          rip.maxRadius = 0.075 + metrics.treble * 0.095 * intensity;
          rip.strength = clamp01(0.45 + metrics.treble * 0.55);
          rip.hueSlot = anchor.hueSlot;
          this.fireflyRippleCooldown = reducedMotion ? 0.55 : 0.16;
          break;
        }
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.fireflyRipples.length; i += 1) {
      const rip = this.fireflyRipples[i];
      if (!rip.active) continue;
      rip.age += effectiveDt;
      if (rip.age >= rip.duration) {
        rip.active = false;
        continue;
      }

      const progress = clamp01(rip.age / rip.duration);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const rPx = minDim * (0.012 + eased * rip.maxRadius);
      const ripAlpha = Math.pow(1 - progress, 1.7) * rip.strength * 0.44 * alphaGain;
      const rx = rip.x * width;
      const ry = rip.y * height;
      const color = i % 3 === 0 ? warmGold : pickPaletteSlot(palette, rip.hueSlot);

      ctx.beginPath();
      ctx.arc(rx, ry, rPx, 0, TAU);
      ctx.lineWidth = 1.2 * (1 - progress) + 0.5;
      ctx.strokeStyle = hsla(color, ripAlpha, hueDrift + 8, 22);
      ctx.stroke();

      // Secondary delicate inner moonlight ripple
      if (rPx > 6) {
        ctx.beginPath();
        ctx.arc(rx, ry, rPx * 0.68, 0, TAU);
        ctx.lineWidth = 0.7 * (1 - progress) + 0.35;
        ctx.strokeStyle = hsla(palette.secondary, ripAlpha * 0.55, hueDrift - 10, 24);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Mode 10: Cyber Equalizer — 48-band radial neon spectrum ring with gravity peak caps,
   * beat-zooming sub-bass reactor core, HUD telemetry arcs, and mirrored bottom panorama
   */
  private renderCyberpulseScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      kickPulse,
      snarePulse,
      beatCounter,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      alpha,
    } = rc;

    const alphaGain = 0.7 + intensity * 0.24;
    const baseR = minDim * (0.17 + metrics.bass * 0.04 * intensity + kickPulse * 0.055 * intensity);
    const maxBarLen = minDim * (0.24 + metrics.energy * 0.07 * intensity);
    const ringSpin = phaseSec * 0.14 + beatCounter * 0.04;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Subtle bottom mirrored panorama equalizer anchored across viewport width
    const panoCount = SPECTRUM_BANDS;
    const panoStep = width / panoCount;
    const panoBaseline = height * 0.96;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < panoCount; i += 1) {
      const symIdx = Math.floor(Math.abs((i / (panoCount - 1)) * 2 - 1) * (SPECTRUM_BANDS - 1));
      const val = this.spectrum[symIdx];
      const barH = Math.max(2, val * height * 0.14 * intensity);
      const bx = i * panoStep + panoStep * 0.18;
      const bw = Math.max(1.5, panoStep * 0.64);
      const color = pickPaletteSlot(palette, (i % 3) as 0 | 1 | 2);

      ctx.beginPath();
      ctx.moveTo(bx, panoBaseline);
      ctx.lineTo(bx, panoBaseline - barH);
      ctx.lineTo(bx + bw, panoBaseline - barH);
      ctx.lineTo(bx + bw, panoBaseline);
      ctx.closePath();
      ctx.fillStyle = hsla(color, (0.14 + val * 0.24) * alphaGain, hueDrift + i * 2, 4);
      ctx.fill();
    }

    ctx.translate(cx, cy);

    // 2. Ambient radial reactor aura ('screen')
    ctx.globalCompositeOperation = 'screen';
    const auraR = baseR * 2.5 + maxBarLen * 0.85;
    const auraGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      baseR * 0.4,
      0,
      0,
      auraR,
      [
        [0, hsla(palette.primary, (0.22 + kickPulse * 0.16) * alphaGain, hueDrift, 6, 10)],
        [0.45, hsla(palette.secondary, (0.12 + metrics.mid * 0.08) * alphaGain, hueDrift + 12, -4, 8)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.12 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, auraR, 0, TAU);
    ctx.fillStyle = auraGrad;
    ctx.fill();

    // 3. Rotating outer cybernetic HUD telemetry arcs ('lighter' thin strokes)
    ctx.globalCompositeOperation = 'lighter';
    for (let ring = 0; ring < 3; ring += 1) {
      const arcR = baseR + maxBarLen * (0.98 + ring * 0.14) + snarePulse * minDim * 0.015;
      const dir = ring % 2 === 0 ? 1 : -1;
      const startAng = phaseSec * dir * (0.28 + ring * 0.12) + snarePulse * 0.35 * dir;
      const segs = 4 + ring * 2;
      const segSpan = TAU / segs;

      for (let s = 0; s < segs; s += 1) {
        const a0 = startAng + s * segSpan + 0.08;
        const a1 = startAng + (s + 1) * segSpan - segSpan * (0.28 - metrics.treble * 0.1);
        if (a1 <= a0) continue;
        ctx.beginPath();
        ctx.arc(0, 0, arcR, a0, a1);
        ctx.lineWidth = ring === 0 ? 1.4 + snarePulse * 0.9 : 0.95;
        const color = pickPaletteSlot(palette, (ring % 3) as 0 | 1 | 2);
        ctx.strokeStyle = hsla(
          color,
          (0.24 + metrics.treble * 0.24 + snarePulse * 0.22) * alphaGain,
          hueDrift + ring * 14,
          18,
        );
        ctx.stroke();
      }
    }

    // 4. Radial 48-band mirrored spectrum bars + gravity peak-hold arc caps
    const barCount = SPECTRUM_BANDS;
    const stepAngle = TAU / barCount;
    const halfAngularWidth = stepAngle * 0.33;

    for (let i = 0; i < barCount; i += 1) {
      // Mirror spectrum around left/right symmetry so bass anchors both poles
      const half = barCount / 2;
      const mirroredIdx = i < half ? i * 2 : (barCount - 1 - i) * 2;
      const bandIdx = clamp(mirroredIdx, 0, SPECTRUM_BANDS - 1);
      const val = this.spectrum[bandIdx];
      const peak = Math.max(val, this.spectrumPeaks[bandIdx]);

      const ang = ringSpin + i * stepAngle;
      const r0 = baseR * 1.04;
      const r1 = r0 + Math.max(4, val * maxBarLen);
      const peakR = r0 + Math.max(6, peak * maxBarLen) + 4;
      const color = pickPaletteSlot(palette, (i % 3) as 0 | 1 | 2);
      const barHue = hueDrift + (bandIdx / SPECTRUM_BANDS) * 32;

      const cosL = Math.cos(ang - halfAngularWidth);
      const sinL = Math.sin(ang - halfAngularWidth);
      const cosR = Math.cos(ang + halfAngularWidth);
      const sinR = Math.sin(ang + halfAngularWidth);

      // Bar body fill in 'screen' (never 'lighter' fill)
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.moveTo(cosL * r0, sinL * r0);
      ctx.lineTo(cosL * r1, sinL * r1);
      ctx.lineTo(cosR * r1, sinR * r1);
      ctx.lineTo(cosR * r0, sinR * r0);
      ctx.closePath();
      ctx.fillStyle = hsla(color, (0.3 + val * 0.44) * alphaGain, barHue, 6, 10);
      ctx.fill();

      // Crisp luminous bar tip & gravity peak cap in 'lighter' stroke
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(cosL * r1, sinL * r1);
      ctx.lineTo(cosR * r1, sinR * r1);
      ctx.lineWidth = 1.6 + effectiveBeat * 0.9;
      ctx.strokeStyle = hsla(color, (0.55 + val * 0.35) * alphaGain, barHue, 24);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cosL * peakR, sinL * peakR);
      ctx.lineTo(cosR * peakR, sinR * peakR);
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = hsla(palette.tertiary, (0.5 + peak * 0.38) * alphaGain, barHue + 18, 28);
      ctx.stroke();
    }

    // 5. Inner harmonic treble waveform ring
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    const innerRingPts = 48;
    for (let i = 0; i <= innerRingPts; i += 1) {
      const idx = i % innerRingPts;
      const ang = -ringSpin * 1.4 + (idx / innerRingPts) * TAU;
      const val = this.spectrum[idx];
      const rr = baseR * (0.64 + val * 0.24 * intensity + kickPulse * 0.08);
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = 1.3 + metrics.treble * 1.1;
    ctx.strokeStyle = hsla(palette.secondary, (0.52 + metrics.treble * 0.3) * alphaGain, hueDrift - 12, 22);
    ctx.stroke();

    // 6. Dark obsidian sub-bass reactor heart + crisp neon core rings
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.96, 0, TAU);
    ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, 0.86)`;
    ctx.fill();

    ctx.globalCompositeOperation = 'screen';
    const coreGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      baseR * 0.92,
      [
        [0, hsla(palette.tertiary, (0.48 + kickPulse * 0.28) * alphaGain, hueDrift, 16, 10)],
        [0.48, hsla(palette.primary, (0.28 + metrics.bass * 0.22) * alphaGain, hueDrift + 8, 2, 8)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.28 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.92, 0, TAU);
    ctx.fillStyle = coreGrad;
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(0, 0, baseR * 0.97, 0, TAU);
    ctx.lineWidth = 1.6 + kickPulse * 1.8;
    ctx.strokeStyle = hsla(palette.primary, (0.58 + kickPulse * 0.34) * alphaGain, hueDrift, 22);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Helper: draws a deterministic jagged fractal plasma arc between two points
   * using strictly 'screen' (outer glow) + 'lighter' (razor core) strokes.
   */
  private drawLightningArc(
    ctx: CanvasRenderingContext2D,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    displace: number,
    seed: number,
    color: HslColor,
    hueShift: number,
    arcAlpha: number,
    coreWidth: number,
  ): void {
    const segCount = 16; // 2^4 subdivisions
    const ptsX = new Float32Array(segCount + 1);
    const ptsY = new Float32Array(segCount + 1);
    ptsX[0] = x0;
    ptsY[0] = y0;
    ptsX[segCount] = x1;
    ptsY[segCount] = y1;

    let step = segCount;
    let curDisp = displace;
    let iter = 0;
    while (step > 1) {
      const half = step >> 1;
      for (let i = 0; i < segCount; i += step) {
        const mx = (ptsX[i] + ptsX[i + step]) * 0.5;
        const my = (ptsY[i] + ptsY[i + step]) * 0.5;
        const dx = ptsX[i + step] - ptsX[i];
        const dy = ptsY[i + step] - ptsY[i];
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const jitter = pseudoRandom(seed + iter * 19.3 + i * 7.1) * 2 - 1;
        ptsX[i + half] = mx + nx * curDisp * jitter;
        ptsY[i + half] = my + ny * curDisp * jitter;
      }
      step = half;
      curDisp *= 0.54;
      iter += 1;
    }

    // Outer plasma glow ('screen' stroke)
    ctx.globalCompositeOperation = 'screen';
    ctx.beginPath();
    ctx.moveTo(ptsX[0], ptsY[0]);
    for (let i = 1; i <= segCount; i += 1) {
      ctx.lineTo(ptsX[i], ptsY[i]);
    }
    ctx.lineWidth = coreWidth * 4.4;
    ctx.strokeStyle = hsla(color, arcAlpha * 0.42, hueShift, 8, 10);
    ctx.stroke();

    // Inner razor core ('lighter' stroke)
    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.moveTo(ptsX[0], ptsY[0]);
    for (let i = 1; i <= segCount; i += 1) {
      ctx.lineTo(ptsX[i], ptsY[i]);
    }
    ctx.lineWidth = coreWidth;
    ctx.strokeStyle = hsla(color, clamp01(arcAlpha * 0.92), hueShift + 10, 28);
    ctx.stroke();
  }

  /**
   * Mode 11: Electric Storm — high-voltage fractal Tesla plasma arcs, storm clouds,
   * orbiting energy poles, and beat-triggered electric spark bursts
   */
  private renderLightningScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      maxDim,
      metrics,
      effectiveBeat,
      kickPulse,
      snarePulse,
      intensity,
      reducedMotion,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      effectiveDt,
      alpha,
    } = rc;

    const alphaGain = 0.7 + intensity * 0.24;
    const discharge = clamp01(Math.max(kickPulse, snarePulse * 0.88, effectiveBeat * 0.85, metrics.energy * 0.45));
    if (!reducedMotion && (kickPulse > 0.38 || snarePulse > 0.42)) {
      this.lightningArcJitter = Math.floor(timeSec * 36) * 1.73;
    } else {
      this.lightningArcJitter = Math.floor(timeSec * 12) * 1.13;
    }

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Stormcloud atmospheric flashes ('screen' radial gradients)
    ctx.globalCompositeOperation = 'screen';
    for (let c = 0; c < 4; c += 1) {
      const cloudAng = phaseSec * (0.14 + c * 0.04) + (c * TAU) / 4;
      const clX = cx + Math.cos(cloudAng) * width * 0.24;
      const clY = cy + Math.sin(cloudAng * 0.8) * height * 0.2;
      const clR = maxDim * (0.28 + metrics.bass * 0.08);
      const flash = c % 2 === 0 ? kickPulse : snarePulse;
      const color = pickPaletteSlot(palette, (c % 3) as 0 | 1 | 2);

      const clGrad = createSafeRadialGradient(
        ctx,
        clX,
        clY,
        0,
        clX,
        clY,
        clR,
        [
          [0, hsla(color, (0.08 + flash * 0.18 + metrics.energy * 0.06) * alphaGain, hueDrift + c * 10, 4)],
          [0.55, hsla(color, (0.04 + flash * 0.07) * alphaGain, hueDrift, -10)],
          [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
        ],
        hsla(color, 0.08 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(clX, clY, clR, 0, TAU);
      ctx.fillStyle = clGrad;
      ctx.fill();
    }

    // 2. Three orbiting Tesla energy poles around the central core
    const poleCount = 3;
    const poleOrbitR = minDim * (0.24 + metrics.bass * 0.06 * intensity + kickPulse * 0.05);
    const poleX: number[] = [];
    const poleY: number[] = [];

    for (let p = 0; p < poleCount; p += 1) {
      const a = phaseSec * 0.42 + (p / poleCount) * TAU + Math.sin(phaseSec * 0.8 + p) * 0.16;
      const px = cx + Math.cos(a) * poleOrbitR;
      const py = cy + Math.sin(a) * poleOrbitR * 0.84;
      poleX.push(px);
      poleY.push(py);
    }

    // 3. Fractal plasma arcs connecting center <-> poles and poles <-> poles
    const arcCountScale = reducedMotion ? 0.4 : 1;
    for (let p = 0; p < poleCount; p += 1) {
      const next = (p + 1) % poleCount;
      const colorA = pickPaletteSlot(palette, (p % 3) as 0 | 1 | 2);
      const colorB = pickPaletteSlot(palette, ((p + 1) % 3) as 0 | 1 | 2);

      // Pole-to-pole high-voltage ring arc
      this.drawLightningArc(
        ctx,
        poleX[p],
        poleY[p],
        poleX[next],
        poleY[next],
        minDim * (0.045 + discharge * 0.055) * arcCountScale,
        this.lightningArcJitter + p * 31.7,
        colorA,
        hueDrift + p * 12,
        (0.45 + discharge * 0.5) * alphaGain,
        1.15 + kickPulse * 1.1,
      );

      // Core-to-pole discharge spoke
      this.drawLightningArc(
        ctx,
        cx,
        cy,
        poleX[p],
        poleY[p],
        minDim * (0.036 + snarePulse * 0.048) * arcCountScale,
        this.lightningArcJitter + p * 67.3 + 9.1,
        colorB,
        hueDrift - p * 10,
        (0.42 + kickPulse * 0.52) * alphaGain,
        1.0 + snarePulse * 0.9,
      );

      // Secondary outer strike bolts fired outward on kick/snare/treble spikes
      const bandVal = this.spectrum[(p * 14 + 4) % SPECTRUM_BANDS];
      if (!reducedMotion && (discharge > 0.34 || bandVal > 0.42)) {
        const outAng = Math.atan2(poleY[p] - cy, poleX[p] - cx) + Math.sin(timeSec * 3.1 + p) * 0.38;
        const outDist = minDim * (0.14 + bandVal * 0.22 * intensity + kickPulse * 0.14);
        const tx = poleX[p] + Math.cos(outAng) * outDist;
        const ty = poleY[p] + Math.sin(outAng) * outDist;
        this.drawLightningArc(
          ctx,
          poleX[p],
          poleY[p],
          tx,
          ty,
          minDim * 0.042,
          this.lightningArcJitter + p * 103.9,
          palette.tertiary,
          hueDrift + 20,
          (0.36 + discharge * 0.55) * alphaGain,
          0.95 + kickPulse * 0.7,
        );
      }
    }

    // 4. Spawn & animate electric spark burst particles on drum hits
    if (!reducedMotion && (kickPulse > 0.46 || snarePulse > 0.5)) {
      const originIdx = Math.floor(timeSec * 10) % poleCount;
      const ox = poleX[originIdx] / Math.max(1, width);
      const oy = poleY[originIdx] / Math.max(1, height);
      let spawned = 0;
      for (let i = 0; i < this.lightningSparks.length && spawned < 8; i += 1) {
        const sp = this.lightningSparks[i];
        if (!sp.active) {
          const ang = pseudoRandom(timeSec * 17.3 + i * 5.7) * TAU;
          const spd = 0.14 + pseudoRandom(timeSec * 29.1 + i * 3.3) * 0.34;
          sp.active = true;
          sp.x = ox;
          sp.y = oy;
          sp.vx = Math.cos(ang) * spd;
          sp.vy = Math.sin(ang) * spd;
          sp.age = 0;
          sp.life = 0.35 + pseudoRandom(i * 11.1 + timeSec) * 0.35;
          sp.hueSlot = (spawned % 3) as 0 | 1 | 2;
          spawned += 1;
        }
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.lightningSparks.length; i += 1) {
      const sp = this.lightningSparks[i];
      if (!sp.active) continue;
      sp.age += effectiveDt;
      if (sp.age >= sp.life) {
        sp.active = false;
        continue;
      }
      const prevX = sp.x * width;
      const prevY = sp.y * height;
      sp.x += sp.vx * effectiveDt;
      sp.y += sp.vy * effectiveDt;
      sp.vx *= Math.exp(-effectiveDt * 3.2);
      sp.vy *= Math.exp(-effectiveDt * 3.2);
      const sx = sp.x * width;
      const sy = sp.y * height;

      const lifeFade = 1 - clamp01(sp.age / sp.life);
      const color = pickPaletteSlot(palette, sp.hueSlot);
      ctx.beginPath();
      ctx.moveTo(prevX, prevY);
      ctx.lineTo(sx, sy);
      ctx.lineWidth = Math.max(0.8, sp.size * lifeFade);
      ctx.strokeStyle = hsla(color, lifeFade * 0.78 * alphaGain, hueDrift + i * 4, 24);
      ctx.stroke();
    }

    // 5. Tesla pole nodes & central generator orb (obsidian core + 'screen' electric aura)
    const drawNode = (nx: number, ny: number, nr: number, color: HslColor): void => {
      ctx.globalCompositeOperation = 'screen';
      const grad = createSafeRadialGradient(
        ctx,
        nx,
        ny,
        0,
        nx,
        ny,
        nr * 3.2,
        [
          [0, hsla(color, (0.62 + discharge * 0.24) * alphaGain, hueDrift, 22, 10)],
          [0.45, hsla(color, (0.24 + metrics.mid * 0.14) * alphaGain, hueDrift, 4)],
          [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
        ],
        hsla(color, 0.35 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(nx, ny, nr * 3.2, 0, TAU);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath();
      ctx.arc(nx, ny, nr * 0.68, 0, TAU);
      ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, 0.9)`;
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.arc(nx, ny, nr * 0.8, 0, TAU);
      ctx.lineWidth = 1.2 + kickPulse * 0.9;
      ctx.strokeStyle = hsla(color, (0.65 + discharge * 0.3) * alphaGain, hueDrift + 8, 26);
      ctx.stroke();
    };

    drawNode(cx, cy, minDim * (0.042 + kickPulse * 0.018), palette.tertiary);
    for (let p = 0; p < poleCount; p += 1) {
      drawNode(poleX[p], poleY[p], minDim * (0.02 + snarePulse * 0.01), pickPaletteSlot(palette, (p % 3) as 0 | 1 | 2));
    }

    ctx.restore();
  }

  /**
   * Mode 12: Hypercube 3D — Real-time 4D-to-2D projected Tesseract with nested
   * counter-rotating 3D octahedron crystal and beat-reactive geometric shockwaves
   */
  private renderHypercubeScene(rc: SceneRenderContext): void {
    const {
      ctx,
      cx,
      cy,
      minDim,
      metrics,
      effectiveBeat,
      kickPulse,
      snarePulse,
      intensity,
      palette,
      hueDrift,
      phaseSec,
      alpha,
    } = rc;

    const alphaGain = 0.7 + intensity * 0.24;
    const scale = minDim * (0.31 + metrics.bass * 0.06 * intensity + kickPulse * 0.075 * intensity);

    // 4D rotation angles driven continuously by phaseSec + snare twist
    const aXW = phaseSec * 0.54 + snarePulse * 0.22;
    const aYZ = phaseSec * 0.39;
    const aXY = phaseSec * 0.27 + metrics.mid * 0.35;
    const aZW = phaseSec * 0.31;

    const cosXW = Math.cos(aXW);
    const sinXW = Math.sin(aXW);
    const cosYZ = Math.cos(aYZ);
    const sinYZ = Math.sin(aYZ);
    const cosXY = Math.cos(aXY);
    const sinXY = Math.sin(aXY);
    const cosZW = Math.cos(aZW);
    const sinZW = Math.sin(aZW);

    const projX = new Float32Array(16);
    const projY = new Float32Array(16);
    const projZ = new Float32Array(16);
    const projW = new Float32Array(16);

    for (let i = 0; i < 16; i += 1) {
      const v = HYPERCUBE_VERTICES[i];
      let x = v[0];
      let y = v[1];
      let z = v[2];
      let w = v[3];

      // Rotate in XY plane
      const x1 = x * cosXY - y * sinXY;
      const y1 = x * sinXY + y * cosXY;
      x = x1;
      y = y1;

      // Rotate in XW plane (4D inside-out morph)
      const x2 = x * cosXW - w * sinXW;
      const w2 = x * sinXW + w * cosXW;
      x = x2;
      w = w2;

      // Rotate in YZ plane
      const y3 = y * cosYZ - z * sinYZ;
      const z3 = y * sinYZ + z * cosYZ;
      y = y3;
      z = z3;

      // Rotate in ZW plane
      const z4 = z * cosZW - w * sinZW;
      const w4 = z * sinZW + w * cosZW;
      z = z4;
      w = w4;

      // Stereographic 4D -> 3D projection
      const dist4 = 3.15;
      const wFactor = dist4 / Math.max(0.85, dist4 - w);
      const x3d = x * wFactor;
      const y3d = y * wFactor;
      const z3d = z * wFactor;

      // Perspective 3D -> 2D projection
      const dist3 = 4.2;
      const zFactor = dist3 / Math.max(1.2, dist3 - z3d);

      projX[i] = x3d * zFactor * scale;
      projY[i] = y3d * zFactor * scale;
      projZ[i] = z3d;
      projW[i] = w;
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = clamp01(alpha);

    // 1. Ambient volumetric core glow ('screen')
    ctx.globalCompositeOperation = 'screen';
    const bgGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      scale * 1.9,
      [
        [0, hsla(palette.primary, (0.16 + kickPulse * 0.12) * alphaGain, hueDrift, -4, 10)],
        [0.5, hsla(palette.secondary, (0.08 + metrics.mid * 0.06) * alphaGain, hueDrift + 16, -12, 8)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.1 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, scale * 1.9, 0, TAU);
    ctx.fillStyle = bgGrad;
    ctx.fill();

    // 2. Translucent stained-glass quad fills on inner cube faces ('screen' with low alpha)
    for (let f = 0; f < HYPERCUBE_INNER_FACES.length; f += 1) {
      const face = HYPERCUBE_INNER_FACES[f];
      const color = pickPaletteSlot(palette, (f % 3) as 0 | 1 | 2);
      ctx.beginPath();
      ctx.moveTo(projX[face[0]], projY[face[0]]);
      ctx.lineTo(projX[face[1]], projY[face[1]]);
      ctx.lineTo(projX[face[2]], projY[face[2]]);
      ctx.lineTo(projX[face[3]], projY[face[3]]);
      ctx.closePath();
      ctx.fillStyle = hsla(color, (0.045 + metrics.energy * 0.045) * alphaGain, hueDrift + f * 10, -4, 10);
      ctx.fill();
    }

    // 3. 32 Tesseract wireframe edges in crisp depth-weighted 'lighter' stroke
    ctx.globalCompositeOperation = 'lighter';
    for (let e = 0; e < HYPERCUBE_EDGES.length; e += 1) {
      const [a, b] = HYPERCUBE_EDGES[e];
      const sameW = (a & 8) === (b & 8);
      const color = sameW ? ((a & 8) === 0 ? palette.primary : palette.secondary) : palette.tertiary;
      const avgDepth = clamp01(0.5 + ((projZ[a] + projZ[b]) * 0.15));
      const bandVal = this.spectrum[e % SPECTRUM_BANDS];

      ctx.beginPath();
      ctx.moveTo(projX[a], projY[a]);
      ctx.lineTo(projX[b], projY[b]);
      ctx.lineWidth = (0.95 + avgDepth * 1.45 + bandVal * 0.85) * (1 + kickPulse * 0.35);
      ctx.strokeStyle = hsla(
        color,
        (0.32 + avgDepth * 0.36 + effectiveBeat * 0.18) * alphaGain,
        hueDrift + (sameW ? 0 : 14),
        18,
      );
      ctx.stroke();
    }

    // 4. Glowing tesseract vertex nodes ('screen' radial halos)
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 16; i += 1) {
      const vx = projX[i];
      const vy = projY[i];
      const nodeR = minDim * (0.011 + clamp01(0.5 + projW[i] * 0.25) * 0.008 + kickPulse * 0.006);
      const color = (i & 8) === 0 ? palette.primary : palette.secondary;

      const vGrad = createSafeRadialGradient(
        ctx,
        vx,
        vy,
        0,
        vx,
        vy,
        nodeR * 2.8,
        [
          [0, hsla(color, (0.62 + metrics.treble * 0.24) * alphaGain, hueDrift, 24)],
          [0.5, hsla(color, 0.2 * alphaGain, hueDrift, 6)],
          [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
        ],
        hsla(color, 0.3 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(vx, vy, nodeR * 2.8, 0, TAU);
      ctx.fillStyle = vGrad;
      ctx.fill();
    }

    // 5. Counter-rotating nested 3D Octahedron crystal at the heart
    const octScale = scale * (0.36 + metrics.mid * 0.1 + snarePulse * 0.1);
    const oA = -phaseSec * 0.85;
    const oB = phaseSec * 0.62;
    const cosOA = Math.cos(oA);
    const sinOA = Math.sin(oA);
    const cosOB = Math.cos(oB);
    const sinOB = Math.sin(oB);

    const octX = new Float32Array(6);
    const octY = new Float32Array(6);
    for (let i = 0; i < 6; i += 1) {
      const ov = OCTAHEDRON_VERTICES[i];
      const rx = ov[0] * cosOA - ov[2] * sinOA;
      const rz = ov[0] * sinOA + ov[2] * cosOA;
      const ry = ov[1] * cosOB - rz * sinOB;
      octX[i] = rx * octScale;
      octY[i] = ry * octScale;
    }

    ctx.globalCompositeOperation = 'lighter';
    for (let e = 0; e < OCTAHEDRON_EDGES.length; e += 1) {
      const [a, b] = OCTAHEDRON_EDGES[e];
      ctx.beginPath();
      ctx.moveTo(octX[a], octY[a]);
      ctx.lineTo(octX[b], octY[b]);
      ctx.lineWidth = 1.2 + snarePulse * 1.1;
      ctx.strokeStyle = hsla(palette.tertiary, (0.5 + metrics.treble * 0.3) * alphaGain, hueDrift + 20, 24);
      ctx.stroke();
    }

    // 6. Beat-triggered holographic shockwave rings
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      const progress = clamp01(wave.age / wave.duration);
      const eased = 1 - Math.pow(1 - progress, 2.3);
      const ringR = scale * 0.35 + eased * minDim * 0.55;
      const ringAlpha = (1 - progress) * wave.strength * 0.45 * alphaGain;
      const color = pickPaletteSlot(palette, wave.hueSlot);

      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.lineWidth = 1.6 * (1 - progress) + 0.6;
      ctx.strokeStyle = hsla(color, ringAlpha, hueDrift + 8, 20);
      ctx.stroke();
    }

    ctx.restore();
  }

  /**
   * Mode 13: Supernova — beat-synced cosmic firework bursts, spinning pulsar core
   * with sweeping lighthouse beams, and gravity-curved comet trails
   */
  private renderSupernovaScene(rc: SceneRenderContext): void {
    const {
      ctx,
      width,
      height,
      cx,
      cy,
      minDim,
      maxDim,
      metrics,
      effectiveBeat,
      kickPulse,
      snarePulse,
      intensity,
      reducedMotion,
      palette,
      hueDrift,
      timeSec,
      phaseSec,
      effectiveDt,
      alpha,
    } = rc;

    const alphaGain = 0.7 + intensity * 0.24;
    const coreR = minDim * (0.068 + metrics.bass * 0.036 * intensity + kickPulse * 0.048 * intensity);

    this.supernovaBurstCooldown = Math.max(0, this.supernovaBurstCooldown - effectiveDt);
    const shouldBurst =
      !reducedMotion &&
      this.supernovaBurstCooldown <= 0 &&
      (kickPulse > 0.45 || snarePulse > 0.48 || (metrics.energy > 0.24 && Math.sin(phaseSec * 1.8) > 0.94));

    if (shouldBurst) {
      this.supernovaBurstToggle += 1;
      const isCenterBurst = this.supernovaBurstToggle % 2 === 1;
      const originX = isCenterBurst
        ? 0.5
        : 0.25 + pseudoRandom(this.supernovaBurstToggle * 13.7 + timeSec) * 0.5;
      const originY = isCenterBurst
        ? 0.5
        : 0.22 + pseudoRandom(this.supernovaBurstToggle * 19.3 - timeSec) * 0.46;

      const burstCount = isCenterBurst ? 26 : 18;
      const baseHueSlot = (this.supernovaBurstToggle % 3) as 0 | 1 | 2;
      const baseSpeed = isCenterBurst ? 0.34 + kickPulse * 0.32 : 0.24 + snarePulse * 0.24;

      for (let k = 0; k < burstCount; k += 1) {
        const idx = (this.supernovaBurstCursor + k) % this.supernovaParticles.length;
        const p = this.supernovaParticles[idx];
        const ang = (k / burstCount) * TAU + pseudoRandom(idx + timeSec) * 0.22;
        const spd = baseSpeed * (0.65 + pseudoRandom(k * 7.3 + timeSec) * 0.7);
        p.active = true;
        p.x = originX;
        p.y = originY;
        p.trailX.fill(originX);
        p.trailY.fill(originY);
        p.vx = Math.cos(ang) * spd;
        p.vy = Math.sin(ang) * spd;
        p.age = 0;
        p.life = 1.1 + pseudoRandom(idx * 3.1 + timeSec) * 0.75;
        p.hueSlot = k % 3 === 0 ? ((baseHueSlot + 1) % 3) as 0 | 1 | 2 : baseHueSlot;
      }

      this.supernovaBurstCursor = (this.supernovaBurstCursor + burstCount) % this.supernovaParticles.length;
      this.supernovaBurstCooldown = kickPulse > 0.55 ? 0.24 : 0.36;
    }

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    // 1. Twin relativistic pulsar lighthouse beams rotating from center ('screen')
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(phaseSec * 0.52 + snarePulse * 0.16);
    ctx.globalCompositeOperation = 'screen';

    const beamLen = maxDim * (0.68 + metrics.energy * 0.18);
    const beamSpread = 0.085 + metrics.mid * 0.075 + kickPulse * 0.04;

    for (let b = 0; b < 2; b += 1) {
      ctx.save();
      ctx.rotate(b * Math.PI);
      const beamGrad = createSafeLinearGradient(
        ctx,
        0,
        0,
        beamLen,
        0,
        [
          [0, hsla(palette.tertiary, (0.28 + kickPulse * 0.18) * alphaGain, hueDrift, 12, 10)],
          [0.45, hsla(palette.secondary, (0.1 + metrics.treble * 0.08) * alphaGain, hueDrift - 8, 2)],
          [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
        ],
        hsla(palette.secondary, 0.1 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.moveTo(coreR * 0.4, 0);
      ctx.lineTo(beamLen, -beamLen * beamSpread);
      ctx.lineTo(beamLen, beamLen * beamSpread);
      ctx.closePath();
      ctx.fillStyle = beamGrad;
      ctx.fill();
      ctx.restore();
    }

    // Beat-triggered supernova shockwave rings ('lighter' strokes)
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.shockwaves.length; i += 1) {
      const wave = this.shockwaves[i];
      if (!wave.active) continue;
      const progress = clamp01(wave.age / wave.duration);
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const ringR = coreR * 0.9 + eased * maxDim * 0.62;
      const ringAlpha = (1 - progress) * wave.strength * 0.46 * alphaGain;
      const color = pickPaletteSlot(palette, wave.hueSlot);

      ctx.beginPath();
      ctx.arc(0, 0, ringR, 0, TAU);
      ctx.lineWidth = 1.8 * (1 - progress) + 0.6;
      ctx.strokeStyle = hsla(color, ringAlpha, hueDrift + 12, 22);
      ctx.stroke();
    }

    // Central pulsar corona & obsidian core
    ctx.globalCompositeOperation = 'screen';
    const coronaGrad = createSafeRadialGradient(
      ctx,
      0,
      0,
      0,
      0,
      0,
      coreR * 3.1,
      [
        [0, hsla(palette.tertiary, (0.56 + kickPulse * 0.24) * alphaGain, hueDrift, 20, 12)],
        [0.38, hsla(palette.primary, (0.28 + metrics.energy * 0.16) * alphaGain, hueDrift + 10, 4)],
        [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
      ],
      hsla(palette.primary, 0.3 * alphaGain, hueDrift),
    );
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 3.1, 0, TAU);
    ctx.fillStyle = coronaGrad;
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 0.72, 0, TAU);
    ctx.fillStyle = `rgba(${OBSIDIAN_BG_RGB}, 0.88)`;
    ctx.fill();

    ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath();
    ctx.arc(0, 0, coreR * 0.78, 0, TAU);
    ctx.lineWidth = 1.4 + effectiveBeat * 1.2;
    ctx.strokeStyle = hsla(palette.tertiary, (0.62 + kickPulse * 0.3) * alphaGain, hueDrift + 8, 26);
    ctx.stroke();
    ctx.restore();

    // 2. Update & draw cosmic firework comet particles
    const aspect = width / Math.max(1, height);
    for (let i = 0; i < this.supernovaParticles.length; i += 1) {
      const p = this.supernovaParticles[i];
      if (!p.active) continue;

      p.age += effectiveDt;
      if (p.age >= p.life) {
        p.active = false;
        continue;
      }

      for (let t = SUPERNOVA_TRAIL_LENGTH - 1; t > 0; t -= 1) {
        p.trailX[t] = p.trailX[t - 1];
        p.trailY[t] = p.trailY[t - 1];
      }
      p.trailX[0] = p.x;
      p.trailY[0] = p.y;

      p.x += (p.vx * effectiveDt) / Math.max(0.6, aspect * 0.75);
      p.y += p.vy * effectiveDt;
      // Gentle cosmic drag + subtle gravity arc
      const drag = Math.exp(-effectiveDt * 1.65);
      p.vx *= drag;
      p.vy = p.vy * drag + effectiveDt * 0.08;

      const lifeProgress = clamp01(p.age / p.life);
      const fade = Math.pow(1 - lifeProgress, 1.35);
      const px = p.x * width;
      const py = p.y * height;
      const color = pickPaletteSlot(palette, p.hueSlot);

      // Comet tail ('lighter' thin stroke)
      ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath();
      ctx.moveTo(px, py);
      for (let t = 0; t < SUPERNOVA_TRAIL_LENGTH; t += 1) {
        ctx.lineTo(p.trailX[t] * width, p.trailY[t] * height);
      }
      ctx.lineWidth = Math.max(0.7, p.size * 0.85 * fade);
      ctx.strokeStyle = hsla(color, fade * 0.72 * alphaGain, hueDrift + i * 2, 22);
      ctx.stroke();

      // Star head glow ('screen' radial gradient — never 'lighter' fill)
      ctx.globalCompositeOperation = 'screen';
      const headR = p.size * (1.8 + fade * 1.4);
      const headGrad = createSafeRadialGradient(
        ctx,
        px,
        py,
        0,
        px,
        py,
        headR,
        [
          [0, hsla(color, fade * 0.75 * alphaGain, hueDrift + i * 2, 24)],
          [0.5, hsla(color, fade * 0.28 * alphaGain, hueDrift, 6)],
          [1, `rgba(${OBSIDIAN_BG_RGB}, 0)`],
        ],
        hsla(color, fade * 0.4 * alphaGain, hueDrift),
      );
      ctx.beginPath();
      ctx.arc(px, py, headR, 0, TAU);
      ctx.fillStyle = headGrad;
      ctx.fill();
    }

    ctx.restore();
  }
}
