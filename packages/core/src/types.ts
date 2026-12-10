export type ProviderId =
  | 'radioparadise'
  | 'flacradio'
  | 'somafm'
  | 'fip'
  | 'francemusique'
  | 'swiss'
  | 'nts'
  | 'nightride'
  | 'rondo'
  | 'fluxfm'
  | 'kexp'
  | 'wqxr'
  | 'dublab'
  | 'concertzender'
  | 'publicradio'
  | 'indieradio'
  | 'radiobrowser'
  | 'soundscape'
  | 'custom';

export type AdFreeTier =
  | 'verified_zero_ads'
  | 'curated_protected'
  | 'unverified_commercial'
  | 'royalty_free_safe';

export type AdShieldMode = 'music_bridge' | 'auto_mute' | 'off';
export type StreamProtocol = 'icecast' | 'hls' | 'direct' | 'procedural';
export type AudioCodec = 'FLAC' | 'AAC' | 'MP3' | 'OGG' | 'WEBAUDIO' | 'UNKNOWN';
export type EmbedPreset = 'sleep' | 'chill' | 'jazz' | 'classical' | 'lobby-safe';
export type EmbedMode = 'card' | 'kiosk' | 'mini';

export interface StreamEndpoint {
  url: string;
  protocol: StreamProtocol;
  codec: AudioCodec;
  bitrateKbps?: number;
  label?: string;
}

export interface Station {
  id: string;
  providerId: ProviderId;
  remoteId: string;
  slug?: string;
  name: string;
  brandName?: string;
  description?: string;
  artworkUrl?: string;
  countryCode?: string;
  adFreeTier: AdFreeTier;
  lobbySafe?: boolean; // true only for royalty-free / procedural soundscapes safe for commercial spaces
  tags: string[];
  moods?: string[];
  year?: number;
  accentPrimary?: string;
  accentSecondary?: string;
  streams: StreamEndpoint[];
  externalWebUrl?: string;
}

export interface NowPlayingTrack {
  canonicalKey: string;
  title: string;
  artist: string;
  rawStreamTitle: string;
  album?: string;
  releaseYear?: number;
  artworkUrl?: string;
  previewUrl?: string;
  appleMusicUrl?: string;
  plainLyrics?: string;
  syncedLyrics?: string;
  stationId: string;
  stationName: string;
  providerId: ProviderId;
  startedAtIso: string;
}

export interface LikedSong extends NowPlayingTrack {
  likedAtIso: string;
  userNote?: string;
  userTags: string[];
}

export interface HistoryTrackEntry {
  canonicalKey: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  stationId: string;
  stationName: string;
  providerId: ProviderId;
  playedAtIso: string;
  durationSec?: number;
}

export interface PinnedStation {
  station: Station;
  folderId?: string;
  orderIndex: number;
  pinnedAtIso: string;
}

export interface StationFolder {
  id: string;
  name: string;
  icon?: string;
  orderIndex: number;
}

export interface EqBandGain {
  frequencyHz: 32 | 64 | 125 | 250 | 500 | 1000 | 2000 | 4000 | 8000 | 16000;
  gainDb: number;
}

export interface EqPreset {
  id: string;
  name: string;
  isBuiltIn: boolean;
  preampDb: number;
  bands: EqBandGain[];
}

export interface StreamTelemetry {
  activeEndpoint?: StreamEndpoint;
  localProxyUrl?: string;
  hlsProxyBaseUrl?: string;
  status: 'idle' | 'connecting' | 'playing' | 'paused' | 'buffering' | 'reconnecting' | 'error';
  bitrateKbps?: number;
  codec?: AudioCodec;
  dvrBufferedSeconds: number;
  isLiveEdge: boolean;
  isRecording: boolean;
  adShieldActive: boolean;
  adShieldReason?: string;
  blockedAdsCount: number;
  errorMessage?: string;
}

export interface AppSettings {
  theme: 'system' | 'dark' | 'light';
  dynamicAlbumTint: boolean;
  closeToTray: boolean;
  launchAtLogin: boolean;
  preferredAudioOutputDeviceId: string;
  preferredRpQuality: 'FLAC' | 'AAC_320' | 'AAC_128' | 'MP3_192';
  crossfadeSeconds: number;
  smartLoudnessEnabled: boolean;
  headphoneCrossfeedEnabled: boolean;
  tubeWarmthEnabled: boolean;
  activeEqPresetId: string;
  strictAdFreeOnly: boolean;
  adShieldMode: AdShieldMode;
  adBridgeFallbackStationId?: string;
  globalHotkeyLike: string;
  globalHotkeyPlayPause: string;
  globalHotkeyNextFav: string;
  obsExportEnabled: boolean;
}

export type SoundscapeCategory = 'music' | 'nature' | 'travel' | 'noise' | 'focus';

export type SoundscapeId =
  | 'brown-noise'
  | 'soft-rain'
  | 'ocean-waves'
  | 'warm-fireplace'
  | 'binaural-40hz'
  | 'pink-noise'
  | 'cabin-flight'
  | 'mountain-creek'
  | 'gen-eno-ambient'
  | 'gen-lofi-rhodes'
  | 'gen-deep-space'
  | 'gen-singing-bowls'
  | 'rain-on-tent'
  | 'night-train'
  | 'distant-thunder'
  | 'cozy-bistro'
  | 'summer-crickets'
  | 'vinyl-crackle'
  | 'white-noise'
  | 'green-noise'
  | 'binaural-4hz-sleep';

export interface SoundscapeMixLayer {
  id: SoundscapeId;
  gain: number;
}

export interface SoundscapeConfig {
  id: SoundscapeId;
  name: string;
  description: string;
  category?: SoundscapeCategory;
  tags: string[];
  accentPrimary: string;
  accentSecondary: string;
}

export interface EmbedConfig {
  preset: EmbedPreset;
  theme: 'guide2026' | 'dark' | 'light';
  lang:
    | 'en'
    | 'ro'
    | 'es'
    | 'de'
    | 'fr'
    | 'it'
    | 'pt'
    | 'pl'
    | 'el'
    | 'cs'
    | 'hr'
    | 'nl'
    | 'hu'
    | 'bg'
    | 'ru'
    | 'tr'
    | 'uk'
    | 'sv'
    | 'da'
    | 'fi'
    | 'sk'
    | 'sr'
    | 'ja'
    | 'zh'
    | 'ko'
    | 'vi'
    | 'id'
    | 'hi'
    | 'bn'
    | 'ar'
    | 'he'
    | 'fa';
  compact: boolean;
  mode?: EmbedMode;
  country?: string | null;
  soundscape?: SoundscapeId | null;
  ref?: string | null;
}

export interface AdDetectionResult {
  isAd: boolean;
  confidence: number;
  reason?: string;
  layer: 'none' | 'icy_metadata' | 'hls_scte35' | 'audio_signature' | 'manual_skip';
}

export interface NowPlayingApiResponse {
  stationId: string;
  track: NowPlayingTrack | null;
  isAdBreak: boolean;
  adReason?: string;
  source: 'json' | 'icy' | 'procedural' | 'none';
  cachedAtIso: string;
}

export interface LyricsApiResponse {
  artist: string;
  title: string;
  plainLyrics?: string;
  syncedLyrics?: string;
  source: 'lrclib' | 'none';
}

export interface ArtistDiscoveryTrack {
  canonicalKey: string;
  title: string;
  artist: string;
  album?: string;
  releaseYear?: number;
  artworkUrl?: string;
  previewUrl?: string;
  appleMusicUrl?: string;
}

export interface ArtistDiscoveryAlbum {
  id: string;
  title: string;
  artist: string;
  releaseYear?: number;
  trackCount?: number;
  artworkUrl?: string;
  appleMusicUrl?: string;
}

export interface ArtistDiscoveryMatch {
  name: string;
  genre: string;
  mappedTag?: string;
  artworkUrl?: string;
  tracks: ArtistDiscoveryTrack[];
  albums?: ArtistDiscoveryAlbum[];
}

export type ExportFormat = 'csv' | 'json' | 'txt';

export interface SocialShareLinks {
  x: string;
  facebook: string;
  whatsapp: string;
  telegram: string;
  reddit: string;
  email: string;
}

export interface CustomStreamInput {
  name: string;
  url: string;
  tags?: string[];
  description?: string;
}

export interface RecordingResult {
  filePath: string;
  durationSeconds: number;
  bytesWritten: number;
  stationName: string;
  startedAtIso: string;
}

export interface PersistedDesktopState {
  likedSongs: LikedSong[];
  pinnedStations: PinnedStation[];
  folders: StationFolder[];
  customStations: Station[];
  eqPresets: EqPreset[];
  settings: AppSettings;
  blockedAdsTotal: number;
  recentStationIds: string[];
}

export type OfflinePackSource = 'archive-cc' | 'radioparadise-block';

export interface OfflinePackTrack {
  id: string;
  title: string;
  artist: string;
  album?: string;
  durationSeconds?: number;
  remoteUrl: string;
  fileName: string;
  sizeBytes?: number;
  artworkUrl?: string;
  cueOffsetSeconds?: number;
}

export interface OfflinePackCatalogItem {
  id: string;
  source: OfflinePackSource;
  title: string;
  subtitle: string;
  description: string;
  moodTag: string;
  licenseName: string;
  licenseUrl: string;
  attributionText: string;
  artworkUrl: string;
  estimatedMinutes: number;
  estimatedSizeMb: number;
  estimatedTrackCount: number;
  desktopOnly: boolean;
  commercialSafe?: boolean;
  archiveIdentifier?: string;
  rpChannelId?: string;
}

export type DownloadedOfflineTrack = OfflinePackTrack & {
  storedBytes: number;
};

export interface DownloadedOfflinePack {
  packId: string;
  source: OfflinePackSource;
  title: string;
  subtitle: string;
  moodTag: string;
  licenseName: string;
  licenseUrl: string;
  attributionText: string;
  artworkUrl?: string;
  commercialSafe?: boolean;
  downloadedAtIso: string;
  totalBytes: number;
  totalDurationSeconds: number;
  blockAudioFileName?: string;
  tracks: DownloadedOfflineTrack[];
}

export interface OfflineDownloadProgress {
  packId: string;
  status: 'resolving' | 'downloading' | 'completed' | 'cancelled' | 'error';
  currentTrackIndex: number;
  totalTracks: number;
  currentTrackTitle?: string;
  bytesDownloaded: number;
  totalBytesEstimate: number;
  percent: number;
  errorMessage?: string;
}

export interface RadioParadiseResolvedBlock {
  channelId: string;
  blockId: string;
  audioUrl: string;
  ext: string;
  durationSeconds: number;
  bitrateLabel: string;
  tracks: OfflinePackTrack[];
}
