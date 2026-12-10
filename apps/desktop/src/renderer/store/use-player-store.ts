import { create } from 'zustand';
import {
  BUILTIN_EQ_PRESETS,
  DEFAULT_APP_SETTINGS,
  MAX_RECENTLY_PLAYED_ENTRIES,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  SOUNDSCAPE_CONFIGS,
  buildCanonicalTrackKey,
  canStationBeReportedBroken,
  createEmptyFeedbackSummary,
  historyEntryToNowPlayingTrack,
  isMeaningfulHistoryTrack,
  recordHistoryTrackEntry,
  type AdDetectionResult,
  type AppSettings,
  type BrokenReportReason,
  type CustomStreamInput,
  type DownloadedOfflinePack,
  type DownloadedOfflineTrack,
  type EqBandGain,
  type EqPreset,
  type ExportFormat,
  type HistoryTrackEntry,
  type LikedSong,
  type NowPlayingTrack,
  type OfflineDownloadProgress,
  type PinnedStation,
  type ProviderId,
  type RecordingResult,
  type SoundscapeId,
  type SoundscapeMixLayer,
  type Station,
  type StationFeedbackSummary,
  type StationFolder,
  type StationVote,
  type StreamTelemetry,
} from '@ez2listen/core';
import type {
  EZ2ListenBridgeApi,
  UnsubscribeFn,
  UpdateCheckResult,
} from '../../shared/ipc-channels';
import { getDesktopAudioEngine } from '../audio/audio-engine';
import { SleepCrossfadeController } from '../audio/sleep-crossfade';
import {
  registerMediaSessionHandlers,
  setMediaSessionPlaybackState,
  updateMediaSessionMetadata,
} from '../audio/smtc-media-session';

export type DesktopView = 'discover' | 'directory' | 'sources' | 'offline' | 'liked' | 'settings';
export type OfflineRepeatMode = 'all' | 'one' | 'off';

export interface ShareModalPayload {
  track: NowPlayingTrack | null;
  station: Station | null;
}

export interface PlayerStoreState {
  initialized: boolean;
  activeView: DesktopView;
  stations: Station[];
  loadingStations: boolean;

  activeStation: Station | null;
  nowPlaying: NowPlayingTrack | null;
  telemetry: StreamTelemetry;
  isPlaying: boolean;
  isBuffering: boolean;
  isRecording: boolean;
  lastRecording: RecordingResult | null;

  volume: number;
  muted: boolean;
  stationVolumeOffsets: Record<string, number>;
  overlayLayers: SoundscapeMixLayer[];
  overlayVolume: number;
  sleepTimerRemainingSec: number;
  sleepTimerTotalSec: number;
  previewingUrl: string | null;

  likedSongs: LikedSong[];
  recentlyPlayed: HistoryTrackEntry[];
  pinnedStations: PinnedStation[];
  folders: StationFolder[];
  customStations: Station[];
  eqPresets: EqPreset[];
  activeEqBands: EqBandGain[];
  settings: AppSettings;
  blockedAdsTotal: number;
  recentStationIds: string[];

  eqPanelOpen: boolean;
  shareModalOpen: boolean;
  sharePayload: ShareModalPayload | null;
  commandPaletteOpen: boolean;
  isFullscreen: boolean;
  toastMessage: string | null;

  updateInfo: UpdateCheckResult | null;
  checkingUpdates: boolean;
  updateBannerDismissed: boolean;

  // Community Feedback
  locallyHiddenStationIds: string[];
  stationFeedback: Record<string, StationFeedbackSummary>;
  brokenUndoToast: { stationId: string; stationName: string; expiresAtMs: number } | null;
  streamErrorPrompt: { stationId: string; stationName: string; providerId: ProviderId } | null;
  feedbackErrorToast: string | null;

  // Offline Travel Packs
  downloadedPacks: DownloadedOfflinePack[];
  offlineStorageBytes: number;
  offlineStorageDir: string;
  downloadProgressByPackId: Record<string, OfflineDownloadProgress>;
  activeOfflinePackId: string | null;
  activeOfflineTrackIndex: number;
  offlineCurrentTimeSec: number;
  offlineDurationSec: number;
  offlineShuffle: boolean;
  offlineRepeatMode: OfflineRepeatMode;

  // Actions
  initStore: () => Promise<void>;
  setView: (view: DesktopView) => void;
  loadStations: () => Promise<void>;
  playStation: (station: Station, endpointIndex?: number) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  playNextFavorite: () => Promise<void>;
  triggerManualAdSkip: () => Promise<void>;
  restoreFromAdBridge: () => void;
  toggleRecording: () => Promise<void>;
  toggleLikeCurrent: () => Promise<void>;
  toggleLikeTrack: (track: NowPlayingTrack | HistoryTrackEntry) => Promise<void>;
  recordPlayedTrack: (track: NowPlayingTrack | HistoryTrackEntry) => void;
  clearRecentlyPlayed: () => void;
  pinStation: (station: Station, folderId?: string) => Promise<void>;
  unpinStation: (stationId: string) => Promise<void>;
  setEqPreset: (presetId: string) => Promise<void>;
  setEqBandGain: (frequencyHz: EqBandGain['frequencyHz'], gainDb: number) => void;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  setStationVolumeOffset: (stationId: string, db: number) => void;
  resetStationVolumeOffset: (stationId: string) => void;
  startSoundscapeMix: (layers: SoundscapeMixLayer[]) => void;
  toggleOverlayLayer: (id: SoundscapeId, defaultGain?: number) => void;
  setOverlayVolume: (volume: number) => void;
  clearOverlay: () => void;
  setSleepTimer: (minutes: number) => void;
  cancelSleepTimer: () => void;
  playPreview: (url: string) => Promise<void>;
  stopPreview: () => void;
  toggleEqPanel: () => void;
  openShareModal: (payload?: ShareModalPayload) => void;
  closeShareModal: () => void;
  toggleCommandPalette: (open?: boolean) => void;
  toggleFullscreen: (force?: boolean) => Promise<void>;
  openMiniPlayer: () => Promise<void>;
  closeMiniPlayer: () => Promise<void>;
  addCustomStation: (input: CustomStreamInput) => Promise<Station | null>;
  exportLikedSongs: (format: ExportFormat) => Promise<{ saved: boolean; filePath?: string }>;
  checkForUpdates: () => Promise<UpdateCheckResult | null>;
  dismissUpdateBanner: () => void;
  openUpdateDownload: () => Promise<void>;
  showToast: (message: string) => void;
  clearToast: () => void;

  // Offline Travel Pack Actions
  refreshOfflinePacks: () => Promise<void>;
  downloadOfflinePack: (packId: string) => Promise<void>;
  cancelOfflineDownload: (packId: string) => Promise<void>;
  deleteOfflinePack: (packId: string) => Promise<void>;
  openOfflineFolder: () => Promise<void>;
  playOfflinePackTrack: (packId: string, trackIndex?: number) => Promise<void>;
  playAdjacentOfflineTrack: (direction: -1 | 1) => Promise<void>;
  seekOfflineTrack: (seconds: number) => void;
  toggleOfflineShuffle: () => void;
  cycleOfflineRepeatMode: () => void;
  fetchStationFeedback: (stationIds: readonly string[]) => Promise<void>;
  voteStation: (
    stationId: string,
    vote: StationVote,
    reason?: BrokenReportReason | null,
  ) => Promise<void>;
  reportStationBroken: (
    station: Station,
    reason?: BrokenReportReason | null,
  ) => Promise<void>;
  undoReportStationBroken: (stationId: string) => Promise<void>;
  dismissStreamErrorPrompt: () => void;
  dismissBrokenUndoToast: () => void;
  dismissFeedbackErrorToast: () => void;
}

const STATION_OFFSETS_STORAGE_KEY = 'ez2listen.desktop.stationVolumeOffsets.v1';
const RECENTLY_PLAYED_STORAGE_KEY = 'ez2listen.desktop.recentlyPlayed.v1';
const CLIENT_ID_STORAGE_KEY = 'ez2listen.desktop.clientId.v1';
const HIDDEN_STATIONS_STORAGE_KEY = 'ez2listen.desktop.hiddenStations.v1';
const MAX_STATION_VOLUME_OFFSETS = 200;

function getFeedbackApiBase(): string {
  const envUrl = (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_EZ2LISTEN_API_URL;
  return (envUrl || 'https://ez2listen.com').replace(/\/+$/, '');
}

function getDesktopClientId(): string {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'desktop_ephemeral_1';
  }
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && /^desktop_[A-Za-z0-9_-]{8,48}$/.test(existing)) {
      return existing;
    }
    const rand =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '').slice(0, 20)
        : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
    const created = `desktop_${rand}`;
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return 'desktop_ephemeral_1';
  }
}

function readPersistedHiddenStations(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(HIDDEN_STATIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writePersistedHiddenStations(ids: readonly string[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(HIDDEN_STATIONS_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors.
  }
}

function readPersistedRecentlyPlayed(): HistoryTrackEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(RECENTLY_PLAYED_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const entries: HistoryTrackEntry[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        'playedAtIso' in item &&
        typeof (item as { playedAtIso?: unknown }).playedAtIso === 'string' &&
        isMeaningfulHistoryTrack(item as HistoryTrackEntry)
      ) {
        entries.push(item as HistoryTrackEntry);
      }
      if (entries.length >= MAX_RECENTLY_PLAYED_ENTRIES) break;
    }
    return entries;
  } catch {
    return [];
  }
}

function writePersistedRecentlyPlayed(entries: readonly HistoryTrackEntry[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(
      RECENTLY_PLAYED_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_RECENTLY_PLAYED_ENTRIES)),
    );
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function readPersistedStationOffsets(): Record<string, number> {
  if (typeof window === 'undefined' || !window.localStorage) return {};
  try {
    const raw = window.localStorage.getItem(STATION_OFFSETS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: Record<string, number> = {};
    for (const [key, val] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof val === 'number' && Number.isFinite(val)) {
        result[key] = Math.round(Math.max(-12, Math.min(6, val)) * 2) / 2;
      }
    }
    return result;
  } catch {
    return {};
  }
}

function writePersistedStationOffsets(offsets: Record<string, number>): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STATION_OFFSETS_STORAGE_KEY, JSON.stringify(offsets));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

function upsertDesktopStationOffset(
  current: Record<string, number>,
  stationId: string,
  db: number
): Record<string, number> {
  const safeDb = Number.isFinite(db) ? db : 0;
  const clamped = Math.round(Math.max(-12, Math.min(6, safeDb)) * 2) / 2;
  const next: Record<string, number> = {};
  for (const [key, value] of Object.entries(current)) {
    if (key !== stationId) {
      next[key] = value;
    }
  }
  next[stationId] = clamped;
  const keys = Object.keys(next);
  if (keys.length > MAX_STATION_VOLUME_OFFSETS) {
    const excess = keys.length - MAX_STATION_VOLUME_OFFSETS;
    for (let i = 0; i < excess; i += 1) {
      const oldestKey = keys[i];
      if (oldestKey !== undefined) {
        delete next[oldestKey];
      }
    }
  }
  return next;
}

const DEFAULT_TELEMETRY: StreamTelemetry = {
  status: 'idle',
  dvrBufferedSeconds: 0,
  isLiveEdge: true,
  isRecording: false,
  adShieldActive: false,
  blockedAdsCount: 0,
};

function getBridge(): EZ2ListenBridgeApi | null {
  if (typeof window === 'undefined') return null;
  if (!window.ez2listen) return null;
  return window.ez2listen;
}

function buildFallbackSoundscapeStations(): Station[] {
  return SOUNDSCAPE_CONFIGS.map((cfg) => ({
    id: `soundscape:${cfg.id}`,
    providerId: 'soundscape',
    remoteId: cfg.id,
    name: cfg.name,
    brandName: 'EZ2Listen Soundscapes',
    description: cfg.description,
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: [...cfg.tags],
    accentPrimary: cfg.accentPrimary,
    accentSecondary: cfg.accentSecondary,
    streams: [
      {
        url: `procedural://soundscape/${cfg.id}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Procedural Web Audio (0 MB)',
      },
    ],
  }));
}

function applyDynamicAccent(station: Station | null, enabled: boolean): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (!enabled || !station) {
    root.style.setProperty('--accent-primary', '#3B82F6');
    root.style.setProperty('--accent-secondary', '#60A5FA');
    return;
  }
  root.style.setProperty('--accent-primary', station.accentPrimary || '#3B82F6');
  root.style.setProperty('--accent-secondary', station.accentSecondary || '#60A5FA');
}

function applyThemeAttribute(theme: AppSettings['theme']): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const prefersDark =
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true;
  const isDark = theme === 'dark' || (theme === 'system' && prefersDark);

  root.classList.toggle('dark', isDark);
  if (isDark) {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', 'light');
  }
}

let activeSubscriptions: UnsubscribeFn[] = [];
const sleepController = new SleepCrossfadeController();

function buildOfflineNowPlaying(
  pack: DownloadedOfflinePack,
  track: DownloadedOfflineTrack
): NowPlayingTrack {
  return {
    canonicalKey: buildCanonicalTrackKey(track.artist, track.title),
    title: track.title,
    artist: track.artist,
    rawStreamTitle: `${track.artist} - ${track.title}`,
    album: track.album ?? pack.title,
    artworkUrl: track.artworkUrl ?? pack.artworkUrl,
    stationId: `offline:${pack.packId}`,
    stationName: pack.title,
    providerId: 'custom',
    startedAtIso: new Date().toISOString(),
  };
}

function resolveCueTrackIndex(pack: DownloadedOfflinePack, timeSec: number): number {
  let matched = 0;
  for (let i = 0; i < pack.tracks.length; i += 1) {
    const cue = pack.tracks[i]?.cueOffsetSeconds ?? 0;
    if (cue <= timeSec + 0.25) {
      matched = i;
    }
  }
  return matched;
}

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  initialized: false,
  activeView: 'discover',
  stations: buildFallbackSoundscapeStations(),
  loadingStations: false,

  activeStation: null,
  nowPlaying: null,
  telemetry: DEFAULT_TELEMETRY,
  isPlaying: false,
  isBuffering: false,
  isRecording: false,
  lastRecording: null,

  volume: 0.85,
  muted: false,
  stationVolumeOffsets: readPersistedStationOffsets(),
  overlayLayers: [],
  overlayVolume: 0.35,
  sleepTimerRemainingSec: 0,
  sleepTimerTotalSec: 0,
  previewingUrl: null,

  likedSongs: [],
  recentlyPlayed: readPersistedRecentlyPlayed(),
  pinnedStations: [],
  folders: [],
  customStations: [],
  eqPresets: [...BUILTIN_EQ_PRESETS],
  activeEqBands: BUILTIN_EQ_PRESETS[0]?.bands.map((b) => ({ ...b })) ?? [],
  settings: { ...DEFAULT_APP_SETTINGS },
  blockedAdsTotal: 0,
  recentStationIds: [],

  eqPanelOpen: false,
  shareModalOpen: false,
  sharePayload: null,
  commandPaletteOpen: false,
  isFullscreen: false,
  toastMessage: null,

  updateInfo: null,
  checkingUpdates: false,
  updateBannerDismissed: false,

  locallyHiddenStationIds: readPersistedHiddenStations(),
  stationFeedback: {},
  brokenUndoToast: null,
  streamErrorPrompt: null,
  feedbackErrorToast: null,

  downloadedPacks: [],
  offlineStorageBytes: 0,
  offlineStorageDir: '',
  downloadProgressByPackId: {},
  activeOfflinePackId: null,
  activeOfflineTrackIndex: 0,
  offlineCurrentTimeSec: 0,
  offlineDurationSec: 0,
  offlineShuffle: false,
  offlineRepeatMode: 'all',

  initStore: async () => {
    if (get().initialized) return;
    applyThemeAttribute(get().settings.theme);

    // Clean up any prior listeners
    for (const unsub of activeSubscriptions) {
      unsub();
    }
    activeSubscriptions = [];

    const engine = getDesktopAudioEngine();
    const unsubEngine = engine.subscribe((engState) => {
      const currentState = get();
      if (currentState.activeOfflinePackId) {
        const activePack = currentState.downloadedPacks.find(
          (p) => p.packId === currentState.activeOfflinePackId
        );
        const nextDuration =
          engState.durationSec > 0 ? engState.durationSec : currentState.offlineDurationSec;

        if (activePack && activePack.blockAudioFileName) {
          const cueIdx = resolveCueTrackIndex(activePack, engState.currentTimeSec);
          if (cueIdx !== currentState.activeOfflineTrackIndex && activePack.tracks[cueIdx]) {
            const cueTrack = activePack.tracks[cueIdx]!;
            const nextNowPlaying = buildOfflineNowPlaying(activePack, cueTrack);
            updateMediaSessionMetadata(nextNowPlaying, null);
            set({
              isPlaying: engState.isPlaying,
              isBuffering: engState.isBuffering,
              previewingUrl: engState.previewPlayingUrl,
              offlineCurrentTimeSec: engState.currentTimeSec,
              offlineDurationSec: nextDuration,
              activeOfflineTrackIndex: cueIdx,
              nowPlaying: nextNowPlaying,
            });
            get().recordPlayedTrack(nextNowPlaying);
          } else {
            set({
              isPlaying: engState.isPlaying,
              isBuffering: engState.isBuffering,
              previewingUrl: engState.previewPlayingUrl,
              offlineCurrentTimeSec: engState.currentTimeSec,
              offlineDurationSec: nextDuration,
            });
          }
        } else {
          set({
            isPlaying: engState.isPlaying,
            isBuffering: engState.isBuffering,
            previewingUrl: engState.previewPlayingUrl,
            offlineCurrentTimeSec: engState.currentTimeSec,
            offlineDurationSec: nextDuration,
          });
        }
      } else {
        set((prev) => ({
          isPlaying: engState.isPlaying,
          isBuffering: engState.isBuffering,
          previewingUrl: engState.previewPlayingUrl,
          streamErrorPrompt: engState.isPlaying ? null : prev.streamErrorPrompt,
        }));
      }
      setMediaSessionPlaybackState(engState.isPlaying ? 'playing' : 'paused');
    });
    activeSubscriptions.push(unsubEngine);

    const unsubEnded = engine.onEnded(() => {
      const state = get();
      if (!state.activeOfflinePackId) return;
      const pack = state.downloadedPacks.find((p) => p.packId === state.activeOfflinePackId);
      if (!pack || pack.tracks.length === 0) return;

      if (pack.blockAudioFileName) {
        if (state.offlineRepeatMode === 'all' || state.offlineRepeatMode === 'one') {
          void get().playOfflinePackTrack(pack.packId, 0);
        }
        return;
      }

      if (state.offlineRepeatMode === 'one') {
        void get().playOfflinePackTrack(pack.packId, state.activeOfflineTrackIndex);
        return;
      }

      if (state.offlineShuffle && pack.tracks.length > 1) {
        let nextIdx = state.activeOfflineTrackIndex;
        while (nextIdx === state.activeOfflineTrackIndex) {
          nextIdx = Math.floor(Math.random() * pack.tracks.length);
        }
        void get().playOfflinePackTrack(pack.packId, nextIdx);
        return;
      }

      const nextIdx = state.activeOfflineTrackIndex + 1;
      if (nextIdx < pack.tracks.length) {
        void get().playOfflinePackTrack(pack.packId, nextIdx);
      } else if (state.offlineRepeatMode === 'all') {
        void get().playOfflinePackTrack(pack.packId, 0);
      }
    });
    activeSubscriptions.push(unsubEnded);

    const unsubSmtc = registerMediaSessionHandlers({
      onPlay: () => {
        void get().togglePlayPause();
      },
      onPause: () => {
        void get().togglePlayPause();
      },
      onNext: () => {
        if (get().activeOfflinePackId) {
          void get().playAdjacentOfflineTrack(1);
        } else {
          void get().playNextFavorite();
        }
      },
      onPrev: () => {
        if (get().activeOfflinePackId) {
          void get().playAdjacentOfflineTrack(-1);
        } else {
          void get().playNextFavorite();
        }
      },
    });
    activeSubscriptions.push(unsubSmtc);

    sleepController.setCallbacks({
      onTick: (remaining) => set({ sleepTimerRemainingSec: remaining }),
      onGainRamp: (gain) => engine.setSleepGainMultiplier(gain),
      onComplete: () => {
        engine.pause();
        engine.stopOverlay();
        engine.setSleepGainMultiplier(1);
        set({ sleepTimerRemainingSec: 0, sleepTimerTotalSec: 0, overlayLayers: [] });
        get().showToast('Sleep timer finished — playback paused.');
      },
    });

    const bridge = getBridge();
    if (bridge) {
      try {
        const persisted = await bridge.getState();
        const presets =
          persisted.eqPresets.length > 0 ? persisted.eqPresets : [...BUILTIN_EQ_PRESETS];
        const activePreset =
          presets.find((p) => p.id === persisted.settings.activeEqPresetId) ?? presets[0];

        set({
          likedSongs: persisted.likedSongs,
          pinnedStations: persisted.pinnedStations,
          folders: persisted.folders,
          customStations: persisted.customStations,
          eqPresets: presets,
          activeEqBands: activePreset
            ? activePreset.bands.map((b) => ({ ...b }))
            : get().activeEqBands,
          settings: persisted.settings,
          blockedAdsTotal: persisted.blockedAdsTotal,
          recentStationIds: persisted.recentStationIds,
        });

        applyThemeAttribute(persisted.settings.theme);
        engine.setSmartLoudness(persisted.settings.smartLoudnessEnabled);
        engine.setHeadphoneCrossfeed(persisted.settings.headphoneCrossfeedEnabled);
        engine.setTubeWarmth(persisted.settings.tubeWarmthEnabled);
        engine.setCrossfadeSeconds(persisted.settings.crossfadeSeconds);
        if (activePreset) {
          engine.applyEqPreset(activePreset);
        }
        if (persisted.settings.preferredAudioOutputDeviceId) {
          void engine.setOutputDevice(persisted.settings.preferredAudioOutputDeviceId);
        }

        activeSubscriptions.push(
          bridge.onMetadataUpdate((track) => {
            set({ nowPlaying: track });
            if (track) {
              get().recordPlayedTrack(track);
            }
            updateMediaSessionMetadata(track, get().activeStation);
            if (get().settings.obsExportEnabled) {
              void bridge.writeObsNowPlaying(track);
            }
          }),
          bridge.onTelemetryUpdate((telemetry) => {
            set((state) => {
              let nextPrompt = state.streamErrorPrompt;
              if (telemetry.status === 'playing') {
                nextPrompt = null;
              } else if (
                telemetry.status === 'error' &&
                state.activeStation &&
                canStationBeReportedBroken(state.activeStation) &&
                !state.locallyHiddenStationIds.includes(state.activeStation.id)
              ) {
                nextPrompt = {
                  stationId: state.activeStation.id,
                  stationName: state.activeStation.name,
                  providerId: state.activeStation.providerId,
                };
              }
              return {
                telemetry,
                isRecording: telemetry.isRecording,
                streamErrorPrompt: nextPrompt,
              };
            });
          }),
          bridge.onAdShieldEvent((event: AdDetectionResult) => {
            const currentSettings = get().settings;
            if (event.isAd) {
              set((state) => ({
                blockedAdsTotal: state.blockedAdsTotal + 1,
                telemetry: {
                  ...state.telemetry,
                  adShieldActive: true,
                  adShieldReason: event.reason,
                  blockedAdsCount: state.telemetry.blockedAdsCount + 1,
                },
              }));

              if (currentSettings.adShieldMode === 'music_bridge') {
                const fallbackId = (
                  currentSettings.adBridgeFallbackStationId?.replace('soundscape:', '') ||
                  'brown-noise'
                ) as SoundscapeId;
                engine.triggerAdBridge(event.reason || 'Stream break detected', fallbackId);
                get().showToast(`Continuity Bridge active: ${event.reason ?? 'Crossfaded to Soundscape'}`);
              } else if (currentSettings.adShieldMode === 'auto_mute') {
                engine.setMuted(true);
                set({ muted: true });
                get().showToast('Continuity Bridge muted stream break.');
              }
            } else {
              engine.restoreFromBridge();
              set((state) => ({
                telemetry: {
                  ...state.telemetry,
                  adShieldActive: false,
                  adShieldReason: undefined,
                },
              }));
            }
          }),
          bridge.onGlobalAction((action) => {
            if (action.type === 'toggle-play-pause') {
              void get().togglePlayPause();
            } else if (action.type === 'like-current-track') {
              void get().toggleLikeCurrent();
            } else if (action.type === 'next-favorite-station') {
              void get().playNextFavorite();
            } else if (action.type === 'manual-ad-skip') {
              void get().triggerManualAdSkip();
            }
          }),
          bridge.onUpdateAvailable((info) => {
            set({ updateInfo: info, updateBannerDismissed: false });
          })
        );

        if (typeof bridge.onOfflineDownloadProgress === 'function') {
          activeSubscriptions.push(
            bridge.onOfflineDownloadProgress((progress) => {
              set((state) => ({
                downloadProgressByPackId: {
                  ...state.downloadProgressByPackId,
                  [progress.packId]: progress,
                },
              }));
              if (progress.status === 'completed') {
                void get().refreshOfflinePacks();
              }
            })
          );
        }

        const existingUpdate = await bridge.getUpdateStatus?.().catch(() => null);
        if (existingUpdate) {
          set({ updateInfo: existingUpdate });
        }
        await get().refreshOfflinePacks();
      } catch {
        // Keep safe defaults if IPC state hydration fails
      }
    }

    set({ initialized: true });
    await get().loadStations();
  },

  setView: (view) => set({ activeView: view }),

  loadStations: async () => {
    const bridge = getBridge();
    if (!bridge) {
      set({ stations: buildFallbackSoundscapeStations(), loadingStations: false });
      return;
    }
    set({ loadingStations: true });
    try {
      const stations = await bridge.getStations({
        strictAdFreeOnly: get().settings.strictAdFreeOnly,
      });
      const resolved = stations.length > 0 ? stations : buildFallbackSoundscapeStations();
      set({
        stations: resolved,
        loadingStations: false,
      });
      void get().fetchStationFeedback(resolved.map((s) => s.id));
    } catch {
      set({ loadingStations: false });
    }
  },

  playStation: async (station, endpointIndex = 0) => {
    const engine = getDesktopAudioEngine();
    const bridge = getBridge();
    const currentSettings = get().settings;
    const stationGainDb = get().stationVolumeOffsets[station.id] ?? 0;
    engine.setCrossfadeSeconds(currentSettings.crossfadeSeconds);
    engine.setStationGainDb(stationGainDb);

    set((state) => ({
      activeStation: station,
      activeOfflinePackId: null,
      activeOfflineTrackIndex: 0,
      offlineCurrentTimeSec: 0,
      offlineDurationSec: 0,
      nowPlaying: null,
      isBuffering: true,
      recentStationIds: [
        station.id,
        ...state.recentStationIds.filter((id) => id !== station.id),
      ].slice(0, 12),
    }));

    applyDynamicAccent(station, currentSettings.dynamicAlbumTint);
    updateMediaSessionMetadata(null, station);

    if (station.providerId === 'soundscape') {
      if (bridge) {
        void bridge.stopStream().catch(() => {});
      }
      await engine.playStation(station);
      set({
        telemetry: {
          ...DEFAULT_TELEMETRY,
          status: 'playing',
          codec: 'WEBAUDIO',
          activeEndpoint: station.streams[0],
        },
      });
      return;
    }

    let telemetry: StreamTelemetry = {
      ...DEFAULT_TELEMETRY,
      status: 'connecting',
      activeEndpoint: station.streams[endpointIndex] ?? station.streams[0],
    };

    if (bridge) {
      try {
        telemetry = await bridge.startStream(station, endpointIndex);
        set({ telemetry });
      } catch {
        // Fallback to direct stream URL if proxy fails
      }
    }

    await engine.playStation(station, {
      localProxyUrl: telemetry.localProxyUrl,
      hlsProxyBaseUrl: telemetry.hlsProxyBaseUrl,
      endpoint: telemetry.activeEndpoint ?? station.streams[endpointIndex] ?? station.streams[0],
    });
  },

  togglePlayPause: async () => {
    const engine = getDesktopAudioEngine();
    const { isPlaying, activeStation, activeOfflinePackId, stations } = get();
    if (isPlaying) {
      engine.pause();
      return;
    }
    if (activeStation || activeOfflinePackId) {
      await engine.resume();
    } else if (stations[0]) {
      await get().playStation(stations[0]);
    }
  },

  playNextFavorite: async () => {
    const { pinnedStations, stations, activeStation } = get();
    const pool =
      pinnedStations.length > 0 ? pinnedStations.map((p) => p.station) : stations;
    if (pool.length === 0) return;

    const currentIdx = activeStation
      ? pool.findIndex((s) => s.id === activeStation.id)
      : -1;
    const nextStation = pool[(currentIdx + 1) % pool.length];
    if (nextStation) {
      await get().playStation(nextStation);
    }
  },

  triggerManualAdSkip: async () => {
    const engine = getDesktopAudioEngine();
    const bridge = getBridge();
    const fallbackId = (
      get().settings.adBridgeFallbackStationId?.replace('soundscape:', '') || 'brown-noise'
    ) as SoundscapeId;

    if (bridge) {
      try {
        await bridge.triggerManualAdSkip();
      } catch {
        // Continue with local bridge fallback
      }
    }

    engine.triggerAdBridge('Manual Break Bridge', fallbackId);
    set((state) => ({
      blockedAdsTotal: state.blockedAdsTotal + 1,
      telemetry: {
        ...state.telemetry,
        adShieldActive: true,
        adShieldReason: 'Manual Break Bridge',
        blockedAdsCount: state.telemetry.blockedAdsCount + 1,
      },
    }));
    get().showToast('Stream Continuity Bridge active — crossfaded to Soundscape.');
  },

  restoreFromAdBridge: () => {
    const engine = getDesktopAudioEngine();
    engine.restoreFromBridge();
    set((state) => ({
      telemetry: {
        ...state.telemetry,
        adShieldActive: false,
        adShieldReason: undefined,
      },
    }));
    get().showToast('Returned to live radio stream.');
  },

  toggleRecording: async () => {
    const bridge = getBridge();
    const { isRecording, activeStation } = get();
    if (!activeStation) {
      get().showToast('Start a station before recording.');
      return;
    }

    if (!bridge) {
      set({ isRecording: !isRecording });
      get().showToast(
        !isRecording ? 'Recording started (30s pre-roll).' : 'Recording stopped.'
      );
      return;
    }

    if (isRecording) {
      const result = await bridge.stopRecording();
      set({ isRecording: false, lastRecording: result });
      if (result) {
        get().showToast(
          `Saved ${result.durationSeconds}s clip to ${result.filePath}`
        );
      }
    } else {
      const started = await bridge.startRecording();
      if (started.started) {
        set({ isRecording: true });
        get().showToast('Recording live clip with 30s pre-roll...');
      } else {
        get().showToast('Unable to start recording on current stream.');
      }
    }
  },

  toggleLikeCurrent: async () => {
    const { nowPlaying, activeStation } = get();
    if (nowPlaying) {
      await get().toggleLikeTrack(nowPlaying);
      return;
    }
    if (activeStation) {
      const fallbackTrack: NowPlayingTrack = {
        canonicalKey: `${activeStation.id}::live`,
        title: activeStation.name,
        artist: activeStation.brandName || activeStation.providerId,
        rawStreamTitle: activeStation.name,
        stationId: activeStation.id,
        stationName: activeStation.name,
        providerId: activeStation.providerId,
        artworkUrl: activeStation.artworkUrl,
        startedAtIso: new Date().toISOString(),
      };
      await get().toggleLikeTrack(fallbackTrack);
    }
  },

  toggleLikeTrack: async (rawTrack) => {
    const track = historyEntryToNowPlayingTrack(rawTrack);
    const targetNormKey = track.canonicalKey.trim().toLowerCase();
    const bridge = getBridge();
    if (bridge) {
      try {
        const res = await bridge.toggleLikeSong(track);
        set({ likedSongs: res.likedSongs });
        get().showToast(
          res.liked ? `Saved "${track.title}" to Liked Songs` : `Removed "${track.title}"`
        );
        return;
      } catch {
        // Fallback to local state mutation
      }
    }

    set((state) => {
      const exists = state.likedSongs.some(
        (s) => s.canonicalKey.trim().toLowerCase() === targetNormKey,
      );
      if (exists) {
        return {
          likedSongs: state.likedSongs.filter(
            (s) => s.canonicalKey.trim().toLowerCase() !== targetNormKey,
          ),
        };
      }
      const nextLiked: LikedSong = {
        ...track,
        likedAtIso: new Date().toISOString(),
        userTags: [],
      };
      return {
        likedSongs: [nextLiked, ...state.likedSongs],
      };
    });
  },

  recordPlayedTrack: (track) => {
    const next = recordHistoryTrackEntry(get().recentlyPlayed, track);
    writePersistedRecentlyPlayed(next);
    set({ recentlyPlayed: next });
  },

  clearRecentlyPlayed: () => {
    writePersistedRecentlyPlayed([]);
    set({ recentlyPlayed: [] });
  },

  pinStation: async (station, folderId) => {
    const bridge = getBridge();
    if (bridge) {
      try {
        const updated = await bridge.pinStation(station, folderId);
        set({ pinnedStations: updated });
        get().showToast(`Pinned ${station.name}`);
        return;
      } catch {
        // Fallback to local update
      }
    }

    set((state) => {
      if (state.pinnedStations.some((p) => p.station.id === station.id)) {
        return state;
      }
      const nextPin: PinnedStation = {
        station,
        folderId,
        orderIndex: state.pinnedStations.length,
        pinnedAtIso: new Date().toISOString(),
      };
      return { pinnedStations: [...state.pinnedStations, nextPin] };
    });
  },

  unpinStation: async (stationId) => {
    const bridge = getBridge();
    if (bridge) {
      try {
        const updated = await bridge.unpinStation(stationId);
        set({ pinnedStations: updated });
        return;
      } catch {
        // Fallback to local update
      }
    }

    set((state) => ({
      pinnedStations: state.pinnedStations.filter((p) => p.station.id !== stationId),
    }));
  },

  setEqPreset: async (presetId) => {
    const preset = get().eqPresets.find((p) => p.id === presetId);
    if (!preset) return;

    const engine = getDesktopAudioEngine();
    engine.applyEqPreset(preset);

    set({
      activeEqBands: preset.bands.map((b) => ({ ...b })),
    });
    await get().updateSettings({ activeEqPresetId: presetId });
  },

  setEqBandGain: (frequencyHz, gainDb) => {
    const clamped = Math.max(-12, Math.min(12, gainDb));
    const engine = getDesktopAudioEngine();
    engine.setEqBandGain(frequencyHz, clamped);

    set((state) => ({
      activeEqBands: state.activeEqBands.map((band) =>
        band.frequencyHz === frequencyHz ? { ...band, gainDb: clamped } : band
      ),
    }));
  },

  updateSettings: async (patch) => {
    const bridge = getBridge();
    const merged: AppSettings = { ...get().settings, ...patch };
    set({ settings: merged });

    const engine = getDesktopAudioEngine();
    if (patch.theme !== undefined) {
      applyThemeAttribute(merged.theme);
    }
    if (patch.dynamicAlbumTint !== undefined) {
      applyDynamicAccent(get().activeStation, merged.dynamicAlbumTint);
    }
    if (patch.smartLoudnessEnabled !== undefined) {
      engine.setSmartLoudness(merged.smartLoudnessEnabled);
    }
    if (patch.headphoneCrossfeedEnabled !== undefined) {
      engine.setHeadphoneCrossfeed(merged.headphoneCrossfeedEnabled);
    }
    if (patch.tubeWarmthEnabled !== undefined) {
      engine.setTubeWarmth(merged.tubeWarmthEnabled);
    }
    if (patch.crossfadeSeconds !== undefined) {
      engine.setCrossfadeSeconds(merged.crossfadeSeconds);
    }
    if (patch.preferredAudioOutputDeviceId !== undefined) {
      void engine.setOutputDevice(merged.preferredAudioOutputDeviceId);
    }

    if (bridge) {
      try {
        const saved = await bridge.updateSettings(patch);
        set({ settings: saved });
      } catch {
        // Keep optimistic local settings
      }
    }

    if (patch.strictAdFreeOnly !== undefined) {
      await get().loadStations();
    }
  },

  setVolume: (volume) => {
    const clamped = Math.max(0, Math.min(1, volume));
    getDesktopAudioEngine().setVolume(clamped);
    set({ volume: clamped, muted: clamped === 0 ? true : false });
  },

  toggleMute: () => {
    const nextMuted = !get().muted;
    getDesktopAudioEngine().setMuted(nextMuted);
    set({ muted: nextMuted });
  },

  setStationVolumeOffset: (stationId, db) => {
    if (!stationId) return;
    const nextOffsets = upsertDesktopStationOffset(get().stationVolumeOffsets, stationId, db);
    writePersistedStationOffsets(nextOffsets);
    set({ stationVolumeOffsets: nextOffsets });
    if (get().activeStation?.id === stationId) {
      getDesktopAudioEngine().setStationGainDb(nextOffsets[stationId] ?? 0);
    }
  },

  resetStationVolumeOffset: (stationId) => {
    if (!stationId) return;
    const current = get().stationVolumeOffsets;
    if (!(stationId in current)) return;
    const nextOffsets = { ...current };
    delete nextOffsets[stationId];
    writePersistedStationOffsets(nextOffsets);
    set({ stationVolumeOffsets: nextOffsets });
    if (get().activeStation?.id === stationId) {
      getDesktopAudioEngine().setStationGainDb(0);
    }
  },

  startSoundscapeMix: (layers) => {
    const engine = getDesktopAudioEngine();
    const bridge = getBridge();
    if (bridge) {
      void bridge.stopStream().catch(() => {});
    }
    engine.startMix(layers);
    set({
      activeOfflinePackId: null,
      activeOfflineTrackIndex: 0,
      offlineCurrentTimeSec: 0,
      offlineDurationSec: 0,
      telemetry: {
        ...DEFAULT_TELEMETRY,
        status: layers.length > 0 ? 'playing' : 'idle',
        codec: 'WEBAUDIO',
      },
    });
  },

  toggleOverlayLayer: (id, defaultGain = 70) => {
    const engine = getDesktopAudioEngine();
    const current = get().overlayLayers;
    const exists = current.some((layer) => layer.id === id);
    let next: SoundscapeMixLayer[];
    if (exists) {
      next = current.filter((layer) => layer.id !== id);
    } else if (current.length >= MAX_SOUNDSCAPE_MIX_LAYERS) {
      next = [...current.slice(1), { id, gain: defaultGain }];
    } else {
      next = [...current, { id, gain: defaultGain }];
    }

    if (next.length === 0) {
      engine.stopOverlay();
    } else {
      engine.startOverlay(next);
    }
    set({ overlayLayers: next });
  },

  setOverlayVolume: (volume) => {
    const clamped = Number.isFinite(volume) ? Math.max(0, Math.min(1, volume)) : 0.35;
    getDesktopAudioEngine().setOverlayVolume(clamped);
    set({ overlayVolume: clamped });
  },

  clearOverlay: () => {
    getDesktopAudioEngine().stopOverlay();
    set({ overlayLayers: [] });
  },

  setSleepTimer: (minutes) => {
    if (minutes <= 0) {
      get().cancelSleepTimer();
      return;
    }
    const totalSec = Math.round(minutes * 60);
    set({ sleepTimerTotalSec: totalSec, sleepTimerRemainingSec: totalSec });
    sleepController.start(minutes, 15);
    get().showToast(`Sleep timer set for ${minutes} min.`);
  },

  cancelSleepTimer: () => {
    sleepController.cancel();
    set({ sleepTimerRemainingSec: 0, sleepTimerTotalSec: 0 });
  },

  playPreview: async (url) => {
    await getDesktopAudioEngine().playPreview(url);
  },

  stopPreview: () => {
    getDesktopAudioEngine().stopPreview();
  },

  toggleEqPanel: () => set((state) => ({ eqPanelOpen: !state.eqPanelOpen })),

  openShareModal: (payload) => {
    const fallbackPayload: ShareModalPayload = payload ?? {
      track: get().nowPlaying,
      station: get().activeStation,
    };
    set({ shareModalOpen: true, sharePayload: fallbackPayload });
  },

  closeShareModal: () => set({ shareModalOpen: false }),

  toggleCommandPalette: (open) =>
    set((state) => ({
      commandPaletteOpen: typeof open === 'boolean' ? open : !state.commandPaletteOpen,
    })),

  toggleFullscreen: async (force) => {
    const next = typeof force === 'boolean' ? force : !get().isFullscreen;
    set({ isFullscreen: next });
    const bridge = getBridge();
    if (bridge) {
      try {
        await bridge.toggleFullscreen();
      } catch {
        // Ignore window API errors in headless tests
      }
    }
  },

  openMiniPlayer: async () => {
    const bridge = getBridge();
    if (bridge) {
      await bridge.openMiniPlayer();
    }
  },

  closeMiniPlayer: async () => {
    const bridge = getBridge();
    if (bridge) {
      await bridge.closeMiniPlayer();
    }
  },

  addCustomStation: async (input) => {
    const bridge = getBridge();
    if (bridge) {
      try {
        const station = await bridge.addCustomStation(input);
        set((state) => ({
          customStations: [station, ...state.customStations],
          stations: [station, ...state.stations],
        }));
        get().showToast(`Added custom station "${station.name}"`);
        return station;
      } catch {
        get().showToast('Invalid stream URL. Use HTTPS or HTTP.');
        return null;
      }
    }

    const localStation: Station = {
      id: `custom:${Date.now()}`,
      providerId: 'custom',
      remoteId: input.url,
      name: input.name.trim() || 'Custom Stream',
      description: input.description,
      adFreeTier: 'unverified_commercial',
      tags: input.tags ?? ['custom'],
      streams: [
        {
          url: input.url,
          protocol: input.url.includes('.m3u8') ? 'hls' : 'direct',
          codec: 'UNKNOWN',
        },
      ],
    };

    set((state) => ({
      customStations: [localStation, ...state.customStations],
      stations: [localStation, ...state.stations],
    }));
    return localStation;
  },

  exportLikedSongs: async (format) => {
    const bridge = getBridge();
    if (bridge) {
      const result = await bridge.exportLikedSongs(format);
      if (result.saved) {
        get().showToast(`Exported Liked Songs (.${format.toUpperCase()})`);
      }
      return result;
    }
    return { saved: false };
  },

  checkForUpdates: async () => {
    const bridge = getBridge();
    if (!bridge) return null;
    set({ checkingUpdates: true });
    try {
      const result = await bridge.checkForUpdates();
      set({
        updateInfo: result,
        checkingUpdates: false,
        ...(result.status === 'update-available' ? { updateBannerDismissed: false } : {}),
      });
      if (result.status === 'update-available' && result.latestVersion) {
        get().showToast(`Update available: v${result.latestVersion}`);
      } else if (result.status === 'up-to-date') {
        get().showToast(`EZ2Listen v${result.currentVersion} is up to date.`);
      } else if (result.status === 'error') {
        get().showToast('Could not reach update server.');
      }
      return result;
    } catch {
      set({ checkingUpdates: false });
      return null;
    }
  },

  dismissUpdateBanner: () => set({ updateBannerDismissed: true }),

  openUpdateDownload: async () => {
    const info = get().updateInfo;
    const targetUrl =
      info?.downloadUrl ||
      info?.releaseUrl ||
      'https://github.com/wilhelm-create/EZ2Listen/releases/latest';
    const bridge = getBridge();
    if (bridge) {
      await bridge.openExternalUrl(targetUrl);
    } else if (typeof window !== 'undefined') {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
  },

  showToast: (message) => {
    set({ toastMessage: message });
    setTimeout(() => {
      if (get().toastMessage === message) {
        set({ toastMessage: null });
      }
    }, 3600);
  },

  clearToast: () => set({ toastMessage: null }),

  refreshOfflinePacks: async () => {
    const bridge = getBridge();
    if (!bridge || typeof bridge.getOfflinePacks !== 'function') return;
    try {
      const result = await bridge.getOfflinePacks();
      set({
        downloadedPacks: result.packs,
        offlineStorageBytes: result.totalBytes,
        offlineStorageDir: result.storageDir,
      });
    } catch {
      // Non-fatal in headless/mocked environments
    }
  },

  downloadOfflinePack: async (packId) => {
    const bridge = getBridge();
    if (!bridge || typeof bridge.downloadOfflinePack !== 'function') {
      get().showToast('Offline downloads require the desktop runtime.');
      return;
    }
    set((state) => ({
      downloadProgressByPackId: {
        ...state.downloadProgressByPackId,
        [packId]: {
          packId,
          status: 'resolving',
          currentTrackIndex: 0,
          totalTracks: 0,
          bytesDownloaded: 0,
          totalBytesEstimate: 0,
          percent: 0,
        },
      },
    }));

    try {
      const downloaded = await bridge.downloadOfflinePack(packId);
      await get().refreshOfflinePacks();
      set((state) => {
        const nextProgress = { ...state.downloadProgressByPackId };
        delete nextProgress[packId];
        return { downloadProgressByPackId: nextProgress };
      });
      get().showToast(`Downloaded "${downloaded.title}" for offline playback.`);
    } catch (err: unknown) {
      const progressStatus = get().downloadProgressByPackId[packId]?.status;
      if (progressStatus === 'cancelled') {
        get().showToast('Offline download cancelled.');
      } else {
        const msg = err instanceof Error ? err.message : 'Download failed';
        get().showToast(`Offline download failed: ${msg}`);
      }
    }
  },

  cancelOfflineDownload: async (packId) => {
    const bridge = getBridge();
    if (!bridge || typeof bridge.cancelOfflineDownload !== 'function') return;
    try {
      await bridge.cancelOfflineDownload(packId);
      set((state) => {
        const next = { ...state.downloadProgressByPackId };
        delete next[packId];
        return { downloadProgressByPackId: next };
      });
    } catch {
      // Ignore cancel errors
    }
  },

  deleteOfflinePack: async (packId) => {
    const bridge = getBridge();
    if (!bridge || typeof bridge.deleteOfflinePack !== 'function') return;
    if (get().activeOfflinePackId === packId) {
      getDesktopAudioEngine().stop();
      set({
        activeOfflinePackId: null,
        activeOfflineTrackIndex: 0,
        offlineCurrentTimeSec: 0,
        offlineDurationSec: 0,
        nowPlaying: null,
        telemetry: DEFAULT_TELEMETRY,
      });
    }
    try {
      await bridge.deleteOfflinePack(packId);
      set((state) => {
        const nextProgress = { ...state.downloadProgressByPackId };
        delete nextProgress[packId];
        return { downloadProgressByPackId: nextProgress };
      });
      await get().refreshOfflinePacks();
      get().showToast('Removed offline pack from disk.');
    } catch {
      get().showToast('Could not remove offline pack.');
    }
  },

  openOfflineFolder: async () => {
    const bridge = getBridge();
    if (!bridge || typeof bridge.openOfflineFolder !== 'function') return;
    await bridge.openOfflineFolder();
  },

  playOfflinePackTrack: async (packId, trackIndex = 0) => {
    const pack = get().downloadedPacks.find((p) => p.packId === packId);
    if (!pack || pack.tracks.length === 0) {
      get().showToast('Offline pack is not available on disk.');
      return;
    }

    const validIndex = Math.max(0, Math.min(pack.tracks.length - 1, trackIndex));
    const track = pack.tracks[validIndex];
    if (!track) return;

    const bridge = getBridge();
    if (bridge) {
      void bridge.stopStream().catch(() => {});
    }

    const mediaUrl =
      bridge && typeof bridge.getOfflineMediaUrl === 'function'
        ? await bridge.getOfflineMediaUrl(pack.packId, track.fileName)
        : track.remoteUrl;

    if (!mediaUrl) {
      get().showToast('Offline audio file could not be resolved.');
      return;
    }

    const offlineNowPlaying = buildOfflineNowPlaying(pack, track);
    const startAt = track.cueOffsetSeconds ?? 0;
    const duration =
      pack.source === 'radioparadise-block'
        ? pack.totalDurationSeconds
        : (track.durationSeconds ?? 0);

    set({
      activeStation: null,
      activeOfflinePackId: pack.packId,
      activeOfflineTrackIndex: validIndex,
      nowPlaying: offlineNowPlaying,
      offlineCurrentTimeSec: startAt,
      offlineDurationSec: duration,
      isBuffering: true,
      telemetry: {
        ...DEFAULT_TELEMETRY,
        status: 'playing',
        codec: pack.source === 'radioparadise-block' ? 'AAC' : 'MP3',
        bitrateKbps: pack.source === 'radioparadise-block' ? 320 : undefined,
      },
    });

    applyDynamicAccent(null, get().settings.dynamicAlbumTint);
    updateMediaSessionMetadata(offlineNowPlaying, null);
    get().recordPlayedTrack(offlineNowPlaying);

    await getDesktopAudioEngine().playOfflineMedia(mediaUrl, startAt);
  },

  playAdjacentOfflineTrack: async (direction) => {
    const { activeOfflinePackId, activeOfflineTrackIndex, downloadedPacks, offlineShuffle } = get();
    if (!activeOfflinePackId) return;
    const pack = downloadedPacks.find((p) => p.packId === activeOfflinePackId);
    if (!pack || pack.tracks.length === 0) return;

    let nextIdx: number;
    if (offlineShuffle && pack.tracks.length > 1) {
      nextIdx = activeOfflineTrackIndex;
      while (nextIdx === activeOfflineTrackIndex) {
        nextIdx = Math.floor(Math.random() * pack.tracks.length);
      }
    } else {
      nextIdx = (activeOfflineTrackIndex + direction + pack.tracks.length) % pack.tracks.length;
    }

    await get().playOfflinePackTrack(pack.packId, nextIdx);
  },

  seekOfflineTrack: (seconds) => {
    const { activeOfflinePackId, downloadedPacks } = get();
    getDesktopAudioEngine().seek(seconds);
    if (!activeOfflinePackId) return;
    const pack = downloadedPacks.find((p) => p.packId === activeOfflinePackId);
    if (pack && pack.blockAudioFileName) {
      const cueIdx = resolveCueTrackIndex(pack, seconds);
      const cueTrack = pack.tracks[cueIdx];
      if (cueTrack) {
        const nextNowPlaying = buildOfflineNowPlaying(pack, cueTrack);
        updateMediaSessionMetadata(nextNowPlaying, null);
        set({
          offlineCurrentTimeSec: seconds,
          activeOfflineTrackIndex: cueIdx,
          nowPlaying: nextNowPlaying,
        });
        get().recordPlayedTrack(nextNowPlaying);
        return;
      }
    }
    set({ offlineCurrentTimeSec: seconds });
  },

  toggleOfflineShuffle: () =>
    set((state) => ({ offlineShuffle: !state.offlineShuffle })),

  cycleOfflineRepeatMode: () =>
    set((state) => ({
      offlineRepeatMode:
        state.offlineRepeatMode === 'all'
          ? 'one'
          : state.offlineRepeatMode === 'one'
            ? 'off'
            : 'all',
    })),

  fetchStationFeedback: async (stationIds) => {
    const uniqueIds = Array.from(new Set(stationIds.filter(Boolean))).slice(0, 120);
    if (uniqueIds.length === 0) return;
    try {
      const res = await fetch(
        `${getFeedbackApiBase()}/api/stations/feedback?ids=${encodeURIComponent(uniqueIds.join(','))}`,
        {
          headers: { 'X-EZ2Listen-Client-Id': getDesktopClientId() },
        },
      );
      if (!res.ok) return;
      const data = (await res.json()) as {
        summaries?: Record<string, StationFeedbackSummary>;
        hiddenIds?: string[];
      };
      const summaries = data.summaries ?? {};
      const hiddenSet = new Set(data.hiddenIds ?? []);
      set((prev) => ({
        stationFeedback: { ...prev.stationFeedback, ...summaries },
        stations:
          hiddenSet.size > 0
            ? prev.stations.filter((s) => !hiddenSet.has(s.id))
            : prev.stations,
      }));
    } catch {
      // Offline or unreachable; keep local state.
    }
  },

  voteStation: async (stationId, vote, reason = null) => {
    if (!stationId) return;
    const prevSummary =
      get().stationFeedback[stationId] ?? createEmptyFeedbackSummary(stationId);
    const nextSummary: StationFeedbackSummary = { ...prevSummary };
    if (vote === 'like') {
      if (prevSummary.userVote === 'like') {
        nextSummary.likes = Math.max(0, prevSummary.likes - 1);
        nextSummary.userVote = null;
      } else {
        nextSummary.likes += 1;
        if (prevSummary.userVote === 'dislike') {
          nextSummary.dislikes = Math.max(0, prevSummary.dislikes - 1);
        }
        nextSummary.userVote = 'like';
      }
    } else if (prevSummary.userVote === 'dislike' && !reason) {
      nextSummary.dislikes = Math.max(0, prevSummary.dislikes - 1);
      nextSummary.userVote = null;
    } else {
      if (prevSummary.userVote !== 'dislike') nextSummary.dislikes += 1;
      if (prevSummary.userVote === 'like') {
        nextSummary.likes = Math.max(0, prevSummary.likes - 1);
      }
      nextSummary.userVote = 'dislike';
      if (reason) nextSummary.userReason = reason;
    }

    set((prev) => ({
      stationFeedback: { ...prev.stationFeedback, [stationId]: nextSummary },
    }));

    try {
      const res = await fetch(`${getFeedbackApiBase()}/api/stations/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-EZ2Listen-Client-Id': getDesktopClientId(),
        },
        body: JSON.stringify({ action: 'vote', stationId, vote, reason }),
      });
      if (res.ok) {
        const data = (await res.json()) as { summary?: StationFeedbackSummary };
        if (data.summary) {
          const confirmed = data.summary;
          set((prev) => ({
            stationFeedback: { ...prev.stationFeedback, [stationId]: confirmed },
          }));
        }
      }
    } catch {
      // Keep optimistic update when offline.
    }
  },

  reportStationBroken: async (station, reason = null) => {
    if (!canStationBeReportedBroken(station)) return;
    const stationId = station.id;
    const prevSummary =
      get().stationFeedback[stationId] ?? createEmptyFeedbackSummary(stationId);
    const optimistic: StationFeedbackSummary = {
      ...prevSummary,
      brokenReports: prevSummary.userReportedBroken
        ? prevSummary.brokenReports
        : prevSummary.brokenReports + 1,
      userReportedBroken: true,
      userReason: reason ?? prevSummary.userReason ?? null,
    };

    const nextHidden = get().locallyHiddenStationIds.includes(stationId)
      ? get().locallyHiddenStationIds
      : [...get().locallyHiddenStationIds, stationId];
    writePersistedHiddenStations(nextHidden);

    set((prev) => ({
      locallyHiddenStationIds: nextHidden,
      stationFeedback: { ...prev.stationFeedback, [stationId]: optimistic },
      brokenUndoToast: {
        stationId,
        stationName: station.name,
        expiresAtMs: Date.now() + 5000,
      },
      streamErrorPrompt:
        prev.streamErrorPrompt?.stationId === stationId ? null : prev.streamErrorPrompt,
    }));

    try {
      const res = await fetch(`${getFeedbackApiBase()}/api/stations/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-EZ2Listen-Client-Id': getDesktopClientId(),
        },
        body: JSON.stringify({
          action: 'report_broken',
          stationId,
          providerId: station.providerId,
          broken: true,
          reason,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          accepted: boolean;
          reason?: string;
          summary?: StationFeedbackSummary;
        };
        if (!data.accepted && data.reason === 'daily_cap') {
          const restored = get().locallyHiddenStationIds.filter((id) => id !== stationId);
          writePersistedHiddenStations(restored);
          set((prev) => ({
            locallyHiddenStationIds: restored,
            stationFeedback: { ...prev.stationFeedback, [stationId]: prevSummary },
            brokenUndoToast: null,
            feedbackErrorToast: 'daily_cap',
          }));
          return;
        }
        if (data.summary) {
          const confirmed = data.summary;
          set((prev) => ({
            stationFeedback: { ...prev.stationFeedback, [stationId]: confirmed },
          }));
        }
      }
    } catch {
      // Keep local hide when offline.
    }
  },

  undoReportStationBroken: async (stationId) => {
    const restored = get().locallyHiddenStationIds.filter((id) => id !== stationId);
    writePersistedHiddenStations(restored);
    set((prev) => ({
      locallyHiddenStationIds: restored,
      brokenUndoToast:
        prev.brokenUndoToast?.stationId === stationId ? null : prev.brokenUndoToast,
    }));
    try {
      const res = await fetch(`${getFeedbackApiBase()}/api/stations/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-EZ2Listen-Client-Id': getDesktopClientId(),
        },
        body: JSON.stringify({ action: 'report_broken', stationId, broken: false }),
      });
      if (res.ok) {
        const data = (await res.json()) as { summary?: StationFeedbackSummary };
        if (data.summary) {
          const confirmed = data.summary;
          set((prev) => ({
            stationFeedback: { ...prev.stationFeedback, [stationId]: confirmed },
          }));
        }
      }
    } catch {
      // Local restore already applied.
    }
  },

  dismissStreamErrorPrompt: () => set({ streamErrorPrompt: null }),
  dismissBrokenUndoToast: () => set({ brokenUndoToast: null }),
  dismissFeedbackErrorToast: () => set({ feedbackErrorToast: null }),
}));
