import type { CosmicThemeId } from './cosmic-runner-themes';

export type AudioFeatureSource = 'live' | 'synthetic' | 'daily';

export interface AudioFeatures<TSource extends AudioFeatureSource = AudioFeatureSource> {
  bass: number;
  mid: number;
  treble: number;
  energy: number;
  flux: number;
  bassFlux?: number;
  highFlux?: number;
  isBeat: boolean;
  beatStrength: number;
  isDrop: boolean;
  source: TSource;
}

export interface SyntheticBinsOptions {
  seed?: number;
  bpm?: number;
  profile?: CosmicThemeId;
}

export interface BeatAnalyzerSyntheticSource extends SyntheticBinsOptions {
  source?: 'synthetic' | 'daily';
}

export interface BeatAnalyzerOptions {
  forceSynthetic?: boolean;
  synthetic?: BeatAnalyzerSyntheticSource | null;
}

const DEFAULT_BPM = 118;
const BEAT_COOLDOWN_SEC = 0.22;
const SILENCE_FALLBACK_DELAY_SEC = 1.0;
const RAW_SILENCE_THRESHOLD = 3.0;
const FLUX_HISTORY_LIMIT = 45;
const ADAPTIVE_STDDEV_K = 1.25;
const MIN_FLUX_THRESHOLD = 0.016;
const DROP_SUSTAIN_THRESHOLD_SEC = 1.2;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function gaussianBell(x: number, center: number, width: number): number {
  const d = (x - center) / width;
  return Math.exp(-(d * d));
}

function seedUnit(seed: number, salt: number): number {
  let x = ((seed >>> 0) ^ Math.imul(salt | 0, 0x9e3779b1)) >>> 0;
  x = Math.imul(x ^ (x >>> 15), 1 | x);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
}

/**
 * Generates deterministic 0-255 FFT-like frequency bins modelling a music track.
 * With no options, reproduces the default 118 BPM synthwave curve identically.
 */
export function createSyntheticBins(
  timeSec: number,
  size = 128,
  options?: SyntheticBinsOptions,
): Uint8Array {
  const safeSize = Math.max(16, Math.floor(size));
  const t = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0;
  const bins = new Uint8Array(safeSize);

  const hasCustomOptions =
    options !== undefined &&
    (options.seed !== undefined || options.bpm !== undefined || options.profile !== undefined);

  if (!hasCustomOptions) {
    const beatDuration = 60 / DEFAULT_BPM;
    const beatPos = t / beatDuration;
    const beatIndex = Math.floor(beatPos);
    const beatPhase = beatPos - beatIndex;

    const eighthPos = t / (beatDuration * 0.5);
    const eighthPhase = eighthPos - Math.floor(eighthPos);

    // Drop cycle every 30 seconds: intense chorus/drop between 18s and 25.5s
    const cyclePos = t % 30;
    const inDrop = cyclePos >= 18 && cyclePos < 25.5;
    const dropBuild =
      cyclePos >= 16 && cyclePos < 18 ? (cyclePos - 16) / 2 : inDrop ? 1 : 0;

    // Kick drum on beats (stronger on downbeats 1 & 3, melodic snare/chord accent on 2 & 4)
    const isDownbeat = beatIndex % 2 === 0;
    const kickEnv = Math.exp(-beatPhase * 5.8) * (isDownbeat ? 1.05 : 0.72);
    // Snare + melodic jump on beats 2 & 4
    const isBackbeat = beatIndex % 2 === 1;
    const snareEnv = isBackbeat ? Math.exp(-beatPhase * 7.5) : 0;
    // Crisp hi-hat on 8th notes
    const hihatEnv = Math.exp(-eighthPhase * 12.0);

    // Slowly evolving melodic chord centers & phrase contour across mid/treble
    const chordStep = Math.floor(beatIndex / 4) % 4;
    const melodyCenterA = 0.23 + chordStep * 0.045;
    const melodyCenterB = 0.4 + ((chordStep + 1) % 3) * 0.055;
    const phraseWave = 0.5 + 0.5 * Math.sin(t * 0.95);
    const arpPulse = 0.5 + 0.5 * Math.sin(t * 5.8 + chordStep * 1.1);
    const melodicJumpBoost = isBackbeat ? 1.45 : 0.75;

    const energyScale = inDrop ? 1.42 : 1.0 + dropBuild * 0.18;
    const baseFloor = inDrop ? 38 : 10;

    for (let i = 0; i < safeSize; i++) {
      const u = i / Math.max(1, safeSize - 1);

      const bassShape = Math.exp(-u * 6.5);
      const subGroove = (0.35 + 0.65 * Math.sin(beatPos * Math.PI * 0.5) ** 2) * 38;
      const subSustain = inDrop ? Math.exp(-u * 6.0) * 95 : 0;
      const kickLevel = bassShape * (205 * kickEnv + subGroove + 18) + subSustain;

      const snareShape = gaussianBell(u, 0.34, 0.14);
      const melodyShape =
        gaussianBell(u, melodyCenterA, 0.09) * (0.55 + 0.45 * arpPulse) +
        gaussianBell(u, melodyCenterB, 0.1) * (0.45 + 0.55 * phraseWave);
      const midLevel =
        snareShape * 128 * snareEnv +
        melodyShape * (inDrop ? 148 : 88 * melodicJumpBoost);

      const hatShape = gaussianBell(u, 0.76, 0.18);
      const shimmer =
        0.5 + 0.5 * Math.sin(u * 24 + t * 4.4) * Math.cos(u * 11 - t * 2.3);
      const trebleLevel =
        hatShape * (120 * hihatEnv * (isBackbeat ? 1.2 : 0.85) + (inDrop ? 48 : 10)) +
        (u > 0.5 ? shimmer * (inDrop ? 62 : 24 * phraseWave) : 0);

      const raw = (baseFloor + kickLevel + midLevel + trebleLevel) * energyScale;
      bins[i] = Math.max(0, Math.min(255, Math.round(raw)));
    }

    return bins;
  }

  // Seeded / BPM / Profile-aware deterministic synthesis
  const bpmRaw = options.bpm ?? DEFAULT_BPM;
  const bpm = Number.isFinite(bpmRaw) ? Math.min(200, Math.max(60, bpmRaw)) : DEFAULT_BPM;
  const seed = (options.seed ?? 0x51a7c0de) >>> 0;
  const profile: CosmicThemeId = options.profile ?? 'synthwave';

  const sA = seedUnit(seed, 1);
  const sB = seedUnit(seed, 2);
  const sC = seedUnit(seed, 3);
  const sD = seedUnit(seed, 4);

  const beatDuration = 60 / bpm;
  const beatPos = t / beatDuration;
  const beatIndex = Math.floor(beatPos);
  const beatPhase = beatPos - beatIndex;

  const subDiv = profile === 'techno' ? 0.25 : 0.5;
  const subPos = t / (beatDuration * subDiv);
  const subPhase = subPos - Math.floor(subPos);

  const dropPeriod = 28 + Math.floor(sA * 6); // 28..33s
  const dropStart = 16 + sB * 3; // 16..19s
  const dropEnd = dropStart + 7.5;
  const cyclePos = t % dropPeriod;
  const inDrop = cyclePos >= dropStart && cyclePos < dropEnd;
  const dropBuild =
    cyclePos >= dropStart - 2 && cyclePos < dropStart
      ? (cyclePos - (dropStart - 2)) / 2
      : inDrop
        ? 1
        : 0;

  const isDownbeat = beatIndex % 2 === 0;
  const isBackbeat = beatIndex % 2 === 1;

  const kickDecay = profile === 'techno' ? 6.8 : profile === 'lofi' ? 4.8 : profile === 'ambient' ? 4.2 : 5.8;
  const kickAccent = profile === 'techno' ? (beatIndex % 4 === 0 ? 1.15 : 0.96) : isDownbeat ? 1.05 : 0.74;
  const kickEnv = Math.exp(-beatPhase * kickDecay) * kickAccent;
  const snareEnv = isBackbeat ? Math.exp(-beatPhase * (profile === 'lofi' ? 6.0 : 7.5)) : 0;
  const hihatEnv = Math.exp(-subPhase * (profile === 'lofi' ? 9.5 : 12.5));

  const chordStep = (Math.floor(beatIndex / 4) + Math.floor(sC * 4)) % 4;
  const melodyCenterA = 0.2 + chordStep * 0.045 + sD * 0.03;
  const melodyCenterB = 0.39 + ((chordStep + 1) % 3) * 0.055 + sA * 0.03;
  const phraseWave = 0.5 + 0.5 * Math.sin(t * (0.8 + sB * 0.4) + sC * Math.PI * 2);
  const arpPulse = 0.5 + 0.5 * Math.sin(t * (4.8 + sD * 2.2) + chordStep * 1.1);
  const melodicJumpBoost = isBackbeat ? 1.42 : 0.78;

  const profileBassWeight = profile === 'techno' ? 1.16 : profile === 'lofi' ? 1.05 : profile === 'ambient' ? 0.88 : 1.0;
  const profileMidWeight = profile === 'lofi' ? 1.15 : profile === 'ambient' ? 1.22 : profile === 'techno' ? 0.92 : 1.0;
  const profileTrebleWeight = profile === 'techno' ? 1.18 : profile === 'lofi' ? 0.68 : profile === 'ambient' ? 0.95 : 1.0;

  const energyScale = inDrop ? 1.42 : 1.0 + dropBuild * 0.18;
  const baseFloor = inDrop ? 36 : profile === 'ambient' ? 14 : 10;

  for (let i = 0; i < safeSize; i++) {
    const u = i / Math.max(1, safeSize - 1);

    const bassShape = Math.exp(-u * 6.5);
    const subGroove = (0.35 + 0.65 * Math.sin(beatPos * Math.PI * 0.5 + sA * Math.PI) ** 2) * 38;
    const subSustain = inDrop ? Math.exp(-u * 6.0) * 95 : 0;
    const kickLevel =
      (bassShape * (205 * kickEnv + subGroove + 18) + subSustain) * profileBassWeight;

    const snareShape = gaussianBell(u, 0.34, 0.14);
    const melodyShape =
      gaussianBell(u, melodyCenterA, 0.095) * (0.55 + 0.45 * arpPulse) +
      gaussianBell(u, melodyCenterB, 0.105) * (0.45 + 0.55 * phraseWave);
    const midLevel =
      (snareShape * 124 * snareEnv +
        melodyShape * (inDrop ? 146 : 88 * melodicJumpBoost)) *
      profileMidWeight;

    const hatShape = gaussianBell(u, 0.76, 0.18);
    const shimmer =
      0.5 + 0.5 * Math.sin(u * 24 + t * 4.4 + sB * 6) * Math.cos(u * 11 - t * 2.3);
    const trebleLevel =
      (hatShape * (118 * hihatEnv * (isBackbeat ? 1.2 : 0.85) + (inDrop ? 46 : 10)) +
        (u > 0.5 ? shimmer * (inDrop ? 60 : 24 * phraseWave) : 0)) *
      profileTrebleWeight;

    const raw = (baseFloor + kickLevel + midLevel + trebleLevel) * energyScale;
    bins[i] = Math.max(0, Math.min(255, Math.round(raw)));
  }

  return bins;
}

/**
 * Pure audio feature extractor computing band energies, spectral flux,
 * adaptive beat triggers, sustained drop detection, and automatic synthetic
 * or deterministic daily fallback.
 */
class BeatAnalyzerImpl<TSource extends AudioFeatureSource = 'live' | 'synthetic'> {
  private prevBins: Float32Array | null = null;
  private fluxHistory: number[] = [];
  private beatCooldownSec = 0;
  private shortTermEnergy = 0.2;
  private longTermEnergy = 0.22;
  private energyInitialized = false;
  private dropSustainSec = 0;
  private silenceSec = 0;
  private syntheticTimeSec = 0;
  private usingSyntheticFallback = false;
  private forceSynthetic = false;
  private syntheticSource: BeatAnalyzerSyntheticSource | null = null;

  constructor(options?: BeatAnalyzerOptions) {
    if (options) {
      this.forceSynthetic = Boolean(options.forceSynthetic);
      if (options.synthetic) {
        this.syntheticSource = { ...options.synthetic };
      }
    }
  }

  setSyntheticSource(
    options: BeatAnalyzerSyntheticSource | null,
    forceSynthetic = true,
  ): void {
    if (options === null) {
      this.syntheticSource = null;
      this.forceSynthetic = false;
      this.prevBins = null;
      this.silenceSec = 0;
      return;
    }
    this.syntheticSource = { ...options };
    this.forceSynthetic = Boolean(forceSynthetic);
    this.prevBins = null;
    this.silenceSec = 0;
  }

  reset(): void {
    this.prevBins = null;
    this.fluxHistory = [];
    this.beatCooldownSec = 0;
    this.shortTermEnergy = 0.2;
    this.longTermEnergy = 0.22;
    this.energyInitialized = false;
    this.dropSustainSec = 0;
    this.silenceSec = 0;
    this.syntheticTimeSec = 0;
    this.usingSyntheticFallback = false;
  }

  analyze(bins: ArrayLike<number> | null, dtSec: number): AudioFeatures<TSource> {
    const dt = Number.isFinite(dtSec) ? Math.min(0.1, Math.max(0.001, dtSec)) : 1 / 60;

    let source: AudioFeatureSource = 'live';
    let activeBins: ArrayLike<number>;

    const synthSize = bins && bins.length >= 16 ? bins.length : 128;

    if (this.forceSynthetic) {
      this.usingSyntheticFallback = true;
      this.syntheticTimeSec += dt;
      activeBins = createSyntheticBins(
        this.syntheticTimeSec,
        synthSize,
        this.syntheticSource ?? undefined,
      );
      source = this.syntheticSource ? (this.syntheticSource.source ?? 'daily') : 'synthetic';
    } else if (!bins || bins.length === 0) {
      source = this.syntheticSource ? (this.syntheticSource.source ?? 'daily') : 'synthetic';
      this.usingSyntheticFallback = true;
      this.syntheticTimeSec += dt;
      activeBins = createSyntheticBins(
        this.syntheticTimeSec,
        128,
        this.syntheticSource ?? undefined,
      );
    } else {
      let rawSum = 0;
      for (let i = 0; i < bins.length; i++) {
        rawSum += bins[i] ?? 0;
      }
      const avgRaw = rawSum / bins.length;

      if (avgRaw < RAW_SILENCE_THRESHOLD) {
        this.silenceSec += dt;
        if (this.silenceSec > SILENCE_FALLBACK_DELAY_SEC) {
          source = this.syntheticSource ? (this.syntheticSource.source ?? 'daily') : 'synthetic';
          this.usingSyntheticFallback = true;
          this.syntheticTimeSec += dt;
          activeBins = createSyntheticBins(
            this.syntheticTimeSec,
            synthSize,
            this.syntheticSource ?? undefined,
          );
        } else {
          this.usingSyntheticFallback = false;
          activeBins = bins;
        }
      } else {
        this.silenceSec = 0;
        if (this.usingSyntheticFallback) {
          this.prevBins = null;
          this.usingSyntheticFallback = false;
        }
        activeBins = bins;
      }
    }

    const len = activeBins.length;
    const bassEnd = Math.max(1, Math.floor(len * 0.14));
    const midEnd = Math.max(bassEnd + 1, Math.floor(len * 0.52));

    let bassSum = 0;
    let midSum = 0;
    let trebleSum = 0;

    for (let i = 0; i < len; i++) {
      const normalized = clamp01((activeBins[i] ?? 0) / 255);
      if (i < bassEnd) {
        bassSum += normalized;
      } else if (i < midEnd) {
        midSum += normalized;
      } else {
        trebleSum += normalized;
      }
    }

    const bass = clamp01(bassSum / bassEnd);
    const midCount = Math.max(1, midEnd - bassEnd);
    const trebleCount = Math.max(1, len - midEnd);
    const mid = clamp01(midSum / midCount);
    const treble = clamp01(trebleSum / trebleCount);
    const energy = clamp01(bass * 0.44 + mid * 0.36 + treble * 0.2);

    // Compute weighted half-wave rectified spectral flux (overall, bass, and melodic high bands)
    let flux = 0;
    let bassFlux = 0;
    let highFlux = 0;
    if (!this.prevBins || this.prevBins.length !== len) {
      this.prevBins = new Float32Array(len);
      for (let i = 0; i < len; i++) {
        this.prevBins[i] = clamp01((activeBins[i] ?? 0) / 255);
      }
    } else {
      let diffSum = 0;
      let weightSum = 0;
      let bassDiffSum = 0;
      let highDiffSum = 0;
      for (let i = 0; i < len; i++) {
        const cur = clamp01((activeBins[i] ?? 0) / 255);
        const prev = this.prevBins[i] ?? 0;
        const delta = cur - prev;
        const weight = i < bassEnd ? 1.6 : i < midEnd ? 1.25 : 0.6;
        if (delta > 0) {
          diffSum += delta * weight;
          if (i < bassEnd) {
            bassDiffSum += delta;
          } else {
            highDiffSum += delta;
          }
        }
        weightSum += weight;
        this.prevBins[i] = cur;
      }
      flux = weightSum > 0 ? diffSum / weightSum : 0;
      bassFlux = bassDiffSum / bassEnd;
      highFlux = highDiffSum / Math.max(1, len - bassEnd);
    }

    // Adaptive beat threshold over rolling flux history
    this.beatCooldownSec = Math.max(0, this.beatCooldownSec - dt);

    let mean = 0;
    let stddev = 0;
    const histLen = this.fluxHistory.length;
    if (histLen > 0) {
      for (let i = 0; i < histLen; i++) {
        mean += this.fluxHistory[i]!;
      }
      mean /= histLen;

      let variance = 0;
      for (let i = 0; i < histLen; i++) {
        const d = this.fluxHistory[i]! - mean;
        variance += d * d;
      }
      stddev = Math.sqrt(variance / histLen);
    }

    const adaptiveThreshold = Math.max(MIN_FLUX_THRESHOLD, mean + ADAPTIVE_STDDEV_K * stddev);

    let isBeat = false;
    let beatStrength = 0;
    if (histLen >= 1 && flux > adaptiveThreshold && this.beatCooldownSec <= 0) {
      isBeat = true;
      this.beatCooldownSec = BEAT_COOLDOWN_SEC;
      beatStrength = clamp01(
        0.28 + (flux - adaptiveThreshold) / Math.max(0.06, adaptiveThreshold * 1.6),
      );
    }

    this.fluxHistory.push(flux);
    if (this.fluxHistory.length > FLUX_HISTORY_LIMIT) {
      this.fluxHistory.shift();
    }

    // Sustained drop detection relative to long-term average energy
    if (!this.energyInitialized && energy > 0.02) {
      this.shortTermEnergy = energy;
      this.longTermEnergy = Math.min(energy * 0.9, 0.32);
      this.energyInitialized = true;
    } else {
      const shortAlpha = 1 - Math.exp(-dt / 0.35);
      this.shortTermEnergy += (energy - this.shortTermEnergy) * shortAlpha;
      const longAlpha = 1 - Math.exp(-dt / 8.0);
      this.longTermEnergy += (energy - this.longTermEnergy) * longAlpha;
    }

    const dropActiveLevel =
      this.shortTermEnergy > Math.max(0.22, this.longTermEnergy * 1.22);
    if (dropActiveLevel) {
      this.dropSustainSec = Math.min(2.0, this.dropSustainSec + dt);
    } else {
      this.dropSustainSec = Math.max(0, this.dropSustainSec - dt * 1.6);
    }
    const isDrop = this.dropSustainSec > DROP_SUSTAIN_THRESHOLD_SEC;

    return {
      bass,
      mid,
      treble,
      energy,
      flux,
      bassFlux,
      highFlux,
      isBeat,
      beatStrength,
      isDrop,
      source: source as TSource,
    };
  }
}

export type BeatAnalyzer<TSource extends AudioFeatureSource = 'live' | 'synthetic'> =
  BeatAnalyzerImpl<TSource>;

export const BeatAnalyzer: {
  new (): BeatAnalyzerImpl<'live' | 'synthetic'>;
  new (options: BeatAnalyzerOptions): BeatAnalyzerImpl<AudioFeatureSource>;
} = BeatAnalyzerImpl;
