import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ipcMain, type IpcMainInvokeEvent } from 'electron';
import { z } from 'zod';
import type {
  AdDetectionResult,
  AppSettings,
  ArtistDiscoveryMatch,
  AudioCodec,
  DownloadedOfflinePack,
  EqPreset,
  ExportFormat,
  LikedSong,
  NowPlayingTrack,
  OfflineDownloadProgress,
  PersistedDesktopState,
  PinnedStation,
  ProviderId,
  RecordingResult,
  Station,
  StationFolder,
  StreamProtocol,
  StreamTelemetry,
} from '@ez2listen/core';
import {
  IPC_CHANNELS,
  type OfflinePacksListResult,
  type UpdateCheckResult,
} from '../shared/ipc-channels';
import {
  AppSettingsPatchSchema,
  CustomStreamInputSchema,
  EqPresetSchema,
  ExportFormatSchema,
  NowPlayingTrackSchema,
  ProviderIdSchema,
  StationFolderSchema,
  StationSchema,
  type AtomicStore,
} from './storage/atomic-store';
import type { ShareObsBridge } from './os/share-obs-bridge';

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

export interface CatalogRegistryLike {
  getStations(options?: { providerId?: ProviderId; strictAdFreeOnly?: boolean }): Promise<Station[]>;
  searchStations(
    query: string,
    options?: { strictAdFreeOnly?: boolean; tag?: string; discoverRemote?: boolean }
  ): Promise<Station[]>;
  searchArtist?(query: string): Promise<ArtistDiscoveryMatch | null>;
  getNowPlaying(stationId: string): Promise<NowPlayingTrack | null>;
  setCustomStations?(stations: Station[]): void;
}

export interface UpdateCheckerLike {
  checkForUpdates(): Promise<UpdateCheckResult>;
  getLastResult(): UpdateCheckResult | null;
}

export interface StreamProxyLike {
  startStream(station: Station, endpointIndex?: number): Promise<StreamTelemetry>;
  stopStream(): Promise<void> | void;
  getTelemetry(): StreamTelemetry;
  triggerManualAdSkip(): Promise<AdDetectionResult> | AdDetectionResult;
  startRecording():
    | Promise<{ started: boolean; filePath?: string }>
    | { started: boolean; filePath?: string };
  stopRecording(): Promise<RecordingResult | null>;
  getOfflineMediaUrl?(packId: string, fileName: string): string | null;
}

export interface OfflinePackManagerLike {
  listDownloadedPacks(): Promise<OfflinePacksListResult>;
  downloadPack(
    packId: string,
    onProgress: (progress: OfflineDownloadProgress) => void
  ): Promise<DownloadedOfflinePack>;
  cancelDownload(packId: string): boolean;
  deletePack(packId: string): Promise<boolean>;
}

export interface WindowsManagerLike {
  openMiniPlayer(): unknown;
  closeMiniPlayer(): void;
  toggleFullscreen(): void;
  minimize(): void;
  maximize(): void;
  closeOrHideToTray(closeToTray: boolean): void;
}

export interface IpcRouterDeps {
  store: AtomicStore;
  registry: CatalogRegistryLike;
  proxy: StreamProxyLike;
  windows: WindowsManagerLike;
  shareObs: ShareObsBridge;
  exportDir: string;
  openRecordingsFolder: () => Promise<void>;
  onSettingsUpdated?: (settings: AppSettings) => void;
  updateChecker?: UpdateCheckerLike;
  offlinePacks?: OfflinePackManagerLike;
  openOfflineFolder?: () => Promise<void>;
  onOfflineDownloadProgress?: (progress: OfflineDownloadProgress) => void;
}

const GetStationsOptionsSchema = z
  .object({
    providerId: ProviderIdSchema.optional(),
    strictAdFreeOnly: z.boolean().optional(),
  })
  .optional();

const SearchOptionsSchema = z
  .object({
    strictAdFreeOnly: z.boolean().optional(),
    tag: z.string().trim().min(1).max(64).optional(),
    discoverRemote: z.boolean().optional(),
  })
  .optional();

const NonEmptyStringSchema = z.string().trim().min(1);
const EndpointIndexSchema = z.number().int().nonnegative().optional();
const LikedMetaPatchSchema = z.object({
  userNote: z.string().max(2000).optional(),
  userTags: z.array(z.string().trim().min(1).max(64)).max(50).optional(),
});
const OptionalFolderIdSchema = z.string().min(1).optional();
const NullableTrackSchema = NowPlayingTrackSchema.nullable();

function inferProtocolAndCodec(url: string): { protocol: StreamProtocol; codec: AudioCodec } {
  const lower = url.toLowerCase();
  const pathname = (() => {
    try {
      return new URL(url).pathname.toLowerCase();
    } catch {
      return lower;
    }
  })();

  if (pathname.endsWith('.m3u8')) {
    return { protocol: 'hls', codec: 'AAC' };
  }
  if (pathname.endsWith('.flac')) {
    return { protocol: 'direct', codec: 'FLAC' };
  }
  if (pathname.endsWith('.ogg') || pathname.endsWith('.opus')) {
    return { protocol: 'direct', codec: 'OGG' };
  }
  if (pathname.endsWith('.aac') || pathname.endsWith('.m4a')) {
    return { protocol: 'direct', codec: 'AAC' };
  }
  if (pathname.endsWith('.mp3')) {
    return { protocol: 'direct', codec: 'MP3' };
  }
  return { protocol: 'direct', codec: 'UNKNOWN' };
}

function escapeCsvField(value: string): string {
  if (value.includes('"') || value.includes(',') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatLikedSongsExport(songs: readonly LikedSong[], format: ExportFormat): string {
  if (format === 'json') {
    return JSON.stringify(songs, null, 2);
  }

  if (format === 'txt') {
    return songs
      .map((song) => {
        const artistPart = song.artist.trim() ? `${song.artist.trim()} - ` : '';
        return `${artistPart}${song.title.trim()} [${song.stationName}]`;
      })
      .join('\n');
  }

  const header = [
    'artist',
    'title',
    'album',
    'stationName',
    'likedAtIso',
    'userNote',
    'userTags',
  ].join(',');

  const rows = songs.map((song) =>
    [
      escapeCsvField(song.artist),
      escapeCsvField(song.title),
      escapeCsvField(song.album ?? ''),
      escapeCsvField(song.stationName),
      escapeCsvField(song.likedAtIso),
      escapeCsvField(song.userNote ?? ''),
      escapeCsvField(song.userTags.join(';')),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function registerIpcRouter(deps: IpcRouterDeps): () => void {
  const registeredChannels: string[] = [];

  const handle = <TResult>(
    channel: string,
    handler: (event: IpcMainInvokeEvent, ...args: unknown[]) => Promise<TResult> | TResult
  ): void => {
    ipcMain.handle(channel, handler);
    registeredChannels.push(channel);
  };

  // --- Providers & Catalog ---
  handle<Station[]>(IPC_CHANNELS.GET_STATIONS, async (_event, rawOptions) => {
    const options = GetStationsOptionsSchema.parse(rawOptions);
    return deps.registry.getStations(options);
  });

  handle<Station[]>(IPC_CHANNELS.SEARCH_STATIONS, async (_event, rawQuery, rawOptions) => {
    const query = z.string().parse(rawQuery);
    const options = SearchOptionsSchema.parse(rawOptions);
    return deps.registry.searchStations(query, options);
  });

  handle<ArtistDiscoveryMatch | null>(IPC_CHANNELS.SEARCH_ARTIST, async (_event, rawQuery) => {
    const query = z.string().parse(rawQuery);
    return deps.registry.searchArtist ? deps.registry.searchArtist(query) : null;
  });

  handle<Station>(IPC_CHANNELS.ADD_CUSTOM_STATION, (_event, rawInput) => {
    const input = CustomStreamInputSchema.parse(rawInput);
    const uid = crypto.randomUUID();
    const { protocol, codec } = inferProtocolAndCodec(input.url);
    const station: Station = {
      id: `custom:${uid}`,
      providerId: 'custom',
      remoteId: uid,
      name: input.name,
      ...(input.description !== undefined ? { description: input.description } : {}),
      adFreeTier: 'unverified_commercial',
      tags: input.tags && input.tags.length > 0 ? input.tags : ['custom'],
      streams: [
        {
          url: input.url,
          protocol,
          codec,
        },
      ],
    };
    const saved = deps.store.addCustomStation(station);
    deps.registry.setCustomStations?.(deps.store.getState().customStations);
    return saved;
  });

  handle<boolean>(IPC_CHANNELS.REMOVE_CUSTOM_STATION, (_event, rawStationId) => {
    const stationId = NonEmptyStringSchema.parse(rawStationId);
    const removed = deps.store.removeCustomStation(stationId);
    if (removed) {
      deps.registry.setCustomStations?.(deps.store.getState().customStations);
    }
    return removed;
  });

  handle<NowPlayingTrack | null>(IPC_CHANNELS.GET_NOW_PLAYING, async (_event, rawStationId) => {
    const stationId = NonEmptyStringSchema.parse(rawStationId);
    return deps.registry.getNowPlaying(stationId);
  });

  // --- Stream Proxy, AdShield & Recording ---
  handle<StreamTelemetry>(
    IPC_CHANNELS.START_STREAM,
    async (_event, rawStation, rawEndpointIndex) => {
      const station = StationSchema.parse(rawStation);
      const endpointIndex = EndpointIndexSchema.parse(rawEndpointIndex);
      deps.store.recordRecentStation(station.id);
      return deps.proxy.startStream(station, endpointIndex);
    }
  );

  handle<void>(IPC_CHANNELS.STOP_STREAM, async () => {
    await deps.proxy.stopStream();
  });

  handle<StreamTelemetry>(IPC_CHANNELS.GET_STREAM_TELEMETRY, () => {
    return deps.proxy.getTelemetry();
  });

  handle<AdDetectionResult>(IPC_CHANNELS.TRIGGER_MANUAL_AD_SKIP, async () => {
    const result = await deps.proxy.triggerManualAdSkip();
    if (result.isAd) {
      deps.store.incrementBlockedAds(1);
    }
    return result;
  });

  handle<{ started: boolean; filePath?: string }>(IPC_CHANNELS.START_RECORDING, async () => {
    return deps.proxy.startRecording();
  });

  handle<RecordingResult | null>(IPC_CHANNELS.STOP_RECORDING, async () => {
    return deps.proxy.stopRecording();
  });

  handle<void>(IPC_CHANNELS.OPEN_RECORDINGS_FOLDER, async () => {
    await deps.openRecordingsFolder();
  });

  // --- Persistence ---
  handle<PersistedDesktopState>(IPC_CHANNELS.GET_STATE, () => {
    return deps.store.getState();
  });

  handle<{ liked: boolean; likedSongs: LikedSong[] }>(
    IPC_CHANNELS.TOGGLE_LIKE_SONG,
    (_event, rawTrack) => {
      const track = NowPlayingTrackSchema.parse(rawTrack);
      return deps.store.toggleLikeSong(track);
    }
  );

  handle<LikedSong | null>(
    IPC_CHANNELS.UPDATE_LIKED_SONG_META,
    (_event, rawCanonicalKey, rawPatch) => {
      const canonicalKey = NonEmptyStringSchema.parse(rawCanonicalKey);
      const patch = LikedMetaPatchSchema.parse(rawPatch);
      return deps.store.updateLikedSongMeta(canonicalKey, patch);
    }
  );

  handle<PinnedStation[]>(IPC_CHANNELS.PIN_STATION, (_event, rawStation, rawFolderId) => {
    const station = StationSchema.parse(rawStation);
    const folderId = OptionalFolderIdSchema.parse(rawFolderId);
    return deps.store.pinStation(station, folderId);
  });

  handle<PinnedStation[]>(IPC_CHANNELS.UNPIN_STATION, (_event, rawStationId) => {
    const stationId = NonEmptyStringSchema.parse(rawStationId);
    return deps.store.unpinStation(stationId);
  });

  handle<StationFolder[]>(IPC_CHANNELS.SAVE_FOLDERS, (_event, rawFolders) => {
    const folders = z.array(StationFolderSchema).parse(rawFolders);
    return deps.store.saveFolders(folders);
  });

  handle<EqPreset[]>(IPC_CHANNELS.SAVE_EQ_PRESETS, (_event, rawPresets) => {
    const presets = z.array(EqPresetSchema).parse(rawPresets);
    return deps.store.saveEqPresets(presets);
  });

  handle<AppSettings>(IPC_CHANNELS.UPDATE_SETTINGS, (_event, rawPatch) => {
    const patch = AppSettingsPatchSchema.parse(rawPatch);
    const updated = deps.store.updateSettings(patch);
    deps.onSettingsUpdated?.(updated);
    return updated;
  });

  handle<{ saved: boolean; filePath?: string }>(
    IPC_CHANNELS.EXPORT_LIKED_SONGS,
    async (_event, rawFormat) => {
      const format = ExportFormatSchema.parse(rawFormat);
      const { likedSongs } = deps.store.getState();
      fs.mkdirSync(deps.exportDir, { recursive: true });
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filePath = path.join(deps.exportDir, `ez2listen-liked-songs-${timestamp}.${format}`);
      const content = formatLikedSongsExport(likedSongs, format);
      await writeFileAtomic(filePath, content, { encoding: 'utf8' });
      return { saved: true, filePath };
    }
  );

  // --- OS, Window, Share & OBS ---
  handle<void>(IPC_CHANNELS.OPEN_MINI_PLAYER, () => {
    deps.windows.openMiniPlayer();
  });

  handle<void>(IPC_CHANNELS.CLOSE_MINI_PLAYER, () => {
    deps.windows.closeMiniPlayer();
  });

  handle<void>(IPC_CHANNELS.TOGGLE_FULLSCREEN, () => {
    deps.windows.toggleFullscreen();
  });

  handle<void>(IPC_CHANNELS.MINIMIZE_WINDOW, () => {
    deps.windows.minimize();
  });

  handle<void>(IPC_CHANNELS.MAXIMIZE_WINDOW, () => {
    deps.windows.maximize();
  });

  handle<void>(IPC_CHANNELS.CLOSE_WINDOW, () => {
    const { closeToTray } = deps.store.getState().settings;
    deps.windows.closeOrHideToTray(closeToTray);
  });

  handle<boolean>(IPC_CHANNELS.COPY_SHARE_IMAGE, (_event, rawPngDataUrl) => {
    const pngDataUrl = z.string().parse(rawPngDataUrl);
    return deps.shareObs.copyShareImage(pngDataUrl);
  });

  handle<boolean>(IPC_CHANNELS.COPY_TEXT, (_event, rawText) => {
    const text = z.string().parse(rawText);
    return deps.shareObs.copyText(text);
  });

  handle<boolean>(IPC_CHANNELS.OPEN_EXTERNAL_URL, async (_event, rawUrl) => {
    const url = z.string().parse(rawUrl);
    return deps.shareObs.openExternalUrl(url);
  });

  handle<boolean>(IPC_CHANNELS.WRITE_OBS_NOW_PLAYING, async (_event, rawTrack) => {
    const track = NullableTrackSchema.parse(rawTrack);
    return deps.shareObs.writeObsNowPlaying(track);
  });

  // --- Updates ---
  handle<UpdateCheckResult>(IPC_CHANNELS.CHECK_FOR_UPDATES, async () => {
    if (!deps.updateChecker) {
      return {
        status: 'up-to-date',
        currentVersion: '1.2.0',
        latestVersion: '1.2.0',
        releaseUrl: 'https://github.com/wilhelm-create/EZ2Listen/releases/latest',
        downloadUrl: null,
        releaseNotes: null,
        publishedAt: null,
        checkedAtIso: new Date().toISOString(),
      };
    }
    return deps.updateChecker.checkForUpdates();
  });

  handle<UpdateCheckResult | null>(IPC_CHANNELS.GET_UPDATE_STATUS, () => {
    return deps.updateChecker?.getLastResult() ?? null;
  });

  // --- Offline Travel Packs ---
  handle<OfflinePacksListResult>(IPC_CHANNELS.GET_OFFLINE_PACKS, async () => {
    if (!deps.offlinePacks) {
      return { packs: [], totalBytes: 0, storageDir: '' };
    }
    return deps.offlinePacks.listDownloadedPacks();
  });

  handle<DownloadedOfflinePack>(
    IPC_CHANNELS.DOWNLOAD_OFFLINE_PACK,
    async (_event, rawPackId) => {
      if (!deps.offlinePacks) {
        throw new Error('Offline pack manager is unavailable');
      }
      const packId = NonEmptyStringSchema.parse(rawPackId);
      return deps.offlinePacks.downloadPack(packId, (progress) => {
        deps.onOfflineDownloadProgress?.(progress);
      });
    }
  );

  handle<boolean>(IPC_CHANNELS.CANCEL_OFFLINE_DOWNLOAD, (_event, rawPackId) => {
    const packId = NonEmptyStringSchema.parse(rawPackId);
    return deps.offlinePacks?.cancelDownload(packId) ?? false;
  });

  handle<boolean>(IPC_CHANNELS.DELETE_OFFLINE_PACK, async (_event, rawPackId) => {
    const packId = NonEmptyStringSchema.parse(rawPackId);
    if (!deps.offlinePacks) {
      return false;
    }
    return deps.offlinePacks.deletePack(packId);
  });

  handle<void>(IPC_CHANNELS.OPEN_OFFLINE_FOLDER, async () => {
    await deps.openOfflineFolder?.();
  });

  handle<string | null>(
    IPC_CHANNELS.GET_OFFLINE_MEDIA_URL,
    (_event, rawPackId, rawFileName) => {
      const packId = NonEmptyStringSchema.parse(rawPackId);
      const fileName = NonEmptyStringSchema.parse(rawFileName);
      return deps.proxy.getOfflineMediaUrl?.(packId, fileName) ?? null;
    }
  );

  return () => {
    for (const channel of registeredChannels) {
      ipcMain.removeHandler(channel);
    }
  };
}
