import { create } from 'zustand';
import {
  BUILTIN_EQ_PRESETS,
  DEFAULT_APP_SETTINGS,
  SOUNDSCAPE_CONFIGS,
  type AdDetectionResult,
  type AppSettings,
  type CustomStreamInput,
  type EqBandGain,
  type EqPreset,
  type ExportFormat,
  type LikedSong,
  type NowPlayingTrack,
  type PinnedStation,
  type RecordingResult,
  type SoundscapeId,
  type Station,
  type StationFolder,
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

export type DesktopView = 'discover' | 'directory' | 'sources' | 'liked' | 'settings';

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
  sleepTimerRemainingSec: number;
  sleepTimerTotalSec: number;
  previewingUrl: string | null;

  likedSongs: LikedSong[];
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
  toggleLikeTrack: (track: NowPlayingTrack) => Promise<void>;
  pinStation: (station: Station, folderId?: string) => Promise<void>;
  unpinStation: (stationId: string) => Promise<void>;
  setEqPreset: (presetId: string) => Promise<void>;
  setEqBandGain: (frequencyHz: EqBandGain['frequencyHz'], gainDb: number) => void;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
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
  sleepTimerRemainingSec: 0,
  sleepTimerTotalSec: 0,
  previewingUrl: null,

  likedSongs: [],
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
      set({
        isPlaying: engState.isPlaying,
        isBuffering: engState.isBuffering,
        previewingUrl: engState.previewPlayingUrl,
      });
      setMediaSessionPlaybackState(engState.isPlaying ? 'playing' : 'paused');
    });
    activeSubscriptions.push(unsubEngine);

    const unsubSmtc = registerMediaSessionHandlers({
      onPlay: () => {
        void get().togglePlayPause();
      },
      onPause: () => {
        void get().togglePlayPause();
      },
      onNext: () => {
        void get().playNextFavorite();
      },
      onPrev: () => {
        void get().playNextFavorite();
      },
    });
    activeSubscriptions.push(unsubSmtc);

    sleepController.setCallbacks({
      onTick: (remaining) => set({ sleepTimerRemainingSec: remaining }),
      onGainRamp: (gain) => engine.setSleepGainMultiplier(gain),
      onComplete: () => {
        engine.pause();
        engine.setSleepGainMultiplier(1);
        set({ sleepTimerRemainingSec: 0, sleepTimerTotalSec: 0 });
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
        if (activePreset) {
          engine.applyEqPreset(activePreset);
        }
        if (persisted.settings.preferredAudioOutputDeviceId) {
          void engine.setOutputDevice(persisted.settings.preferredAudioOutputDeviceId);
        }

        activeSubscriptions.push(
          bridge.onMetadataUpdate((track) => {
            set({ nowPlaying: track });
            updateMediaSessionMetadata(track, get().activeStation);
            if (get().settings.obsExportEnabled) {
              void bridge.writeObsNowPlaying(track);
            }
          }),
          bridge.onTelemetryUpdate((telemetry) => {
            set({
              telemetry,
              isRecording: telemetry.isRecording,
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

        const existingUpdate = await bridge.getUpdateStatus().catch(() => null);
        if (existingUpdate) {
          set({ updateInfo: existingUpdate });
        }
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
      set({
        stations: stations.length > 0 ? stations : buildFallbackSoundscapeStations(),
        loadingStations: false,
      });
    } catch {
      set({ loadingStations: false });
    }
  },

  playStation: async (station, endpointIndex = 0) => {
    const engine = getDesktopAudioEngine();
    const bridge = getBridge();
    const currentSettings = get().settings;

    set((state) => ({
      activeStation: station,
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
    const { isPlaying, activeStation, stations } = get();
    if (isPlaying) {
      engine.pause();
      return;
    }
    if (activeStation) {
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

  toggleLikeTrack: async (track) => {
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
      const exists = state.likedSongs.some((s) => s.canonicalKey === track.canonicalKey);
      if (exists) {
        return {
          likedSongs: state.likedSongs.filter((s) => s.canonicalKey !== track.canonicalKey),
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
}));
