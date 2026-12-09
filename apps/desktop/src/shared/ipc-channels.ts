import type {
  AdDetectionResult,
  AppSettings,
  ArtistDiscoveryMatch,
  CustomStreamInput,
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
  StreamTelemetry,
} from '@ez2listen/core';

export const IPC_CHANNELS = {
  // Providers & Catalog
  GET_STATIONS: 'ez2listen:catalog:get-stations',
  SEARCH_STATIONS: 'ez2listen:catalog:search',
  SEARCH_ARTIST: 'ez2listen:catalog:search-artist',
  ADD_CUSTOM_STATION: 'ez2listen:catalog:add-custom',
  REMOVE_CUSTOM_STATION: 'ez2listen:catalog:remove-custom',
  GET_NOW_PLAYING: 'ez2listen:catalog:get-now-playing',

  // Stream Proxy, AdShield & Recording
  START_STREAM: 'ez2listen:stream:start',
  STOP_STREAM: 'ez2listen:stream:stop',
  GET_STREAM_TELEMETRY: 'ez2listen:stream:get-telemetry',
  TRIGGER_MANUAL_AD_SKIP: 'ez2listen:stream:manual-ad-skip',
  START_RECORDING: 'ez2listen:recording:start',
  STOP_RECORDING: 'ez2listen:recording:stop',
  OPEN_RECORDINGS_FOLDER: 'ez2listen:recording:open-folder',

  // Events (Main -> Renderer)
  ON_METADATA_UPDATE: 'ez2listen:event:metadata-update',
  ON_TELEMETRY_UPDATE: 'ez2listen:event:telemetry-update',
  ON_AD_SHIELD_EVENT: 'ez2listen:event:ad-shield',
  ON_GLOBAL_ACTION: 'ez2listen:event:global-action',

  // Persistence
  GET_STATE: 'ez2listen:state:get',
  TOGGLE_LIKE_SONG: 'ez2listen:state:toggle-like',
  UPDATE_LIKED_SONG_META: 'ez2listen:state:update-liked-meta',
  PIN_STATION: 'ez2listen:state:pin-station',
  UNPIN_STATION: 'ez2listen:state:unpin-station',
  SAVE_FOLDERS: 'ez2listen:state:save-folders',
  SAVE_EQ_PRESETS: 'ez2listen:state:save-eq-presets',
  UPDATE_SETTINGS: 'ez2listen:state:update-settings',
  EXPORT_LIKED_SONGS: 'ez2listen:state:export-liked',

  // OS, Window, Share, OBS & Updates
  OPEN_MINI_PLAYER: 'ez2listen:window:open-mini',
  CLOSE_MINI_PLAYER: 'ez2listen:window:close-mini',
  TOGGLE_FULLSCREEN: 'ez2listen:window:toggle-fullscreen',
  MINIMIZE_WINDOW: 'ez2listen:window:minimize',
  MAXIMIZE_WINDOW: 'ez2listen:window:maximize',
  CLOSE_WINDOW: 'ez2listen:window:close',
  COPY_SHARE_IMAGE: 'ez2listen:share:copy-image',
  COPY_TEXT: 'ez2listen:share:copy-text',
  OPEN_EXTERNAL_URL: 'ez2listen:os:open-external',
  WRITE_OBS_NOW_PLAYING: 'ez2listen:obs:write-now-playing',
  CHECK_FOR_UPDATES: 'ez2listen:update:check',
  GET_UPDATE_STATUS: 'ez2listen:update:get-status',
  ON_UPDATE_AVAILABLE: 'ez2listen:event:update-available',

  // Offline Travel Packs
  GET_OFFLINE_PACKS: 'ez2listen:offline:get-packs',
  DOWNLOAD_OFFLINE_PACK: 'ez2listen:offline:download-pack',
  CANCEL_OFFLINE_DOWNLOAD: 'ez2listen:offline:cancel-download',
  DELETE_OFFLINE_PACK: 'ez2listen:offline:delete-pack',
  OPEN_OFFLINE_FOLDER: 'ez2listen:offline:open-folder',
  GET_OFFLINE_MEDIA_URL: 'ez2listen:offline:get-media-url',
  ON_OFFLINE_DOWNLOAD_PROGRESS: 'ez2listen:event:offline-download-progress',
} as const;

export type IpcChannel = (typeof IPC_CHANNELS)[keyof typeof IPC_CHANNELS];

export interface UpdateCheckResult {
  status: 'update-available' | 'up-to-date' | 'error';
  currentVersion: string;
  latestVersion: string | null;
  releaseUrl: string;
  downloadUrl: string | null;
  releaseNotes: string | null;
  publishedAt: string | null;
  checkedAtIso: string;
  errorMessage?: string;
}

export type GlobalActionEvent =
  | { type: 'toggle-play-pause' }
  | { type: 'like-current-track' }
  | { type: 'next-favorite-station' }
  | { type: 'manual-ad-skip' };

export interface OfflinePacksListResult {
  packs: DownloadedOfflinePack[];
  totalBytes: number;
  storageDir: string;
}

export type UnsubscribeFn = () => void;

export interface EZ2ListenBridgeApi {
  // Providers & Catalog
  getStations(options?: { providerId?: ProviderId; strictAdFreeOnly?: boolean }): Promise<Station[]>;
  searchStations(
    query: string,
    options?: { strictAdFreeOnly?: boolean; tag?: string; discoverRemote?: boolean }
  ): Promise<Station[]>;
  searchArtist(query: string): Promise<ArtistDiscoveryMatch | null>;
  addCustomStation(input: CustomStreamInput): Promise<Station>;
  removeCustomStation(stationId: string): Promise<boolean>;
  getNowPlaying(stationId: string): Promise<NowPlayingTrack | null>;

  // Stream Proxy, AdShield & Recording
  startStream(station: Station, endpointIndex?: number): Promise<StreamTelemetry>;
  stopStream(): Promise<void>;
  getStreamTelemetry(): Promise<StreamTelemetry>;
  triggerManualAdSkip(): Promise<AdDetectionResult>;
  startRecording(): Promise<{ started: boolean; filePath?: string }>;
  stopRecording(): Promise<RecordingResult | null>;
  openRecordingsFolder(): Promise<void>;
  onMetadataUpdate(listener: (track: NowPlayingTrack) => void): UnsubscribeFn;
  onTelemetryUpdate(listener: (telemetry: StreamTelemetry) => void): UnsubscribeFn;
  onAdShieldEvent(listener: (event: AdDetectionResult) => void): UnsubscribeFn;

  // Persistence
  getState(): Promise<PersistedDesktopState>;
  toggleLikeSong(track: NowPlayingTrack): Promise<{ liked: boolean; likedSongs: LikedSong[] }>;
  updateLikedSongMeta(
    canonicalKey: string,
    patch: { userNote?: string; userTags?: string[] }
  ): Promise<LikedSong | null>;
  pinStation(station: Station, folderId?: string): Promise<PinnedStation[]>;
  unpinStation(stationId: string): Promise<PinnedStation[]>;
  saveFolders(folders: StationFolder[]): Promise<StationFolder[]>;
  saveEqPresets(presets: EqPreset[]): Promise<EqPreset[]>;
  updateSettings(patch: Partial<AppSettings>): Promise<AppSettings>;
  exportLikedSongs(format: ExportFormat): Promise<{ saved: boolean; filePath?: string }>;

  // OS, Window, Share & OBS
  openMiniPlayer(): Promise<void>;
  closeMiniPlayer(): Promise<void>;
  toggleFullscreen(): Promise<void>;
  minimizeWindow(): Promise<void>;
  maximizeWindow(): Promise<void>;
  closeWindow(): Promise<void>;
  copyShareImage(pngDataUrl: string): Promise<boolean>;
  copyText(text: string): Promise<boolean>;
  openExternalUrl(url: string): Promise<boolean>;
  writeObsNowPlaying(track: NowPlayingTrack | null): Promise<boolean>;
  onGlobalAction(listener: (event: GlobalActionEvent) => void): UnsubscribeFn;

  // Updates
  checkForUpdates(): Promise<UpdateCheckResult>;
  getUpdateStatus(): Promise<UpdateCheckResult | null>;
  onUpdateAvailable(listener: (info: UpdateCheckResult) => void): UnsubscribeFn;

  // Offline Travel Packs
  getOfflinePacks(): Promise<OfflinePacksListResult>;
  downloadOfflinePack(packId: string): Promise<DownloadedOfflinePack>;
  cancelOfflineDownload(packId: string): Promise<boolean>;
  deleteOfflinePack(packId: string): Promise<boolean>;
  openOfflineFolder(): Promise<void>;
  getOfflineMediaUrl(packId: string, fileName: string): Promise<string | null>;
  onOfflineDownloadProgress(listener: (progress: OfflineDownloadProgress) => void): UnsubscribeFn;
}

declare global {
  interface Window {
    ez2listen: EZ2ListenBridgeApi;
  }
}
