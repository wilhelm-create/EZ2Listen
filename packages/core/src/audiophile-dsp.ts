import {
  CROSSFEED_DELAY_SEC,
  CROSSFEED_DIRECT_GAIN,
  CROSSFEED_FEED_GAIN,
  CROSSFEED_LPF_HZ,
  DEFAULT_TUBE_WARMTH_DRIVE,
  buildTubeWarmthCurve,
} from './dsp-curves';

export type CrossfeedPreset = 'off' | 'natural' | 'studio';
export type WarmthMode = 'off' | 'tube-warmth' | 'tape-air';

export const CROSSFEED_PRESETS: readonly CrossfeedPreset[] = ['off', 'natural', 'studio'] as const;
export const WARMTH_MODES: readonly WarmthMode[] = ['off', 'tube-warmth', 'tape-air'] as const;

export const MIN_CROSSFEED_DELAY_SEC = 0;
export const MAX_CROSSFEED_DELAY_SEC = 0.001;
export const MIN_CROSSFEED_LPF_HZ = 250;
export const MAX_CROSSFEED_LPF_HZ = 2400;

export const STUDIO_CROSSFEED_DELAY_SEC = 0.00018;
export const STUDIO_CROSSFEED_LPF_HZ = 950;
export const STUDIO_CROSSFEED_DIRECT_GAIN = 0.86;
export const STUDIO_CROSSFEED_FEED_GAIN = 0.18;

export const TAPE_AIR_WARMTH_DRIVE = 0.22;
export const MIN_SHELF_GAIN_DB = -6;
export const MAX_SHELF_GAIN_DB = 6;

export interface NormalizedCrossfeedGains {
  directGain: number;
  feedGain: number;
  rmsGain: number;
}

export interface CrossfeedDspParams {
  preset: CrossfeedPreset;
  enabled: boolean;
  delaySec: number;
  lpfHz: number;
  directGain: number;
  feedGain: number;
  rmsGain: number;
}

export interface HarmonicShelfTarget {
  type: 'lowshelf' | 'highshelf';
  frequencyHz: number;
  gainDb: number;
}

export interface WarmthDspParams {
  mode: WarmthMode;
  enabled: boolean;
  drive: number;
  oversample: 'none' | '2x' | '4x';
  lowShelf: HarmonicShelfTarget;
  highShelf: HarmonicShelfTarget;
}

export interface AudiophileDspProfile {
  crossfeed: CrossfeedDspParams;
  warmth: WarmthDspParams;
  anyActive: boolean;
}

const CROSSFEED_PRESET_SET: ReadonlySet<string> = new Set(CROSSFEED_PRESETS);
const WARMTH_MODE_SET: ReadonlySet<string> = new Set(WARMTH_MODES);

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function isCrossfeedPreset(value: unknown): value is CrossfeedPreset {
  return typeof value === 'string' && CROSSFEED_PRESET_SET.has(value);
}

export function isWarmthMode(value: unknown): value is WarmthMode {
  return typeof value === 'string' && WARMTH_MODE_SET.has(value);
}

/**
 * Normalizes direct and cross-bleed linear gains to guarantee zero clipping
 * under RMS energy summation (`Math.hypot(directGain, feedGain) <= 1`) and
 * finite non-negative bounds `[0, 1]`.
 */
export function normalizeCrossfeedGains(direct: number, feed: number): NormalizedCrossfeedGains {
  const safeDirect = Number.isFinite(direct) ? clamp(direct, 0, 1) : 1;
  const safeFeed = Number.isFinite(feed) ? clamp(feed, 0, 1) : 0;
  const rms = Math.hypot(safeDirect, safeFeed);

  if (rms <= 1) {
    return {
      directGain: safeDirect,
      feedGain: safeFeed,
      rmsGain: rms,
    };
  }

  const directGain = safeDirect / rms;
  const feedGain = safeFeed / rms;
  return {
    directGain,
    feedGain,
    rmsGain: Math.hypot(directGain, feedGain),
  };
}

/**
 * Computes Web Audio Bauer/Meier headphone crossfeed parameters for a preset.
 *
 * - `'off'`: bit-transparent unity bypass (`directGain = 1`, `feedGain = 0`, `delaySec = 0`).
 * - `'natural'`: relaxed speaker-like acoustic stage matching `CROSSFEED_*` reference constants.
 * - `'studio'`: tighter nearfield mastering crossfeed (180 us, 950 Hz LPF, subtle bleed).
 *
 * Optional `intensityOverride` in `[0, 1]` scales non-off presets smoothly from bypass to full preset.
 */
export function computeCrossfeedPresetParams(
  preset: CrossfeedPreset,
  intensityOverride?: number,
): CrossfeedDspParams {
  const safePreset: CrossfeedPreset = isCrossfeedPreset(preset) ? preset : 'off';

  if (safePreset === 'off') {
    return {
      preset: 'off',
      enabled: false,
      delaySec: 0,
      lpfHz: CROSSFEED_LPF_HZ,
      directGain: 1,
      feedGain: 0,
      rmsGain: 1,
    };
  }

  const base =
    safePreset === 'studio'
      ? {
          delaySec: STUDIO_CROSSFEED_DELAY_SEC,
          lpfHz: STUDIO_CROSSFEED_LPF_HZ,
          directGain: STUDIO_CROSSFEED_DIRECT_GAIN,
          feedGain: STUDIO_CROSSFEED_FEED_GAIN,
        }
      : {
          delaySec: CROSSFEED_DELAY_SEC,
          lpfHz: CROSSFEED_LPF_HZ,
          directGain: CROSSFEED_DIRECT_GAIN,
          feedGain: CROSSFEED_FEED_GAIN,
        };

  const intensity =
    intensityOverride !== undefined && Number.isFinite(intensityOverride)
      ? clamp(intensityOverride, 0, 1)
      : 1;

  if (intensity === 0) {
    return {
      preset: safePreset,
      enabled: false,
      delaySec: 0,
      lpfHz: clamp(base.lpfHz, MIN_CROSSFEED_LPF_HZ, MAX_CROSSFEED_LPF_HZ),
      directGain: 1,
      feedGain: 0,
      rmsGain: 1,
    };
  }

  const scaledDirect = 1 + (base.directGain - 1) * intensity;
  const scaledFeed = base.feedGain * intensity;
  const normalized = normalizeCrossfeedGains(scaledDirect, scaledFeed);
  const delaySec = clamp(base.delaySec * intensity, MIN_CROSSFEED_DELAY_SEC, MAX_CROSSFEED_DELAY_SEC);
  const lpfHz = clamp(base.lpfHz, MIN_CROSSFEED_LPF_HZ, MAX_CROSSFEED_LPF_HZ);

  return {
    preset: safePreset,
    enabled: true,
    delaySec,
    lpfHz,
    directGain: normalized.directGain,
    feedGain: normalized.feedGain,
    rmsGain: normalized.rmsGain,
  };
}

/**
 * Computes harmonic saturation drive, oversampling, and subtle low/high shelving EQ targets
 * for the selected audiophile warmth mode.
 */
export function computeWarmthDspParams(mode: WarmthMode): WarmthDspParams {
  const safeMode: WarmthMode = isWarmthMode(mode) ? mode : 'off';

  if (safeMode === 'tube-warmth') {
    return {
      mode: 'tube-warmth',
      enabled: true,
      drive: clamp(DEFAULT_TUBE_WARMTH_DRIVE, 0, 1),
      oversample: '2x',
      lowShelf: {
        type: 'lowshelf',
        frequencyHz: 110,
        gainDb: clamp(1.5, MIN_SHELF_GAIN_DB, MAX_SHELF_GAIN_DB),
      },
      highShelf: {
        type: 'highshelf',
        frequencyHz: 9500,
        gainDb: clamp(-0.8, MIN_SHELF_GAIN_DB, MAX_SHELF_GAIN_DB),
      },
    };
  }

  if (safeMode === 'tape-air') {
    return {
      mode: 'tape-air',
      enabled: true,
      drive: clamp(TAPE_AIR_WARMTH_DRIVE, 0, 1),
      oversample: '2x',
      lowShelf: {
        type: 'lowshelf',
        frequencyHz: 95,
        gainDb: clamp(1.0, MIN_SHELF_GAIN_DB, MAX_SHELF_GAIN_DB),
      },
      highShelf: {
        type: 'highshelf',
        frequencyHz: 11500,
        gainDb: clamp(1.8, MIN_SHELF_GAIN_DB, MAX_SHELF_GAIN_DB),
      },
    };
  }

  return {
    mode: 'off',
    enabled: false,
    drive: 0,
    oversample: 'none',
    lowShelf: {
      type: 'lowshelf',
      frequencyHz: 110,
      gainDb: 0,
    },
    highShelf: {
      type: 'highshelf',
      frequencyHz: 9500,
      gainDb: 0,
    },
  };
}

/**
 * Builds the WaveShaperNode transfer curve for a warmth mode, or returns `null`
 * when mode is `'off'` so the WaveShaperNode stays in bit-transparent bypass.
 */
export function buildWarmthTransferCurve(
  mode: WarmthMode,
  samples = 1024,
): Float32Array<ArrayBuffer> | null {
  const params = computeWarmthDspParams(mode);
  if (!params.enabled || params.drive <= 0) {
    return null;
  }
  return buildTubeWarmthCurve(params.drive, samples);
}

/**
 * Resolves the combined Audiophile Headphone Crossfeed & Warmth DSP profile.
 */
export function resolveAudiophileDspProfile(
  crossfeed: CrossfeedPreset,
  warmth: WarmthMode,
  intensityOverride?: number,
): AudiophileDspProfile {
  const crossfeedParams = computeCrossfeedPresetParams(crossfeed, intensityOverride);
  const warmthParams = computeWarmthDspParams(warmth);
  return {
    crossfeed: crossfeedParams,
    warmth: warmthParams,
    anyActive: crossfeedParams.enabled || warmthParams.enabled,
  };
}

export function crossfeedPresetFromLegacyBoolean(enabled: unknown): CrossfeedPreset {
  return enabled === true ? 'natural' : 'off';
}

export function warmthModeFromLegacyBoolean(enabled: unknown): WarmthMode {
  return enabled === true ? 'tube-warmth' : 'off';
}

export function resolveCrossfeedPreset(
  preset: unknown,
  legacyEnabled?: unknown,
): CrossfeedPreset {
  if (isCrossfeedPreset(preset)) {
    return preset;
  }
  return crossfeedPresetFromLegacyBoolean(legacyEnabled);
}

export function resolveWarmthMode(mode: unknown, legacyEnabled?: unknown): WarmthMode {
  if (isWarmthMode(mode)) {
    return mode;
  }
  return warmthModeFromLegacyBoolean(legacyEnabled);
}
