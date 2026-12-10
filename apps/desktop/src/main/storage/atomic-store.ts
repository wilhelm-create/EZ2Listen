import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { z } from 'zod';
import {
  BUILTIN_EQ_PRESETS,
  DEFAULT_APP_SETTINGS,
  type AppSettings,
  type EqPreset,
  type LikedSong,
  type NowPlayingTrack,
  type PersistedDesktopState,
  type PinnedStation,
  type Station,
  type StationFolder,
} from '@ez2listen/core';

interface WriteFileAtomicModule {
  (
    filename: string,
    data: string | Buffer,
    options?: { encoding?: BufferEncoding; mode?: number }
  ): Promise<void>;
  sync: (
    filename: string,
    data: string | Buffer,
    options?: { encoding?: BufferEncoding; mode?: number }
  ) => void;
}

const require = createRequire(import.meta.url);
const writeFileAtomic = require('write-file-atomic') as WriteFileAtomicModule;

export const ProviderIdSchema = z.enum([
  'radioparadise',
  'flacradio',
  'rondo',
  'fluxfm',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'kexp',
  'wqxr',
  'dublab',
  'concertzender',
  'publicradio',
  'indieradio',
  'nts',
  'nightride',
  'radiobrowser',
  'soundscape',
  'custom',
]);

export const AdFreeTierSchema = z.enum([
  'verified_zero_ads',
  'curated_protected',
  'unverified_commercial',
  'royalty_free_safe',
]);

export const AdShieldModeSchema = z.enum(['music_bridge', 'auto_mute', 'off']);
export const StreamProtocolSchema = z.enum(['icecast', 'hls', 'direct', 'procedural']);
export const AudioCodecSchema = z.enum(['FLAC', 'AAC', 'MP3', 'OGG', 'WEBAUDIO', 'UNKNOWN']);
export const ExportFormatSchema = z.enum(['csv', 'json', 'txt']);

export const StreamEndpointSchema = z.object({
  url: z.string().min(1),
  protocol: StreamProtocolSchema,
  codec: AudioCodecSchema,
  bitrateKbps: z.number().finite().nonnegative().optional(),
  label: z.string().optional(),
});

export const StationSchema = z.object({
  id: z.string().min(1),
  providerId: ProviderIdSchema,
  remoteId: z.string().min(1),
  slug: z.string().optional(),
  name: z.string().min(1),
  brandName: z.string().optional(),
  description: z.string().optional(),
  artworkUrl: z.string().optional(),
  countryCode: z.string().optional(),
  adFreeTier: AdFreeTierSchema,
  lobbySafe: z.boolean().optional(),
  tags: z.array(z.string()),
  moods: z.array(z.string()).optional(),
  year: z.number().int().optional(),
  accentPrimary: z.string().optional(),
  accentSecondary: z.string().optional(),
  streams: z.array(StreamEndpointSchema),
  externalWebUrl: z.string().optional(),
});

export const NowPlayingTrackSchema = z.object({
  canonicalKey: z.string().min(1),
  title: z.string().min(1),
  artist: z.string(),
  rawStreamTitle: z.string(),
  album: z.string().optional(),
  releaseYear: z.number().int().optional(),
  artworkUrl: z.string().optional(),
  previewUrl: z.string().optional(),
  appleMusicUrl: z.string().optional(),
  plainLyrics: z.string().optional(),
  syncedLyrics: z.string().optional(),
  stationId: z.string().min(1),
  stationName: z.string().min(1),
  providerId: ProviderIdSchema,
  startedAtIso: z.string().min(1),
});

export const LikedSongSchema = NowPlayingTrackSchema.extend({
  likedAtIso: z.string().min(1),
  userNote: z.string().optional(),
  userTags: z.array(z.string()),
});

export const PinnedStationSchema = z.object({
  station: StationSchema,
  folderId: z.string().optional(),
  orderIndex: z.number().int().nonnegative(),
  pinnedAtIso: z.string().min(1),
});

export const StationFolderSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  icon: z.string().optional(),
  orderIndex: z.number().int().nonnegative(),
});

export const EqBandFrequencySchema = z.union([
  z.literal(32),
  z.literal(64),
  z.literal(125),
  z.literal(250),
  z.literal(500),
  z.literal(1000),
  z.literal(2000),
  z.literal(4000),
  z.literal(8000),
  z.literal(16000),
]);

export const EqBandGainSchema = z.object({
  frequencyHz: EqBandFrequencySchema,
  gainDb: z.number().finite().min(-24).max(24),
});

export const EqPresetSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  isBuiltIn: z.boolean(),
  preampDb: z.number().finite().min(-24).max(24),
  bands: z.array(EqBandGainSchema),
});

export const AppSettingsSchema = z.object({
  theme: z.enum(['system', 'dark', 'light']),
  dynamicAlbumTint: z.boolean(),
  closeToTray: z.boolean(),
  launchAtLogin: z.boolean(),
  preferredAudioOutputDeviceId: z.string(),
  preferredRpQuality: z.enum(['FLAC', 'AAC_320', 'AAC_128', 'MP3_192']),
  crossfadeSeconds: z.number().finite().min(0).max(15),
  smartLoudnessEnabled: z.boolean(),
  headphoneCrossfeedEnabled: z.boolean().default(false),
  tubeWarmthEnabled: z.boolean().default(false),
  activeEqPresetId: z.string().min(1),
  strictAdFreeOnly: z.boolean(),
  adShieldMode: AdShieldModeSchema,
  adBridgeFallbackStationId: z.string().optional(),
  globalHotkeyLike: z.string(),
  globalHotkeyPlayPause: z.string(),
  globalHotkeyNextFav: z.string(),
  obsExportEnabled: z.boolean(),
});

export const AppSettingsPatchSchema = AppSettingsSchema.partial();

export const CustomStreamInputSchema = z.object({
  name: z.string().trim().min(1).max(120),
  url: z
    .string()
    .trim()
    .url()
    .refine(
      (value) => {
        try {
          const protocol = new URL(value).protocol;
          return protocol === 'https:' || protocol === 'http:';
        } catch {
          return false;
        }
      },
      { message: 'Stream URL must use http: or https: protocol' }
    ),
  tags: z.array(z.string().trim().min(1)).optional(),
  description: z.string().max(500).optional(),
});

export const PersistedDesktopStateSchema = z.object({
  likedSongs: z.array(LikedSongSchema),
  pinnedStations: z.array(PinnedStationSchema),
  folders: z.array(StationFolderSchema),
  customStations: z.array(StationSchema),
  eqPresets: z.array(EqPresetSchema),
  settings: AppSettingsSchema,
  blockedAdsTotal: z.number().int().nonnegative(),
  recentStationIds: z.array(z.string()),
});

const MAX_RECENT_STATIONS = 50;
const PERSIST_DEBOUNCE_MS = 250;

function cloneState<T>(value: T): T {
  return structuredClone(value);
}

export function createDefaultDesktopState(): PersistedDesktopState {
  return {
    likedSongs: [],
    pinnedStations: [],
    folders: [],
    customStations: [],
    eqPresets: BUILTIN_EQ_PRESETS.map((preset) => ({
      ...preset,
      bands: preset.bands.map((band) => ({ ...band })),
    })),
    settings: { ...DEFAULT_APP_SETTINGS },
    blockedAdsTotal: 0,
    recentStationIds: [],
  };
}

export class AtomicStore {
  private readonly filePath: string;
  private state: PersistedDesktopState;
  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private isDirty = false;
  private writeChain: Promise<void> = Promise.resolve();

  constructor(filePath: string) {
    this.filePath = filePath;
    this.state = this.loadOrRecover();
  }

  public getFilePath(): string {
    return this.filePath;
  }

  public getState(): PersistedDesktopState {
    return cloneState(this.state);
  }

  public toggleLikeSong(track: NowPlayingTrack): { liked: boolean; likedSongs: LikedSong[] } {
    const existingIndex = this.state.likedSongs.findIndex(
      (item) => item.canonicalKey === track.canonicalKey
    );

    if (existingIndex >= 0) {
      this.state.likedSongs = this.state.likedSongs.filter(
        (item) => item.canonicalKey !== track.canonicalKey
      );
      this.persist();
      return { liked: false, likedSongs: cloneState(this.state.likedSongs) };
    }

    const likedSong: LikedSong = {
      ...cloneState(track),
      likedAtIso: new Date().toISOString(),
      userTags: [],
    };
    this.state.likedSongs = [likedSong, ...this.state.likedSongs];
    this.persist();
    return { liked: true, likedSongs: cloneState(this.state.likedSongs) };
  }

  public updateLikedSongMeta(
    canonicalKey: string,
    patch: { userNote?: string; userTags?: string[] }
  ): LikedSong | null {
    const index = this.state.likedSongs.findIndex((item) => item.canonicalKey === canonicalKey);
    if (index < 0) {
      return null;
    }

    const current = this.state.likedSongs[index];
    if (!current) {
      return null;
    }

    const updated: LikedSong = {
      ...current,
      ...(patch.userNote !== undefined ? { userNote: patch.userNote } : {}),
      ...(patch.userTags !== undefined ? { userTags: [...patch.userTags] } : {}),
    };

    this.state.likedSongs[index] = updated;
    this.persist();
    return cloneState(updated);
  }

  public pinStation(station: Station, folderId?: string): PinnedStation[] {
    const existingIndex = this.state.pinnedStations.findIndex(
      (item) => item.station.id === station.id
    );

    if (existingIndex >= 0) {
      const existing = this.state.pinnedStations[existingIndex];
      if (existing) {
        this.state.pinnedStations[existingIndex] = {
          ...existing,
          station: cloneState(station),
          folderId,
        };
      }
    } else {
      const nextPinned: PinnedStation = {
        station: cloneState(station),
        ...(folderId !== undefined ? { folderId } : {}),
        orderIndex: this.state.pinnedStations.length,
        pinnedAtIso: new Date().toISOString(),
      };
      this.state.pinnedStations = [...this.state.pinnedStations, nextPinned];
    }

    this.persist();
    return cloneState(this.state.pinnedStations);
  }

  public unpinStation(stationId: string): PinnedStation[] {
    const filtered = this.state.pinnedStations
      .filter((item) => item.station.id !== stationId)
      .map((item, idx) => ({ ...item, orderIndex: idx }));

    this.state.pinnedStations = filtered;
    this.persist();
    return cloneState(this.state.pinnedStations);
  }

  public saveFolders(folders: StationFolder[]): StationFolder[] {
    this.state.folders = cloneState(folders);
    this.persist();
    return cloneState(this.state.folders);
  }

  public saveEqPresets(presets: EqPreset[]): EqPreset[] {
    this.state.eqPresets = cloneState(presets);
    this.persist();
    return cloneState(this.state.eqPresets);
  }

  public updateSettings(patch: Partial<AppSettings>): AppSettings {
    this.state.settings = {
      ...this.state.settings,
      ...patch,
    };
    this.persist();
    return cloneState(this.state.settings);
  }

  public addCustomStation(station: Station): Station {
    const copy = cloneState(station);
    const existingIndex = this.state.customStations.findIndex((item) => item.id === copy.id);
    if (existingIndex >= 0) {
      this.state.customStations[existingIndex] = copy;
    } else {
      this.state.customStations = [...this.state.customStations, copy];
    }
    this.persist();
    return cloneState(copy);
  }

  public removeCustomStation(stationId: string): boolean {
    const before = this.state.customStations.length;
    this.state.customStations = this.state.customStations.filter((item) => item.id !== stationId);
    const removed = this.state.customStations.length < before;
    if (removed) {
      this.persist();
    }
    return removed;
  }

  public incrementBlockedAds(delta: number): number {
    const safeDelta = Number.isFinite(delta) && delta > 0 ? Math.floor(delta) : 0;
    if (safeDelta > 0) {
      this.state.blockedAdsTotal += safeDelta;
      this.persist();
    }
    return this.state.blockedAdsTotal;
  }

  public recordRecentStation(stationId: string): string[] {
    const trimmed = stationId.trim();
    if (!trimmed) {
      return cloneState(this.state.recentStationIds);
    }

    const deduped = this.state.recentStationIds.filter((id) => id !== trimmed);
    this.state.recentStationIds = [trimmed, ...deduped].slice(0, MAX_RECENT_STATIONS);
    this.persist();
    return cloneState(this.state.recentStationIds);
  }

  private loadOrRecover(): PersistedDesktopState {
    if (!fs.existsSync(this.filePath)) {
      const defaults = createDefaultDesktopState();
      this.writeStateToDisk(defaults);
      return defaults;
    }

    try {
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      const validated = PersistedDesktopStateSchema.safeParse(parsed);
      if (validated.success) {
        return validated.data;
      }
    } catch {
      // Fall through to corrupt backup & recovery
    }

    this.backupCorruptFile();
    const defaults = createDefaultDesktopState();
    this.writeStateToDisk(defaults);
    return defaults;
  }

  private backupCorruptFile(): void {
    const backupPath = `${this.filePath}.corrupt-${Date.now()}`;
    try {
      fs.renameSync(this.filePath, backupPath);
    } catch {
      try {
        fs.copyFileSync(this.filePath, backupPath);
      } catch {
        // Ignore if file cannot be backed up
      }
    }
  }

  public flushSync(): void {
    if (this.persistTimer !== null) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    if (!this.isDirty) {
      return;
    }
    this.isDirty = false;
    this.writeStateToDisk(this.state);
  }

  public dispose(): void {
    this.flushSync();
  }

  private persist(): void {
    if (process.env.VITEST) {
      this.isDirty = false;
      this.writeStateToDisk(this.state);
      return;
    }

    this.isDirty = true;
    if (this.persistTimer !== null) {
      clearTimeout(this.persistTimer);
    }
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      if (!this.isDirty) {
        return;
      }
      this.isDirty = false;
      const payload = JSON.stringify(this.state, null, 2);
      this.writeChain = this.writeChain
        .then(() => this.writeJsonToDiskAsync(payload))
        .catch(() => {
          // Non-fatal background persist failure; next mutation or flushSync will retry
        });
    }, PERSIST_DEBOUNCE_MS);
  }

  private async writeJsonToDiskAsync(payload: string): Promise<void> {
    const dir = path.dirname(this.filePath);
    await fs.promises.mkdir(dir, { recursive: true });
    await writeFileAtomic(this.filePath, payload, { encoding: 'utf8' });
  }

  private writeStateToDisk(state: PersistedDesktopState): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    writeFileAtomic.sync(this.filePath, JSON.stringify(state, null, 2), { encoding: 'utf8' });
  }
}
