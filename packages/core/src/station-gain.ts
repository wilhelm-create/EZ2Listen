export const MIN_STATION_GAIN_DB = -12;
export const MAX_STATION_GAIN_DB = 6;
export const DEFAULT_STATION_GAIN_DB = 0;
export const STATION_GAIN_STEP_DB = 0.5;
export const MAX_STATION_GAIN_MEMORY_ENTRIES = 200;

export const CROSSFADE_DURATION_OPTIONS_SECONDS = [0, 1.5, 3, 5] as const;
export const CROSSFADE_DURATION_OPTIONS_MS = [0, 1500, 3000, 5000] as const;
export const MAX_CROSSFADE_MS = 5000;

export type StationGainMemoryMap = Record<string, number>;
export type CrossfadeDurationSeconds = (typeof CROSSFADE_DURATION_OPTIONS_SECONDS)[number];
export type CrossfadeCurve = 'equal-power' | 'linear';

export interface CrossfadeEnvelope {
  progress: number;
  fadeOutGain: number;
  fadeInGain: number;
}

/**
 * Clamps a per-station gain offset to [-12, +6] dB and snaps to 0.5 dB steps.
 * Non-finite inputs fall back to 0 dB.
 */
export function clampStationGainDb(db: number): number {
  const safeDb = Number.isFinite(db) ? db : DEFAULT_STATION_GAIN_DB;
  const clamped = Math.min(MAX_STATION_GAIN_DB, Math.max(MIN_STATION_GAIN_DB, safeDb));
  const invStep = 1 / STATION_GAIN_STEP_DB;
  const snapped = Math.round(clamped * invStep) / invStep;
  return snapped === 0 ? 0 : snapped;
}

/**
 * Converts a clamped per-station dB offset into a linear amplitude multiplier.
 */
export function gainDbToLinearMultiplier(db: number): number {
  return 10 ** (clampStationGainDb(db) / 20);
}

/**
 * Clamps a crossfade duration in milliseconds to [0, 5000].
 */
export function clampCrossfadeMs(ms: number): number {
  const safeMs = Number.isFinite(ms) ? ms : 0;
  const clamped = Math.min(MAX_CROSSFADE_MS, Math.max(0, safeMs));
  return clamped === 0 ? 0 : clamped;
}

/**
 * Converts a crossfade duration in seconds to clamped milliseconds.
 */
export function crossfadeSecondsToMs(seconds: number): number {
  if (!Number.isFinite(seconds)) return 0;
  return clampCrossfadeMs(Math.round(seconds * 1000));
}

/**
 * Converts a clamped crossfade duration in milliseconds to seconds.
 */
export function crossfadeMsToSeconds(ms: number): number {
  return clampCrossfadeMs(ms) / 1000;
}

/**
 * Reads a station's saved gain offset (in dB), defaulting to 0 dB when absent.
 */
export function getStationGainDb(map: StationGainMemoryMap, stationId: string): number {
  if (!stationId || !Object.prototype.hasOwnProperty.call(map, stationId)) {
    return DEFAULT_STATION_GAIN_DB;
  }
  const value = map[stationId];
  return typeof value === 'number' ? clampStationGainDb(value) : DEFAULT_STATION_GAIN_DB;
}

function evictOldestEntries(
  map: StationGainMemoryMap,
  maxEntries: number,
): StationGainMemoryMap {
  const limit = Number.isFinite(maxEntries) ? Math.max(0, Math.floor(maxEntries)) : 0;
  if (limit === 0) return {};
  const keys = Object.keys(map);
  if (keys.length <= limit) return map;
  const excess = keys.length - limit;
  const trimmed: StationGainMemoryMap = {};
  for (let i = excess; i < keys.length; i += 1) {
    const key = keys[i];
    if (key !== undefined) {
      const val = map[key];
      if (val !== undefined) {
        trimmed[key] = val;
      }
    }
  }
  return trimmed;
}

/**
 * Inserts or updates a station's dB gain offset while refreshing its LRU recency
 * and evicting the oldest entries if the map exceeds `maxEntries`.
 */
export function upsertStationGainMemory(
  map: StationGainMemoryMap,
  stationId: string,
  gainDb: number,
  maxEntries = MAX_STATION_GAIN_MEMORY_ENTRIES,
): StationGainMemoryMap {
  if (!stationId) {
    return { ...map };
  }
  const clamped = clampStationGainDb(gainDb);
  const next: StationGainMemoryMap = {};
  for (const [key, value] of Object.entries(map)) {
    if (key !== stationId && typeof value === 'number' && Number.isFinite(value)) {
      next[key] = clampStationGainDb(value);
    }
  }
  next[stationId] = clamped;
  return evictOldestEntries(next, maxEntries);
}

/**
 * Removes a station's saved dB gain offset from the memory map.
 */
export function removeStationGainMemory(
  map: StationGainMemoryMap,
  stationId: string,
): StationGainMemoryMap {
  if (!stationId || !Object.prototype.hasOwnProperty.call(map, stationId)) {
    return map;
  }
  const next: StationGainMemoryMap = {};
  for (const [key, value] of Object.entries(map)) {
    if (key !== stationId) {
      next[key] = value;
    }
  }
  return next;
}

/**
 * Sanitizes an untrusted persisted station gain map, clamping all dB values
 * and enforcing the bounded LRU entry limit.
 */
export function sanitizeStationGainMemoryMap(
  raw: unknown,
  maxEntries = MAX_STATION_GAIN_MEMORY_ENTRIES,
): StationGainMemoryMap {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }
  const next: StationGainMemoryMap = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (key.length > 0 && typeof value === 'number' && Number.isFinite(value)) {
      next[key] = clampStationGainDb(value);
    }
  }
  return evictOldestEntries(next, maxEntries);
}

/**
 * Computes normalized fade-out and fade-in gain multipliers for a crossfade
 * progress value in [0, 1].
 */
export function computeCrossfadeEnvelope(
  progress: number,
  curve: CrossfadeCurve = 'equal-power',
): CrossfadeEnvelope {
  const safeProgress = Number.isFinite(progress) ? Math.min(1, Math.max(0, progress)) : 0;
  const p = safeProgress === 0 ? 0 : safeProgress;

  if (p === 0) {
    return { progress: 0, fadeOutGain: 1, fadeInGain: 0 };
  }
  if (p === 1) {
    return { progress: 1, fadeOutGain: 0, fadeInGain: 1 };
  }

  if (curve === 'linear') {
    return {
      progress: p,
      fadeOutGain: 1 - p,
      fadeInGain: p,
    };
  }

  const angle = p * (Math.PI / 2);
  return {
    progress: p,
    fadeOutGain: Math.cos(angle),
    fadeInGain: Math.sin(angle),
  };
}

/**
 * Computes the crossfade envelope at `elapsedMs` into a `durationMs` transition.
 */
export function interpolateCrossfadeStep(
  elapsedMs: number,
  durationMs: number,
  curve: CrossfadeCurve = 'equal-power',
): CrossfadeEnvelope {
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    return computeCrossfadeEnvelope(1, curve);
  }
  const safeElapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  const progress = Math.min(1, safeElapsed / durationMs);
  return computeCrossfadeEnvelope(progress, curve);
}
