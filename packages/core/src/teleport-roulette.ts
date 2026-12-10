import {
  TELEPORT_MOODS,
  isTeleportMood,
  pickTeleportStation,
  type TeleportMood,
} from './teleport';
import type { AdFreeTier, Station } from './types';

export const TELEPORT_ROULETTE_MOODS = [
  'any',
  'late-night',
  'morning-coffee',
  'deep-focus',
  'roadtrip',
  'lossless-surprise',
] as const;

export type TeleportRouletteMood = (typeof TELEPORT_ROULETTE_MOODS)[number];
export type TeleportAnyMood = TeleportRouletteMood | TeleportMood;

const VALID_ROULETTE_MOODS: ReadonlySet<TeleportRouletteMood> = new Set<TeleportRouletteMood>(
  TELEPORT_ROULETTE_MOODS,
);

export function isTeleportRouletteMood(value: unknown): value is TeleportRouletteMood {
  return typeof value === 'string' && VALID_ROULETTE_MOODS.has(value as TeleportRouletteMood);
}

export function normalizeTeleportMood(value: unknown): TeleportMood {
  if (typeof value !== 'string') {
    return 'surprise';
  }
  const normalized = value.trim().toLowerCase();
  if (normalized === 'any' || normalized === 'surprise') {
    return 'surprise';
  }
  if (normalized === 'lossless-surprise' || normalized === 'audiophile-flac') {
    return 'audiophile-flac';
  }
  if (isTeleportMood(normalized)) {
    return normalized;
  }
  return 'surprise';
}

export function toCanonicalRouletteMood(mood: TeleportAnyMood | string): TeleportRouletteMood {
  const normalized = typeof mood === 'string' ? mood.trim().toLowerCase() : '';
  if (normalized === 'surprise' || normalized === 'any') {
    return 'any';
  }
  if (normalized === 'audiophile-flac' || normalized === 'lossless-surprise') {
    return 'lossless-surprise';
  }
  if (isTeleportRouletteMood(normalized)) {
    return normalized;
  }
  return 'any';
}

export const AD_FREE_CURATED_TIERS: readonly AdFreeTier[] = [
  'verified_zero_ads',
  'curated_protected',
  'royalty_free_safe',
] as const;

const AD_FREE_CURATED_TIER_SET: ReadonlySet<AdFreeTier> = new Set<AdFreeTier>(
  AD_FREE_CURATED_TIERS,
);

export interface AdFreeCuratedFilterOptions {
  lobbySafeOnly?: boolean;
  allowSoundscapes?: boolean;
}

export function isAdFreeCuratedStation(
  station: Station | null | undefined,
  options?: AdFreeCuratedFilterOptions,
): boolean {
  if (!station) {
    return false;
  }
  if (!AD_FREE_CURATED_TIER_SET.has(station.adFreeTier)) {
    return false;
  }
  if (!Array.isArray(station.streams) || station.streams.length === 0) {
    return false;
  }
  const hasValidStream = station.streams.some(
    (stream) => Boolean(stream && typeof stream.url === 'string' && stream.url.trim().length > 0),
  );
  if (!hasValidStream) {
    return false;
  }
  if (options?.lobbySafeOnly && station.lobbySafe !== true) {
    return false;
  }
  if (options?.allowSoundscapes === false && station.providerId === 'soundscape') {
    return false;
  }
  return true;
}

export interface TeleportRouletteOptions {
  excludeIds?: readonly string[];
  recentStationIds?: readonly string[];
  currentStationId?: string | null;
  lobbySafeOnly?: boolean;
  allowSoundscapes?: boolean;
  allowMoodFallback?: boolean;
}

const MOOD_KEYWORDS: Readonly<
  Record<Exclude<TeleportMood, 'surprise' | 'audiophile-flac'>, readonly string[]>
> = {
  'late-night': ['jazz', 'ambient', 'chill', 'lofi', 'downtempo', 'sleep', 'nocturne'],
  'morning-coffee': ['jazz', 'acoustic', 'indie', 'folk', 'bossa', 'mellow', 'fip', 'swiss'],
  'deep-focus': ['classical', 'piano', 'ambient', 'minimal', 'baroque', 'focus', 'binaural'],
  roadtrip: ['rock', 'electronic', 'synthwave', 'pop', 'eclectic', 'world'],
};

function extractTokens(station: Station): Set<string> {
  const tokens = new Set<string>();
  const rawSources: string[] = [
    ...station.tags,
    ...(station.moods ?? []),
    station.providerId,
    station.slug ?? '',
    station.id,
    station.name,
  ];
  for (const raw of rawSources) {
    if (!raw) continue;
    const lower = raw.trim().toLowerCase();
    if (!lower) continue;
    tokens.add(lower);
    if (lower === 'lo-fi' || lower === 'chillhop') {
      tokens.add('lofi');
    }
    if (lower === 'chillhop') {
      tokens.add('chill');
    }
    if (lower === 'nightride') {
      tokens.add('synthwave');
    }
    for (const part of lower.split(/[^a-z0-9]+/)) {
      if (part.length > 0) {
        tokens.add(part);
      }
    }
  }
  return tokens;
}

function filterMoodPool(adFreePool: readonly Station[], mood: TeleportMood): Station[] {
  if (adFreePool.length === 0) {
    return [];
  }
  if (mood === 'surprise') {
    const nonSoundscape = adFreePool.filter((station) => station.providerId !== 'soundscape');
    return nonSoundscape.length > 0 ? nonSoundscape : [...adFreePool];
  }
  if (mood === 'audiophile-flac') {
    const flacStations = adFreePool.filter(
      (station) =>
        station.providerId !== 'soundscape' &&
        station.streams.some((stream) => stream.codec === 'FLAC'),
    );
    if (flacStations.length > 0) {
      return flacStations;
    }
    return adFreePool.filter(
      (station) =>
        station.providerId !== 'soundscape' && extractTokens(station).has('flac'),
    );
  }
  const keywords = MOOD_KEYWORDS[mood];
  return adFreePool.filter((station) => {
    const tokens = extractTokens(station);
    return keywords.some((keyword) => tokens.has(keyword));
  });
}

export function getTeleportRoulettePool(
  stations: readonly Station[],
  mood: TeleportAnyMood | string,
  options?: TeleportRouletteOptions,
): Station[] {
  const adFreePool = stations.filter((station) =>
    isAdFreeCuratedStation(station, {
      lobbySafeOnly: options?.lobbySafeOnly,
      allowSoundscapes: options?.allowSoundscapes,
    }),
  );
  if (adFreePool.length === 0) {
    return [];
  }

  const normalizedMood = normalizeTeleportMood(mood);
  const moodPool = filterMoodPool(adFreePool, normalizedMood);
  if (moodPool.length > 0) {
    return moodPool;
  }

  if (options?.allowMoodFallback) {
    return filterMoodPool(adFreePool, 'surprise');
  }

  return [];
}

function buildCombinedExcludeIds(
  optionsOrExcludeIds?: TeleportRouletteOptions | readonly string[],
): string[] {
  if (!optionsOrExcludeIds) {
    return [];
  }
  const rawList: string[] = [];
  if (Array.isArray(optionsOrExcludeIds)) {
    for (const id of optionsOrExcludeIds) {
      if (typeof id === 'string' && id.trim().length > 0) {
        rawList.push(id.trim());
      }
    }
  } else {
    const opts = optionsOrExcludeIds as TeleportRouletteOptions;
    if (typeof opts.currentStationId === 'string' && opts.currentStationId.trim().length > 0) {
      rawList.push(opts.currentStationId.trim());
    }
    for (const id of opts.excludeIds ?? []) {
      if (typeof id === 'string' && id.trim().length > 0) {
        rawList.push(id.trim());
      }
    }
    for (const id of opts.recentStationIds ?? []) {
      if (typeof id === 'string' && id.trim().length > 0) {
        rawList.push(id.trim());
      }
    }
  }
  return Array.from(new Set(rawList));
}

export function pickTeleportRouletteStation(
  stations: readonly Station[],
  mood: TeleportAnyMood | string,
  optionsOrExcludeIds?: TeleportRouletteOptions | readonly string[],
  randomFn: () => number = Math.random,
): Station | null {
  const options: TeleportRouletteOptions | undefined = Array.isArray(optionsOrExcludeIds)
    ? undefined
    : (optionsOrExcludeIds as TeleportRouletteOptions | undefined);

  const adFreePool = stations.filter((station) =>
    isAdFreeCuratedStation(station, {
      lobbySafeOnly: options?.lobbySafeOnly,
      allowSoundscapes: options?.allowSoundscapes,
    }),
  );
  if (adFreePool.length === 0) {
    return null;
  }

  const normalizedMood = normalizeTeleportMood(mood);
  const combinedExcludeIds = buildCombinedExcludeIds(optionsOrExcludeIds);
  const moodPool = filterMoodPool(adFreePool, normalizedMood);

  if (moodPool.length > 0) {
    const immediateId = combinedExcludeIds[0];
    if (
      moodPool.length === 1 &&
      immediateId &&
      moodPool[0]?.id === immediateId &&
      options?.allowMoodFallback &&
      adFreePool.length > 1
    ) {
      const fallbackPool = filterMoodPool(adFreePool, 'surprise');
      return pickTeleportStation(fallbackPool, 'surprise', combinedExcludeIds, randomFn);
    }
    return pickTeleportStation(moodPool, normalizedMood, combinedExcludeIds, randomFn);
  }

  if (options?.allowMoodFallback) {
    const fallbackPool = filterMoodPool(adFreePool, 'surprise');
    return pickTeleportStation(fallbackPool, 'surprise', combinedExcludeIds, randomFn);
  }

  return null;
}

export const ANALOG_TUNER_DEFAULT_DURATION_MS = 220;
export const ANALOG_TUNER_MIN_DURATION_MS = 60;
export const ANALOG_TUNER_MAX_DURATION_MS = 1200;

export interface AnalogTunerSweepSpec {
  durationMs: number;
  durationSec: number;
  bandpassQ: number;
  bandpassStartHz: number;
  bandpassPeakHz: number;
  bandpassEndHz: number;
  carrierStartHz: number;
  carrierDipHz: number;
  carrierEndHz: number;
  staticPeakGain: number;
  carrierPeakGain: number;
  clickDurationSec: number;
}

export function computeAnalogTunerSweepSpec(
  durationMs: number = ANALOG_TUNER_DEFAULT_DURATION_MS,
): AnalogTunerSweepSpec {
  const finiteDuration = Number.isFinite(durationMs)
    ? durationMs
    : ANALOG_TUNER_DEFAULT_DURATION_MS;
  const clampedDurationMs = Math.min(
    ANALOG_TUNER_MAX_DURATION_MS,
    Math.max(ANALOG_TUNER_MIN_DURATION_MS, finiteDuration),
  );

  return {
    durationMs: clampedDurationMs,
    durationSec: clampedDurationMs / 1000,
    bandpassQ: 2.2,
    bandpassStartHz: 950,
    bandpassPeakHz: 2600,
    bandpassEndHz: 1450,
    carrierStartHz: 1360,
    carrierDipHz: 620,
    carrierEndHz: 980,
    staticPeakGain: 0.12,
    carrierPeakGain: 0.025,
    clickDurationSec: 0.008,
  };
}

export interface TeleportDeepLinkResult {
  shouldTeleport: boolean;
  mood: TeleportMood;
  rouletteMood: TeleportRouletteMood;
  tunerSoundEnabled: boolean | null;
}

function parseTunerFlag(tunerParam: string | null | undefined): boolean | null {
  if (typeof tunerParam !== 'string') {
    return null;
  }
  const normalized = tunerParam.trim().toLowerCase();
  if (normalized === '0' || normalized === 'off' || normalized === 'false' || normalized === 'no') {
    return false;
  }
  if (normalized === '1' || normalized === 'on' || normalized === 'true' || normalized === 'yes') {
    return true;
  }
  return null;
}

export function parseTeleportDeepLink(
  teleportParam: string | null | undefined,
  tunerParam?: string | null,
): TeleportDeepLinkResult {
  const tunerSoundEnabled = parseTunerFlag(tunerParam);
  if (typeof teleportParam !== 'string') {
    return {
      shouldTeleport: false,
      mood: 'surprise',
      rouletteMood: 'any',
      tunerSoundEnabled,
    };
  }

  const normalized = teleportParam.trim().toLowerCase();
  if (
    normalized === '1' ||
    normalized === 'true' ||
    normalized === 'yes' ||
    normalized === 'random' ||
    normalized === 'any' ||
    normalized === 'surprise'
  ) {
    return {
      shouldTeleport: true,
      mood: 'surprise',
      rouletteMood: 'any',
      tunerSoundEnabled,
    };
  }

  if (isTeleportMood(normalized) || isTeleportRouletteMood(normalized)) {
    const mood = normalizeTeleportMood(normalized);
    return {
      shouldTeleport: true,
      mood,
      rouletteMood: toCanonicalRouletteMood(mood),
      tunerSoundEnabled,
    };
  }

  return {
    shouldTeleport: false,
    mood: 'surprise',
    rouletteMood: 'any',
    tunerSoundEnabled,
  };
}

export interface BuildTeleportDeepLinkOptions {
  mood?: TeleportAnyMood;
  tunerSoundEnabled?: boolean;
}

export function buildTeleportDeepLink(
  baseUrl: string,
  options?: BuildTeleportDeepLinkOptions,
): string {
  const canonicalMood = options?.mood ? toCanonicalRouletteMood(options.mood) : 'any';
  const teleportValue = canonicalMood === 'any' ? '1' : canonicalMood;

  const isAbsolute = /^https?:\/\//i.test(baseUrl);
  const url = new URL(baseUrl, 'https://ez2listen.com');
  url.searchParams.set('teleport', teleportValue);
  if (typeof options?.tunerSoundEnabled === 'boolean') {
    url.searchParams.set('tuner', options.tunerSoundEnabled ? '1' : '0');
  }

  if (isAbsolute) {
    return url.toString();
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export { TELEPORT_MOODS };
