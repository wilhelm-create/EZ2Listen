import { z } from 'zod';
import {
  BUILTIN_EQ_PRESETS,
  MAX_RECENTLY_PLAYED_ENTRIES,
  dedupeLikedSongs,
  mergeRecentlyPlayedEntries,
  type AdFreeTier,
  type AdShieldMode,
  type AudioCodec,
  type EqBandGain,
  type LikedSong,
  type ProviderId,
  type RecentlyPlayedEntry,
  type Station,
  type StreamProtocol,
} from '@ez2listen/core';

export const CLOUD_SYNC_SCHEMA_VERSION = 1 as const;
export const DRIVE_PROFILE_FILENAME = 'ez2listen-profile-v1.json';
export const MAX_FAVORITE_STATIONS = 500;
export const MAX_LIKED_SONGS = 2000;
export const MAX_TOMBSTONES = 1000;

const PROVIDER_IDS: readonly [ProviderId, ...ProviderId[]] = [
  'radioparadise',
  'flacradio',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'nts',
  'nightride',
  'rondo',
  'fluxfm',
  'kexp',
  'wqxr',
  'dublab',
  'concertzender',
  'publicradio',
  'indieradio',
  'radiobrowser',
  'soundscape',
  'custom',
];

const AD_FREE_TIERS: readonly [AdFreeTier, ...AdFreeTier[]] = [
  'verified_zero_ads',
  'curated_protected',
  'unverified_commercial',
  'royalty_free_safe',
];

const STREAM_PROTOCOLS: readonly [StreamProtocol, ...StreamProtocol[]] = [
  'icecast',
  'hls',
  'direct',
  'procedural',
];

const AUDIO_CODECS: readonly [AudioCodec, ...AudioCodec[]] = [
  'FLAC',
  'AAC',
  'MP3',
  'OGG',
  'WEBAUDIO',
  'UNKNOWN',
];

const AD_SHIELD_MODES: readonly [AdShieldMode, ...AdShieldMode[]] = [
  'music_bridge',
  'auto_mute',
  'off',
];

const EQ_FREQUENCIES: readonly EqBandGain['frequencyHz'][] = [
  32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000,
];

export const EqBandGainSchema = z.object({
  frequencyHz: z
    .number()
    .refine(
      (value): value is EqBandGain['frequencyHz'] =>
        (EQ_FREQUENCIES as readonly number[]).includes(value),
      { message: 'Unsupported EQ frequency band' },
    ),
  gainDb: z.number().min(-12).max(12),
});

export const CloudSyncPreferencesSchema = z.object({
  volume: z.number().min(0).max(1),
  muted: z.boolean(),
  strictAdFreeOnly: z.boolean(),
  adShieldMode: z.enum(AD_SHIELD_MODES),
  activeEqPresetId: z.string().min(1).max(100),
  eqBands: z.array(EqBandGainSchema).max(10),
  theme: z.enum(['light', 'dark']).optional(),
});

export const StreamEndpointSchema = z.object({
  url: z.string().min(1).max(2048),
  protocol: z.enum(STREAM_PROTOCOLS),
  codec: z.enum(AUDIO_CODECS),
  bitrateKbps: z.number().nonnegative().optional(),
  label: z.string().max(120).optional(),
});

export const StationSnapshotSchema: z.ZodType<Station> = z.object({
  id: z.string().min(1).max(256),
  providerId: z.enum(PROVIDER_IDS),
  remoteId: z.string().min(1).max(256),
  slug: z.string().max(256).optional(),
  name: z.string().min(1).max(256),
  brandName: z.string().max(256).optional(),
  description: z.string().max(2000).optional(),
  artworkUrl: z.string().max(2048).optional(),
  countryCode: z.string().max(16).optional(),
  adFreeTier: z.enum(AD_FREE_TIERS),
  lobbySafe: z.boolean().optional(),
  tags: z.array(z.string().max(100)).max(50),
  moods: z.array(z.string().max(100)).max(50).optional(),
  year: z.number().int().optional(),
  accentPrimary: z.string().max(64).optional(),
  accentSecondary: z.string().max(64).optional(),
  streams: z.array(StreamEndpointSchema).max(20),
  externalWebUrl: z.string().max(2048).optional(),
});

export const LikedSongSnapshotSchema: z.ZodType<LikedSong> = z.object({
  canonicalKey: z.string().min(1).max(512),
  title: z.string().min(1).max(512),
  artist: z.string().max(512),
  rawStreamTitle: z.string().max(1024),
  album: z.string().max(512).optional(),
  releaseYear: z.number().int().optional(),
  artworkUrl: z.string().max(2048).optional(),
  previewUrl: z.string().max(2048).optional(),
  appleMusicUrl: z.string().max(2048).optional(),
  plainLyrics: z.string().max(20000).optional(),
  syncedLyrics: z.string().max(20000).optional(),
  stationId: z.string().min(1).max(256),
  stationName: z.string().min(1).max(256),
  providerId: z.enum(PROVIDER_IDS),
  startedAtIso: z.string().min(1).max(64),
  likedAtIso: z.string().min(1).max(64),
  userNote: z.string().max(2000).optional(),
  userTags: z.array(z.string().max(100)).max(50),
});

export const RecentlyPlayedEntrySchema: z.ZodType<RecentlyPlayedEntry> = z.object({
  canonicalKey: z.string().min(1).max(512),
  title: z.string().min(1).max(512),
  artist: z.string().max(512),
  album: z.string().max(512).optional(),
  artworkUrl: z.string().max(2048).optional(),
  stationId: z.string().min(1).max(256),
  stationName: z.string().min(1).max(256),
  providerId: z.enum(PROVIDER_IDS),
  playedAtIso: z.string().min(1).max(64),
  durationSec: z.number().positive().optional(),
});

export const CloudSyncProfileSchema = z.object({
  version: z.literal(CLOUD_SYNC_SCHEMA_VERSION),
  updatedAtIso: z.string().min(1).max(64),
  pinnedStationIds: z.array(z.string().min(1).max(256)).max(MAX_FAVORITE_STATIONS),
  favoriteStations: z.array(StationSnapshotSchema).max(MAX_FAVORITE_STATIONS),
  pinnedStationTimestamps: z.record(z.string(), z.string()).default({}),
  deletedStationIds: z.record(z.string(), z.string()).default({}),
  likedSongs: z.array(LikedSongSnapshotSchema).max(MAX_LIKED_SONGS),
  deletedSongKeys: z.record(z.string(), z.string()).default({}),
  recentlyPlayed: z.array(RecentlyPlayedEntrySchema).max(MAX_RECENTLY_PLAYED_ENTRIES).optional(),
  preferences: CloudSyncPreferencesSchema,
});

export type CloudSyncPreferences = z.infer<typeof CloudSyncPreferencesSchema>;
export type CloudSyncProfile = z.infer<typeof CloudSyncProfileSchema>;

function getDefaultFlatBands(): EqBandGain[] {
  const flat = BUILTIN_EQ_PRESETS.find((preset) => preset.id === 'flat') ?? BUILTIN_EQ_PRESETS[0];
  return (flat?.bands ?? []).map((band) => ({ ...band }));
}

export function createEmptyCloudSyncProfile(updatedAtIso?: string): CloudSyncProfile {
  return {
    version: CLOUD_SYNC_SCHEMA_VERSION,
    updatedAtIso: updatedAtIso ?? new Date().toISOString(),
    pinnedStationIds: [],
    favoriteStations: [],
    pinnedStationTimestamps: {},
    deletedStationIds: {},
    likedSongs: [],
    deletedSongKeys: {},
    preferences: {
      volume: 0.85,
      muted: false,
      strictAdFreeOnly: true,
      adShieldMode: 'music_bridge',
      activeEqPresetId: 'flat',
      eqBands: getDefaultFlatBands(),
    },
  };
}

function parseIsoMs(iso: string | undefined): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : 0;
}

function mergeTimestampMaps(
  left: Readonly<Record<string, string>>,
  right: Readonly<Record<string, string>>,
  maxEntries: number,
): Record<string, string> {
  const merged = new Map<string, string>();
  const ingest = (source: Readonly<Record<string, string>>): void => {
    for (const [key, iso] of Object.entries(source)) {
      if (!key || !iso) continue;
      const prev = merged.get(key);
      if (!prev || parseIsoMs(iso) >= parseIsoMs(prev)) {
        merged.set(key, iso);
      }
    }
  };

  ingest(left);
  ingest(right);

  if (merged.size <= maxEntries) {
    return Object.fromEntries(merged);
  }

  const sorted = Array.from(merged.entries()).sort(
    (a, b) => parseIsoMs(b[1]) - parseIsoMs(a[1]),
  );
  return Object.fromEntries(sorted.slice(0, maxEntries));
}

function normalizeSongKey(song: LikedSong): string {
  return song.canonicalKey.trim().toLowerCase();
}

export function mergeCloudSyncProfiles(
  local: CloudSyncProfile,
  remote: CloudSyncProfile,
): CloudSyncProfile {
  const deletedStationIds = mergeTimestampMaps(
    local.deletedStationIds,
    remote.deletedStationIds,
    MAX_TOMBSTONES,
  );
  const deletedSongKeys = mergeTimestampMaps(
    local.deletedSongKeys,
    remote.deletedSongKeys,
    MAX_TOMBSTONES,
  );
  const pinnedStationTimestamps = mergeTimestampMaps(
    local.pinnedStationTimestamps,
    remote.pinnedStationTimestamps,
    MAX_TOMBSTONES,
  );

  // Union pinnedStationIds preserving local order first, then remote additions
  const candidateStationIds: string[] = [];
  const seenIds = new Set<string>();
  for (const id of [...local.pinnedStationIds, ...remote.pinnedStationIds]) {
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);
    candidateStationIds.push(id);
  }

  const pinnedStationIds = candidateStationIds
    .filter((id) => {
      const deletedIso = deletedStationIds[id];
      if (!deletedIso) return true;
      const pinnedIso = pinnedStationTimestamps[id] ?? '';
      return parseIsoMs(deletedIso) <= parseIsoMs(pinnedIso);
    })
    .slice(0, MAX_FAVORITE_STATIONS);

  const localUpdatedMs = parseIsoMs(local.updatedAtIso);
  const remoteUpdatedMs = parseIsoMs(remote.updatedAtIso);
  const remoteIsNewer = remoteUpdatedMs > localUpdatedMs;

  const stationById = new Map<string, Station>();
  const primaryStations = remoteIsNewer ? remote.favoriteStations : local.favoriteStations;
  const secondaryStations = remoteIsNewer ? local.favoriteStations : remote.favoriteStations;

  for (const station of secondaryStations) {
    stationById.set(station.id, station);
  }
  for (const station of primaryStations) {
    stationById.set(station.id, station);
  }

  const favoriteStations: Station[] = [];
  for (const id of pinnedStationIds) {
    const snap = stationById.get(id);
    if (snap) {
      favoriteStations.push(snap);
    }
  }

  // Merge likedSongs, filtering out songs deleted more recently than they were liked
  const mergedSongs = dedupeLikedSongs([...local.likedSongs, ...remote.likedSongs])
    .filter((song) => {
      const key = song.canonicalKey;
      const deletedIso = deletedSongKeys[key] ?? deletedSongKeys[normalizeSongKey(song)];
      if (!deletedIso) return true;
      return parseIsoMs(deletedIso) <= parseIsoMs(song.likedAtIso);
    })
    .sort((a, b) => parseIsoMs(b.likedAtIso) - parseIsoMs(a.likedAtIso))
    .slice(0, MAX_LIKED_SONGS);

  const preferences = remoteIsNewer ? remote.preferences : local.preferences;
  const newestMs = Math.max(localUpdatedMs, remoteUpdatedMs);
  const updatedAtIso = newestMs > 0 ? new Date(newestMs).toISOString() : new Date().toISOString();
  const hasRecentlyPlayedField =
    local.recentlyPlayed !== undefined || remote.recentlyPlayed !== undefined;
  const mergedRecentlyPlayed = mergeRecentlyPlayedEntries(
    local.recentlyPlayed ?? [],
    remote.recentlyPlayed ?? [],
    MAX_RECENTLY_PLAYED_ENTRIES,
  );

  return {
    version: CLOUD_SYNC_SCHEMA_VERSION,
    updatedAtIso,
    pinnedStationIds,
    favoriteStations,
    pinnedStationTimestamps,
    deletedStationIds,
    likedSongs: mergedSongs,
    deletedSongKeys,
    ...(hasRecentlyPlayedField || mergedRecentlyPlayed.length > 0
      ? { recentlyPlayed: mergedRecentlyPlayed }
      : {}),
    preferences: {
      ...preferences,
      eqBands: preferences.eqBands.map((band) => ({ ...band })),
    },
  };
}
