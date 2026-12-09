export type VisualizerModeId = 'mix' | 'kaleidoscope' | 'aurora' | 'prism' | 'nebula';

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
  intensity: number;
  reducedMotion: boolean;
  palette: ResolvedPalette;
  hueDrift: number;
  timeSec: number;
  phaseSec: number;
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
const LIVE_FFT_SIGNAL_THRESHOLD = 3;

const MIX_SCENES: readonly VisualizerSceneId[] = ['kaleidoscope', 'aurora', 'prism', 'nebula'];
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

    const rawBass = clamp01(bassWeight > 0 ? bassSum / (bassWeight * 255) : 0);
    const rawMid = clamp01(midCount > 0 ? (midSum / (midCount * 255)) * 1.12 : 0);
    const rawTreble = clamp01(trebleCount > 0 ? (trebleSum / (trebleCount * 255)) * 1.25 : 0);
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
    const rawFlux = clamp01(bassDelta * 2.5 + midDelta * 1.15 + energyDelta * 1.45);

    const bass = clamp01(smoothAsymmetric(prev.bass, rawBass, dt, 24, 8.5));
    const mid = clamp01(smoothAsymmetric(prev.mid, rawMid, dt, 20, 8.0));
    const treble = clamp01(smoothAsymmetric(prev.treble, rawTreble, dt, 22, 9.5));
    const energy = clamp01(smoothAsymmetric(prev.energy, rawEnergy, dt, 18, 7.5));

    const decayedFlux = prev.peakFlux * Math.exp(-dt * 8.5);
    const peakFlux = clamp01(Math.max(rawFlux, decayedFlux));

    const decayedBeat = prev.beat * Math.exp(-dt * 6.5);
    const isBeatHit =
      (bassDelta > 0.085 && rawBass > 0.3) ||
      (energyDelta > 0.11 && rawEnergy > 0.34) ||
      rawFlux > 0.28;
    const beatImpulse = isBeatHit
      ? clamp01(0.5 + rawFlux * 0.7 + rawBass * 0.35)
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
  private particles: NebulaParticle[] = [];
  private bokehOrbs: BokehOrb[] = [];
  private shockwaves: ShockwaveRing[] = [];
  private shockwaveCooldown = 0;
  private shockwaveHueToggle: 0 | 1 | 2 = 0;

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
  }

  reset(): void {
    this.timeSec = 0;
    this.phaseSec = 0;
    this.mixElapsedSec = 0;
    this.metrics = createZeroMetrics();
    this.spectrum.fill(0);
    this.shockwaveCooldown = 0;
    this.shockwaveHueToggle = 0;
    this.hasRenderedFrame = false;
    this.lastWidth = 0;
    this.lastHeight = 0;
    this.initPools();
  }

  getMetrics(): AudioReactiveMetrics {
    return { ...this.metrics };
  }

  getActiveMixScene(): VisualizerSceneId {
    const cycleIndex = Math.floor(this.mixElapsedSec / MIX_SCENE_DURATION_SEC) % MIX_SCENES.length;
    return MIX_SCENES[cycleIndex >= 0 ? cycleIndex : 0];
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
    const attack = 1 - Math.exp(-dt * 20);
    const release = 1 - Math.exp(-dt * 8.5);

    if (this.metrics.isLiveFft && bins && bins.length > 0) {
      const len = bins.length;
      for (let i = 0; i < SPECTRUM_BANDS; i += 1) {
        // Log-skewed sampling gives rich resolution in bass & mids
        const t0 = Math.pow(i / SPECTRUM_BANDS, 1.35);
        const t1 = Math.pow((i + 1) / SPECTRUM_BANDS, 1.35);
        const startIdx = Math.min(len - 1, Math.floor(t0 * len));
        const endIdx = Math.max(startIdx + 1, Math.min(len, Math.ceil(t1 * len)));
        let sum = 0;
        for (let j = startIdx; j < endIdx; j += 1) {
          sum += clamp(bins[j], 0, 255);
        }
        const target = clamp01(sum / ((endIdx - startIdx) * 255));
        const prev = this.spectrum[i];
        this.spectrum[i] = prev + (target - prev) * (target >= prev ? attack : release);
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
      const prev = this.spectrum[i];
      this.spectrum[i] = prev + (target - prev) * (target >= prev ? attack : release);
    }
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

    const energyBoost = input.isPlaying ? 0.55 + this.metrics.energy * 1.15 : 0.28;
    const effectiveDt = dt * motionScale;
    this.phaseSec += effectiveDt * energyBoost;
    this.mixElapsedSec += dt * (reducedMotion ? 0.4 : 1);

    const effectiveBeat = reducedMotion ? this.metrics.beat * 0.2 : this.metrics.beat;
    const effectiveFlux = reducedMotion ? this.metrics.peakFlux * 0.35 : this.metrics.peakFlux;

    this.updateSpectrum(input.bins, dt);
    this.updateShockwaves(effectiveDt, effectiveBeat, reducedMotion);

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
      const trailClearAlpha = reducedMotion
        ? 0.42
        : input.mode === 'kaleidoscope'
          ? 0.34
          : input.mode === 'aurora'
            ? 0.32
            : input.mode === 'prism'
              ? 0.28
              : input.mode === 'nebula'
                ? 0.24
                : 0.32;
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
      intensity,
      reducedMotion,
      palette,
      hueDrift,
      timeSec: this.timeSec,
      phaseSec: this.phaseSec,
    };

    // 2. Render active scene (or crossfaded Auto Mix scenes)
    if (input.mode === 'mix') {
      const totalCycle = MIX_SCENE_DURATION_SEC * MIX_SCENES.length;
      const wrapped = ((this.mixElapsedSec % totalCycle) + totalCycle) % totalCycle;
      const sceneIdx = Math.floor(wrapped / MIX_SCENE_DURATION_SEC) % MIX_SCENES.length;
      const nextIdx = (sceneIdx + 1) % MIX_SCENES.length;
      const sceneLocalSec = wrapped - sceneIdx * MIX_SCENE_DURATION_SEC;

      const fadeStart = MIX_SCENE_DURATION_SEC - MIX_CROSSFADE_DURATION_SEC;
      if (sceneLocalSec >= fadeStart) {
        const blend = smoothstep(fadeStart, MIX_SCENE_DURATION_SEC, sceneLocalSec);
        const currAlpha = 1 - blend;
        const nextAlpha = blend;
        if (currAlpha > 0.01) {
          this.renderSceneById(MIX_SCENES[sceneIdx], { ...baseSceneCtx, alpha: currAlpha });
        }
        if (nextAlpha > 0.01) {
          this.renderSceneById(MIX_SCENES[nextIdx], { ...baseSceneCtx, alpha: nextAlpha });
        }
      } else {
        this.renderSceneById(MIX_SCENES[sceneIdx], { ...baseSceneCtx, alpha: 1 });
      }

      // Subtle crystalline kaleidoscope shimmer accent on strong beats when another scene leads
      if (
        !reducedMotion &&
        effectiveBeat > 0.34 &&
        MIX_SCENES[sceneIdx] !== 'kaleidoscope'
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
      intensity,
      palette,
      hueDrift,
      phaseSec,
      alpha,
    } = rc;

    // 12 seamless mirror-wedge slices whose angular aperture breathes smoothly with bass & beat
    const sliceCount = 12;
    const wedgeAngle = TAU / sliceCount;
    const outerRadius = minDim * (0.44 + metrics.bass * 0.08 * intensity + effectiveBeat * 0.05 * intensity);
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
    const innerRayR = minDim * (0.065 + metrics.bass * 0.03);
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
    const expansion = 1 + metrics.bass * 0.24 * intensity + effectiveBeat * 0.18 * intensity;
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
}
