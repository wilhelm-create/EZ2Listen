import type { Station } from './types';

export type TeleportMood =
  | 'surprise'
  | 'late-night'
  | 'morning-coffee'
  | 'deep-focus'
  | 'roadtrip'
  | 'audiophile-flac';

export const TELEPORT_MOODS: readonly TeleportMood[] = [
  'surprise',
  'late-night',
  'morning-coffee',
  'deep-focus',
  'roadtrip',
  'audiophile-flac',
] as const;

const VALID_TELEPORT_MOODS: ReadonlySet<TeleportMood> = new Set<TeleportMood>(TELEPORT_MOODS);

export function isTeleportMood(value: unknown): value is TeleportMood {
  return typeof value === 'string' && VALID_TELEPORT_MOODS.has(value as TeleportMood);
}

const MOOD_TAG_KEYWORDS: Readonly<
  Record<Exclude<TeleportMood, 'surprise' | 'audiophile-flac'>, readonly string[]>
> = {
  'late-night': ['jazz', 'ambient', 'chill', 'lofi', 'downtempo', 'sleep', 'nocturne'],
  'morning-coffee': ['jazz', 'acoustic', 'indie', 'folk', 'bossa', 'mellow', 'fip', 'swiss'],
  'deep-focus': ['classical', 'piano', 'ambient', 'minimal', 'baroque', 'focus', 'binaural'],
  roadtrip: ['rock', 'electronic', 'synthwave', 'pop', 'eclectic', 'world'],
};

function extractStationTokens(station: Station): Set<string> {
  const tokens = new Set<string>();
  const rawSources: string[] = [
    ...station.tags,
    ...(station.moods ?? []),
    station.providerId,
    station.slug ?? '',
    station.id,
  ];

  for (const raw of rawSources) {
    if (!raw) continue;
    const normalized = raw.trim().toLowerCase();
    if (!normalized) continue;
    tokens.add(normalized);

    if (normalized === 'lo-fi' || normalized === 'chillhop') {
      tokens.add('lofi');
    }
    if (normalized === 'chillhop') {
      tokens.add('chill');
    }
    if (normalized === 'nightride') {
      tokens.add('synthwave');
    }

    const parts = normalized.split(/[^a-z0-9]+/);
    for (const part of parts) {
      if (part.length > 0) {
        tokens.add(part);
      }
    }
  }

  // Also check station name for explicit signature keywords like nocturne / bossa / mellow / baroque / synthwave
  const lowerName = station.name.trim().toLowerCase();
  for (const part of lowerName.split(/[^a-z0-9]+/)) {
    if (part.length > 0) {
      tokens.add(part);
    }
  }

  return tokens;
}

function filterCandidatesByMood(stations: readonly Station[], mood: TeleportMood): Station[] {
  if (stations.length === 0) {
    return [];
  }

  if (mood === 'surprise') {
    const nonSoundscape = stations.filter((station) => station.providerId !== 'soundscape');
    return nonSoundscape.length > 0 ? nonSoundscape : [...stations];
  }

  if (mood === 'audiophile-flac') {
    const flacStreamStations = stations.filter(
      (station) =>
        station.providerId !== 'soundscape' &&
        station.streams.some((stream) => stream.codec === 'FLAC'),
    );
    if (flacStreamStations.length > 0) {
      return flacStreamStations;
    }
    return stations.filter(
      (station) =>
        station.providerId !== 'soundscape' && extractStationTokens(station).has('flac'),
    );
  }

  const keywords = MOOD_TAG_KEYWORDS[mood];
  return stations.filter((station) => {
    const tokens = extractStationTokens(station);
    return keywords.some((keyword) => tokens.has(keyword));
  });
}

function pickRandomItem(
  pool: readonly Station[],
  randomFn: () => number,
): Station | null {
  if (pool.length === 0) {
    return null;
  }
  const raw = randomFn();
  const safeRandom = Number.isFinite(raw) ? Math.min(0.999999999, Math.max(0, raw)) : 0;
  const index = Math.floor(safeRandom * pool.length);
  return pool[index] ?? pool[0] ?? null;
}

/**
 * Pure station selector for "Teleport / Radio Roulette".
 * - Filters candidates by `mood`.
 * - Excludes `excludeIds` (current + recent teleport history) unless doing so leaves 0 candidates,
 *   in which case it falls back gracefully to matching stations (still avoiding `excludeIds[0]`
 *   when 2+ matching stations exist so consecutive teleports never replay the same station).
 */
export function pickTeleportStation(
  stations: readonly Station[],
  mood: TeleportMood,
  excludeIds?: readonly string[],
  randomFn: () => number = Math.random,
): Station | null {
  const matching = filterCandidatesByMood(stations, mood);
  if (matching.length === 0) {
    return null;
  }

  const validExcludes = (excludeIds ?? []).filter(
    (id): id is string => typeof id === 'string' && id.trim().length > 0,
  );
  if (validExcludes.length === 0) {
    return pickRandomItem(matching, randomFn);
  }

  const excludeSet = new Set(validExcludes);
  const unvisited = matching.filter((station) => !excludeSet.has(station.id));
  if (unvisited.length > 0) {
    return pickRandomItem(unvisited, randomFn);
  }

  // Graceful fallback when all matching stations were recently visited:
  // If 2+ matching stations exist, still avoid the immediate first excluded ID (current station).
  const immediateCurrentId = validExcludes[0];
  if (matching.length > 1 && immediateCurrentId) {
    const withoutImmediate = matching.filter((station) => station.id !== immediateCurrentId);
    if (withoutImmediate.length > 0) {
      return pickRandomItem(withoutImmediate, randomFn);
    }
  }

  return pickRandomItem(matching, randomFn);
}
