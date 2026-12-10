import type { EmbedPreset, Station } from '@ez2listen/core';

/**
 * Pure station-list logic for the `/embed` widget (guest guidebook iframe).
 *
 * Pipeline: filter (lobby-safe / country / soundscape rules) -> dedupe by normalized
 * display name (keeping the best variant) -> rank by preset relevance.
 * Plus guarded localStorage helpers for favorites, recents and the last station per preset.
 */

export type StationNameGetter = (station: Station) => string;

const defaultName: StationNameGetter = (station) => station.name;

export interface EmbedStationFilterInput {
  stations: readonly Station[];
  /** Effective preset (already forced to `lobby-safe` when the embed is locked). */
  preset: EmbedPreset;
  /** True when the embed URL itself requested `preset=lobby-safe` (cannot be unlocked). */
  lockedLobbySafe: boolean;
  /** `EMBED_PRESET_META[preset].lobbySafeOnly`. */
  lobbySafeOnly: boolean;
  preferredStationIds: readonly string[];
  /** Upper-case ISO country (already validated) or null. */
  country: string | null;
  /** Soundscape id from `?soundscape=` (without the `soundscape:` prefix) or null. */
  soundscapeId: string | null;
}

export interface EmbedStationListInput extends EmbedStationFilterInput {
  getName?: StationNameGetter;
}

export interface EmbedStationList {
  /** Deduped stations, ordered by preset relevance. */
  stations: Station[];
  /**
   * Maps every id (and lower-cased slug) of a station that passed the filter to the id of the
   * variant that was kept. Kept ids map to themselves. Use `resolveEmbedStationId` to look up.
   */
  aliases: ReadonlyMap<string, string>;
}

export function isLobbySafeOnlyList(input: Pick<EmbedStationFilterInput, 'preset' | 'lockedLobbySafe' | 'lobbySafeOnly'>): boolean {
  return input.lockedLobbySafe || input.preset === 'lobby-safe' || input.lobbySafeOnly;
}

function soundscapeTargetId(soundscapeId: string | null): string | null {
  return soundscapeId ? `soundscape:${soundscapeId}` : null;
}

/**
 * Visibility rules (unchanged from the original widget):
 * - lobby-safe (locked, effective or meta.lobbySafeOnly): ONLY `lobbySafe === true` stations;
 * - otherwise: verified zero-ad / royalty-free, plus `curated_protected` stations of `country`;
 * - then narrowed to preferred ids, local stations and the requested soundscape when any exist.
 */
export function filterEmbedStations(input: EmbedStationFilterInput): Station[] {
  const { stations, country } = input;
  const base = isLobbySafeOnlyList(input)
    ? stations.filter((s) => s.lobbySafe === true)
    : stations.filter(
        (s) =>
          s.adFreeTier === 'verified_zero_ads' ||
          s.adFreeTier === 'royalty_free_safe' ||
          (country !== null &&
            s.countryCode?.toUpperCase() === country &&
            s.adFreeTier === 'curated_protected'),
      );

  const preferred = new Set(input.preferredStationIds);
  const target = soundscapeTargetId(input.soundscapeId);
  const prioritized = base.filter(
    (s) =>
      preferred.has(s.id) ||
      (country !== null && s.countryCode?.toUpperCase() === country) ||
      (target !== null && s.id === target),
  );
  return prioritized.length > 0 ? prioritized : base;
}

/** Lower-cases and strips diacritics (incl. Romanian ș/ț comma-below and cedilla forms). */
export function foldText(value: string): string {
  return value.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

const QUALITY_WORDS = 'hq|hd|lq|hi-?fi|aac\\+?|mp3|ogg|opus|flac|stereo|mono';
const BRACKETED_QUALITY = new RegExp(
  `[([]\\s*(?:\\d{2,3}\\s*(?:k|kb|kbps|kbit/s)?|${QUALITY_WORDS})(?:\\s+(?:\\d{2,3}\\s*(?:k|kb|kbps|kbit/s)?|${QUALITY_WORDS}))*\\s*[)\\]]`,
  'g',
);
const BARE_BITRATE = /\b\d{2,3}\s*(?:k|kb|kbps|kbit\/s)(?![\p{L}\p{N}])/gu;
const BARE_QUALITY = /(?<![\p{L}\p{N}])(?:hq|hd|lq)(?![\p{L}\p{N}])/gu;

/**
 * Dedupe key for a display name: case, diacritics, punctuation, whitespace and quality/bitrate
 * suffixes such as "(128k)", "[96 kbps]", "HQ" or "(AAC+)" are ignored.
 */
export function normalizeStationNameKey(name: string): string {
  return foldText(name)
    .replace(BRACKETED_QUALITY, ' ')
    .replace(BARE_BITRATE, ' ')
    .replace(BARE_QUALITY, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function hasHttpsStream(station: Station): boolean {
  return station.streams.some((stream) => stream.url.trim().toLowerCase().startsWith('https://'));
}

function maxBitrate(station: Station): number {
  return station.streams.reduce((max, stream) => Math.max(max, stream.bitrateKbps ?? 0), 0);
}

const AD_FREE_TIER_RANK: Record<Station['adFreeTier'], number> = {
  verified_zero_ads: 3,
  royalty_free_safe: 3,
  curated_protected: 2,
  unverified_commercial: 1,
};

/** Positive when `a` is the better variant. Order: preferred id > https > bitrate > ad-free tier. */
function compareVariants(a: Station, b: Station, preferred: ReadonlySet<string>): number {
  const aPref = preferred.has(a.id) ? 1 : 0;
  const bPref = preferred.has(b.id) ? 1 : 0;
  if (aPref !== bPref) return aPref - bPref;
  const aHttps = hasHttpsStream(a) ? 1 : 0;
  const bHttps = hasHttpsStream(b) ? 1 : 0;
  if (aHttps !== bHttps) return aHttps - bHttps;
  const bitrateDiff = maxBitrate(a) - maxBitrate(b);
  if (bitrateDiff !== 0) return bitrateDiff;
  return (AD_FREE_TIER_RANK[a.adFreeTier] ?? 0) - (AD_FREE_TIER_RANK[b.adFreeTier] ?? 0);
}

export interface DedupeResult {
  stations: Station[];
  aliases: Map<string, string>;
}

/**
 * Collapses stations sharing an id or a normalized display name into a single entry (the best
 * variant, see `compareVariants`; ties keep the first one). Output keeps first-seen group order.
 */
export function dedupeEmbedStations(
  stations: readonly Station[],
  preferredIds: readonly string[] = [],
  getName: StationNameGetter = defaultName,
): DedupeResult {
  const preferred = new Set(preferredIds);
  const groups: Station[][] = [];
  const groupByKey = new Map<string, Station[]>();

  for (const station of stations) {
    const nameKey = normalizeStationNameKey(getName(station));
    const idKey = `id:${station.id}`;
    const existing = groupByKey.get(idKey) ?? (nameKey ? groupByKey.get(`name:${nameKey}`) : undefined);
    if (existing) {
      existing.push(station);
      groupByKey.set(idKey, existing);
      if (nameKey && !groupByKey.has(`name:${nameKey}`)) groupByKey.set(`name:${nameKey}`, existing);
      continue;
    }
    const group = [station];
    groups.push(group);
    groupByKey.set(idKey, group);
    if (nameKey) groupByKey.set(`name:${nameKey}`, group);
  }

  const result: Station[] = [];
  const aliases = new Map<string, string>();
  for (const group of groups) {
    let best = group[0] as Station;
    for (const candidate of group.slice(1)) {
      if (compareVariants(candidate, best, preferred) > 0) best = candidate;
    }
    result.push(best);
    for (const member of group) {
      aliases.set(member.id, best.id);
      if (member.slug) {
        const slugKey = `slug:${member.slug.toLowerCase()}`;
        if (!aliases.has(slugKey)) aliases.set(slugKey, best.id);
      }
    }
    aliases.set(best.id, best.id);
  }
  return { stations: result, aliases };
}

/** Tag / mood hints that make a station relevant for a preset (matched as substrings). */
export const EMBED_PRESET_MOOD_HINTS: Record<EmbedPreset, readonly string[]> = {
  sleep: [
    'sleep', 'ambient', 'drone', 'rain', 'ocean', 'calm', 'relax', 'space', 'noise', 'generative',
    'meditation', 'binaural', 'piano', 'crickets', 'thunder', 'train',
  ],
  chill: [
    'chill', 'mellow', 'downtempo', 'lounge', 'lofi', 'lo-fi', 'cozy', 'groove', 'vaporwave',
    'vinyl', 'cafe', 'bistro', 'generative', 'acoustic', 'folk', 'balkan', 'calm', 'relax',
    'jazz', 'soul', 'bossa', 'warm',
  ],
  jazz: ['jazz', 'soul', 'swing', 'bossa', 'blues', 'funk', 'bebop'],
  classical: [
    'classical', 'classic', 'orchestra', 'orchestral', 'piano', 'baroque', 'symphon', 'opera',
    'early-music', 'bach', 'chamber',
  ],
  'lobby-safe': ['lobby-safe', 'procedural', 'generative'],
};

const SPOKEN_WORD_TAGS: readonly string[] = ['news', 'talk', 'sport', 'politic', 'stiri', 'actualitati'];
const CALM_PRESETS: ReadonlySet<EmbedPreset> = new Set<EmbedPreset>(['sleep', 'chill', 'jazz', 'classical']);

function stationTokens(station: Station): string[] {
  return [...station.tags, ...(station.moods ?? [])].map((token) => foldText(token).replace(/\s+/g, '-'));
}

export function isSpokenWordStation(station: Station): boolean {
  const tokens = stationTokens(station);
  return tokens.some((token) => SPOKEN_WORD_TAGS.some((tag) => token.includes(tag)));
}

export function matchesPresetMood(station: Station, preset: EmbedPreset): boolean {
  const hints = EMBED_PRESET_MOOD_HINTS[preset];
  const tokens = stationTokens(station);
  return tokens.some((token) => hints.some((hint) => token.includes(hint)));
}

export interface EmbedRankOptions {
  preset: EmbedPreset;
  preferredStationIds: readonly string[];
  country: string | null;
  soundscapeId: string | null;
  getName?: StationNameGetter;
}

/**
 * Preset relevance order:
 * 0 requested soundscape, 1 preferredStationIds (in meta order), 2 mood-matching tags,
 * 3 everything else, 4 news/talk (only for sleep/chill/jazz/classical).
 * Inside tiers 2-4 local (country) stations come first, then alphabetical.
 */
export function rankEmbedStations(stations: readonly Station[], options: EmbedRankOptions): Station[] {
  const getName = options.getName ?? defaultName;
  const preferredIndex = new Map<string, number>();
  options.preferredStationIds.forEach((id, idx) => {
    if (!preferredIndex.has(id)) preferredIndex.set(id, idx);
  });
  const target = soundscapeTargetId(options.soundscapeId);
  const demoteSpoken = CALM_PRESETS.has(options.preset);

  const tierOf = (station: Station): number => {
    if (target !== null && station.id === target) return 0;
    if (preferredIndex.has(station.id)) return 1;
    if (demoteSpoken && isSpokenWordStation(station)) return 4;
    if (matchesPresetMood(station, options.preset)) return 2;
    return 3;
  };
  const isLocal = (station: Station): boolean =>
    options.country !== null && station.countryCode?.toUpperCase() === options.country;

  return stations
    .map((station, index) => ({ station, index, tier: tierOf(station), local: isLocal(station) }))
    .sort((a, b) => {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.tier === 1) {
        return (preferredIndex.get(a.station.id) ?? 0) - (preferredIndex.get(b.station.id) ?? 0);
      }
      if (a.local !== b.local) return a.local ? -1 : 1;
      const byName = getName(a.station).localeCompare(getName(b.station));
      return byName !== 0 ? byName : a.index - b.index;
    })
    .map((entry) => entry.station);
}

/** Full pipeline used by the widget: filter -> dedupe -> rank. */
export function buildEmbedStationList(input: EmbedStationListInput): EmbedStationList {
  const getName = input.getName ?? defaultName;
  const filtered = filterEmbedStations(input);
  const target = soundscapeTargetId(input.soundscapeId);
  const preferredForDedupe = target ? [target, ...input.preferredStationIds] : [...input.preferredStationIds];
  const { stations, aliases } = dedupeEmbedStations(filtered, preferredForDedupe, getName);
  const ranked = rankEmbedStations(stations, {
    preset: input.preset,
    preferredStationIds: input.preferredStationIds,
    country: input.country,
    soundscapeId: input.soundscapeId,
    getName,
  });
  return { stations: ranked, aliases };
}

/** Resolves a station id (or slug) to the id of the visible variant, or null if not visible. */
export function resolveEmbedStationId(
  list: EmbedStationList,
  id: string | null | undefined,
): string | null {
  if (!id) return null;
  return list.aliases.get(id) ?? list.aliases.get(`slug:${id.toLowerCase()}`) ?? null;
}

export function findEmbedStation(
  list: EmbedStationList,
  id: string | null | undefined,
): Station | null {
  const resolved = resolveEmbedStationId(list, id);
  if (!resolved) return null;
  return list.stations.find((station) => station.id === resolved) ?? null;
}

/** First candidate that resolves to a visible station, else the first station of the list. */
export function pickEmbedStationId(
  list: EmbedStationList,
  candidates: readonly (string | null | undefined)[],
): string | null {
  for (const candidate of candidates) {
    const resolved = resolveEmbedStationId(list, candidate);
    if (resolved) return resolved;
  }
  return list.stations[0]?.id ?? null;
}

const STATION_ID_REGEX = /^[A-Za-z0-9][A-Za-z0-9:_.\-]{0,127}$/;

export function isValidStationId(value: unknown): value is string {
  return typeof value === 'string' && STATION_ID_REGEX.test(value);
}

/** Sanitizes `?station=<id|slug>` and the `setStation` command payload. */
export function parseStationParam(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return isValidStationId(trimmed) ? trimmed : null;
}

/** Case/diacritics-insensitive search over display name, brand, tags and moods. */
export function filterStationsByQuery(
  stations: readonly Station[],
  query: string,
  getName: StationNameGetter = defaultName,
): Station[] {
  const needle = foldText(query).trim().replace(/\s+/g, ' ');
  if (!needle) return [...stations];
  return stations.filter((station) => {
    const haystack = foldText(
      [getName(station), station.name, station.brandName ?? '', ...station.tags, ...(station.moods ?? [])].join(' '),
    );
    return haystack.includes(needle);
  });
}

// ---------------------------------------------------------------------------
// Favorites / recents / last station per preset (guarded localStorage)
// ---------------------------------------------------------------------------

export const EMBED_FAVORITES_KEY = 'ez2listen:embed:favorites:v1';
export const EMBED_RECENTS_KEY = 'ez2listen:embed:recents:v1';
export const EMBED_LAST_STATION_KEY = 'ez2listen:embed:last-station:v1';
export const EMBED_MAX_FAVORITES = 24;
export const EMBED_MAX_RECENTS = 3;
export const EMBED_SEARCH_THRESHOLD = 8;

export interface EmbedStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/**
 * Returns window.localStorage when it is actually usable. Partitioned / third-party iframes
 * (Safari ITP, blocked cookies, sandbox) may throw on access or on write: we return null then.
 */
export function getEmbedStorage(): EmbedStorage | null {
  try {
    if (typeof window === 'undefined') return null;
    const storage = window.localStorage;
    if (!storage) return null;
    const probe = 'ez2listen:embed:probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    return storage;
  } catch {
    return null;
  }
}

function readJson(storage: EmbedStorage | null, key: string): unknown {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

function writeJson(storage: EmbedStorage | null, key: string, value: unknown): void {
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Quota exceeded / storage revoked: favorites stay in memory for this session.
  }
}

export function sanitizeIdList(value: unknown, max: number): string[] {
  if (!Array.isArray(value)) return [];
  const result: string[] = [];
  for (const item of value) {
    if (isValidStationId(item) && !result.includes(item)) result.push(item);
    if (result.length >= max) break;
  }
  return result;
}

export function readEmbedFavorites(storage: EmbedStorage | null): string[] {
  return sanitizeIdList(readJson(storage, EMBED_FAVORITES_KEY), EMBED_MAX_FAVORITES);
}

export function writeEmbedFavorites(storage: EmbedStorage | null, ids: readonly string[]): void {
  writeJson(storage, EMBED_FAVORITES_KEY, sanitizeIdList(ids, EMBED_MAX_FAVORITES));
}

export function readEmbedRecents(storage: EmbedStorage | null): string[] {
  return sanitizeIdList(readJson(storage, EMBED_RECENTS_KEY), EMBED_MAX_RECENTS);
}

export function writeEmbedRecents(storage: EmbedStorage | null, ids: readonly string[]): void {
  writeJson(storage, EMBED_RECENTS_KEY, sanitizeIdList(ids, EMBED_MAX_RECENTS));
}

/** Adds (newest first) or removes a favorite. */
export function toggleFavoriteId(ids: readonly string[], id: string): string[] {
  if (ids.includes(id)) return ids.filter((existing) => existing !== id);
  return [id, ...ids].slice(0, EMBED_MAX_FAVORITES);
}

/**
 * Star toggle for a visible station: removes every stored id that resolves to it (including
 * deduped variants) or adds it as the newest favorite.
 */
export function toggleFavoriteForStation(
  list: EmbedStationList,
  favorites: readonly string[],
  stationId: string,
): string[] {
  const target = resolveEmbedStationId(list, stationId) ?? stationId;
  const matching = favorites.filter((id) => id === target || resolveEmbedStationId(list, id) === target);
  if (matching.length > 0) return favorites.filter((id) => !matching.includes(id));
  return toggleFavoriteId(favorites, target);
}

/** Moves `id` to the front of the recents list, capped at `max`. */
export function pushRecentId(ids: readonly string[], id: string, max: number = EMBED_MAX_RECENTS): string[] {
  return [id, ...ids.filter((existing) => existing !== id)].slice(0, max);
}

export type EmbedLastStationMap = Partial<Record<EmbedPreset, string>>;

const PRESET_KEYS: readonly EmbedPreset[] = ['sleep', 'chill', 'jazz', 'classical', 'lobby-safe'];

export function readEmbedLastStations(storage: EmbedStorage | null): EmbedLastStationMap {
  const raw = readJson(storage, EMBED_LAST_STATION_KEY);
  const result: EmbedLastStationMap = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return result;
  const record = raw as Record<string, unknown>;
  for (const preset of PRESET_KEYS) {
    const value = record[preset];
    if (isValidStationId(value)) result[preset] = value;
  }
  return result;
}

/** Returns a copy of `map` remembering `stationId` as the last station of `preset`. */
export function withLastStation(
  map: EmbedLastStationMap,
  preset: EmbedPreset,
  stationId: string,
): EmbedLastStationMap {
  if (!isValidStationId(stationId)) return { ...map };
  return { ...map, [preset]: stationId };
}

export function writeEmbedLastStations(storage: EmbedStorage | null, map: EmbedLastStationMap): void {
  const clean: EmbedLastStationMap = {};
  for (const preset of PRESET_KEYS) {
    const value = map[preset];
    if (isValidStationId(value)) clean[preset] = value;
  }
  writeJson(storage, EMBED_LAST_STATION_KEY, clean);
}

export interface PinnedEmbedStation {
  station: Station;
  kind: 'favorite' | 'recent';
}

/**
 * The pinned "Favorites + Recent" row: visible favorites first (newest first), then recently
 * played stations that are not favorites. Ids are resolved through dedupe aliases, so a favorite
 * saved on a variant that got deduped still points at the visible station; stations hidden by
 * the current preset / lobby-safe rules never show up.
 */
export function buildPinnedEmbedStations(
  list: EmbedStationList,
  favorites: readonly string[],
  recents: readonly string[],
  max = 6,
): PinnedEmbedStation[] {
  const result: PinnedEmbedStation[] = [];
  const seen = new Set<string>();
  const add = (id: string, kind: PinnedEmbedStation['kind']): void => {
    if (result.length >= max) return;
    const station = findEmbedStation(list, id);
    if (!station || seen.has(station.id)) return;
    seen.add(station.id);
    result.push({ station, kind });
  };
  favorites.forEach((id) => add(id, 'favorite'));
  recents.forEach((id) => add(id, 'recent'));
  return result;
}

/** Set of visible station ids that are favorites (aliases resolved). */
export function resolveFavoriteSet(list: EmbedStationList, favorites: readonly string[]): Set<string> {
  const set = new Set<string>();
  for (const id of favorites) {
    const resolved = resolveEmbedStationId(list, id);
    if (resolved) set.add(resolved);
  }
  return set;
}
