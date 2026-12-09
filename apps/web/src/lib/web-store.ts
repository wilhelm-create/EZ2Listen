import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import {
  BUILTIN_EQ_PRESETS,
  dedupeLikedSongs,
  getCuratedZeroAdStations,
  getOfflinePackById,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type AdShieldMode,
  type DownloadedOfflinePack,
  type EmbedPreset,
  type EqBandGain,
  type LikedSong,
  type NowPlayingApiResponse,
  type NowPlayingTrack,
  type OfflineDownloadProgress,
  type ProviderId,
  type Station,
} from '@ez2listen/core';
import { getWebAudioEngine } from './web-audio-engine';
import {
  deleteOfflinePack as deleteOfflinePackFromStorage,
  downloadArchivePackToIndexedDb,
  getDownloadedPack,
  getOfflineStorageStats,
  getTrackBlob,
  listDownloadedPacks,
} from './offline-pack-storage';
import {
  CLOUD_SYNC_SCHEMA_VERSION,
  MAX_FAVORITE_STATIONS,
  MAX_TOMBSTONES,
  type CloudSyncProfile,
} from './cloud-sync-schema';
import { normalizeCountryCode } from './countries';

export interface LoadStationsParams {
  provider?: ProviderId;
  preset?: EmbedPreset;
  country?: string;
  q?: string;
  strictAdFree?: boolean;
}

export interface WebPlayerState {
  stations: Station[];
  hiddenOfflineIds: string[];
  loadingStations: boolean;
  activeStation: Station | null;
  nowPlaying: NowPlayingTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  dspActive: boolean;
  adShieldActive: boolean;
  adShieldReason?: string;
  blockedAdsCount: number;
  likedSongs: LikedSong[];
  pinnedStationIds: string[];
  favoriteStations: Station[];
  pinnedStationTimestamps: Record<string, string>;
  deletedStationIds: Record<string, string>;
  deletedSongKeys: Record<string, string>;
  profileUpdatedAtIso: string;
  volume: number;
  muted: boolean;
  strictAdFreeOnly: boolean;
  adShieldMode: AdShieldMode;
  activeEqPresetId: string;
  eqBands: EqBandGain[];
  sleepTimerMinutes: number | null;
  sleepTimerEndsAt: number | null;
  sleepEndsAtMs: number | null;
  previewingKey: string | null;
  preferredCountryCode: string | null;
  downloadedPacks: DownloadedOfflinePack[];
  downloadProgressByPackId: Record<string, OfflineDownloadProgress>;
  activeOfflinePackId: string | null;
  activeOfflineTrackIndex: number;
  offlineCurrentTimeSec: number;
  offlineDurationSec: number;
  offlineShuffle: boolean;
  offlineRepeatMode: 'all' | 'one' | 'off';
  offlineStorageBytes: number;

  setStations: (stations: Station[]) => void;
  markStationOffline: (stationId: string) => void;
  loadStations: (params?: LoadStationsParams) => Promise<Station[]>;
  playStation: (station: Station) => Promise<void>;
  playAdjacentStation: (direction: -1 | 1) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  triggerManualAdSkip: () => void;
  restoreFromAdShield: () => void;
  toggleLikeSong: (track?: NowPlayingTrack | null) => void;
  togglePinStation: (stationOrId: string | Station) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setStrictAdFreeOnly: (v: boolean) => void;
  setPreferredCountryCode: (code: string | null) => void;
  setAdShieldMode: (mode: AdShieldMode) => void;
  setEqPreset: (id: string) => void;
  setEqBandGain: (freq: EqBandGain['frequencyHz'], gainDb: number) => void;
  setSleepTimer: (minutes: number | null) => void;
  playPreviewTrack: (song: LikedSong | NowPlayingTrack) => Promise<void>;
  stopPreviewTrack: () => void;
  refreshNowPlaying: () => Promise<NowPlayingApiResponse | null>;
  initOfflinePacks: () => Promise<void>;
  downloadOfflinePack: (packId: string) => Promise<DownloadedOfflinePack | null>;
  cancelOfflineDownload: (packId: string) => void;
  deleteOfflinePack: (packId: string) => Promise<void>;
  playOfflinePackTrack: (packId: string, trackIndex?: number) => Promise<void>;
  playAdjacentOfflineTrack: (direction: -1 | 1) => Promise<void>;
  seekOfflineTrack: (seconds: number) => void;
  toggleOfflineShuffle: () => void;
  cycleOfflineRepeatMode: () => void;
  exportSyncProfile: () => CloudSyncProfile;
  applySyncedProfile: (profile: CloudSyncProfile) => void;
}

const STORAGE_KEY = 'ez2listen-web-v1';
const NOW_PLAYING_POLL_MS = 15_000;
export const SLEEP_FADE_LEAD_MS = 10_000;

let nowPlayingPollTimer: ReturnType<typeof setInterval> | null = null;
let sleepTimerHandle: ReturnType<typeof setTimeout> | null = null;
let sleepClearHandle: ReturnType<typeof setTimeout> | null = null;
let engineSubscribed = false;
const offlineDownloadAbortControllers = new Map<string, AbortController>();

function pickShuffledTrackIndex(length: number, currentIndex: number): number {
  if (length <= 1) return 0;
  let candidate = Math.floor(Math.random() * length);
  if (candidate === currentIndex) {
    candidate = (currentIndex + 1 + Math.floor(Math.random() * (length - 1))) % length;
  }
  return candidate;
}

function getDefaultFlatBands(): EqBandGain[] {
  const flat = BUILTIN_EQ_PRESETS.find((preset) => preset.id === 'flat') ?? BUILTIN_EQ_PRESETS[0];
  return (flat?.bands ?? []).map((band) => ({ ...band }));
}

function getSafeStorage(): StateStorage {
  const memoryMap = new Map<string, string>();
  return {
    getItem: (name: string): string | null => {
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        try {
          return window.localStorage.getItem(name);
        } catch {
          return memoryMap.get(name) ?? null;
        }
      }
      return memoryMap.get(name) ?? null;
    },
    setItem: (name: string, value: string): void => {
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        try {
          window.localStorage.setItem(name, value);
          return;
        } catch {
          // Fallback to memory storage when storage quota is full or blocked.
        }
      }
      memoryMap.set(name, value);
    },
    removeItem: (name: string): void => {
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        try {
          window.localStorage.removeItem(name);
          return;
        } catch {
          // Ignore and clear memory fallback.
        }
      }
      memoryMap.delete(name);
    },
  };
}

function buildFallbackStations(): Station[] {
  return [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getSomaFmFallbackStations(),
    ...getCuratedZeroAdStations(),
  ];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function pruneTimestampRecord(
  record: Readonly<Record<string, string>>,
  maxEntries: number,
): Record<string, string> {
  const entries = Object.entries(record);
  if (entries.length <= maxEntries) {
    return { ...record };
  }
  entries.sort((a, b) => (Date.parse(b[1]) || 0) - (Date.parse(a[1]) || 0));
  return Object.fromEntries(entries.slice(0, maxEntries));
}

function readPersistedTheme(): 'light' | 'dark' | undefined {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return undefined;
  }
  try {
    const val = window.localStorage.getItem('ez2listen-theme');
    return val === 'dark' || val === 'light' ? val : undefined;
  } catch {
    return undefined;
  }
}

function clearNowPlayingPoll(): void {
  if (nowPlayingPollTimer !== null) {
    clearInterval(nowPlayingPollTimer);
    nowPlayingPollTimer = null;
  }
}

function clearSleepTimerHandle(): void {
  if (sleepTimerHandle !== null) {
    clearTimeout(sleepTimerHandle);
    sleepTimerHandle = null;
  }
  if (sleepClearHandle !== null) {
    clearTimeout(sleepClearHandle);
    sleepClearHandle = null;
  }
}

export const useWebPlayerStore = create<WebPlayerState>()(
  persist(
    (set, get) => {
      const ensureEngineBinding = (): void => {
        if (engineSubscribed) return;
        engineSubscribed = true;
        const engine = getWebAudioEngine();
        engine.setMediaSessionNavigationHandlers({
          onPreviousTrack: () => {
            if (get().activeOfflinePackId) {
              void get().playAdjacentOfflineTrack(-1);
            } else {
              void get().playAdjacentStation(-1);
            }
          },
          onNextTrack: () => {
            if (get().activeOfflinePackId) {
              void get().playAdjacentOfflineTrack(1);
            } else {
              void get().playAdjacentStation(1);
            }
          },
        });
        engine.subscribe((engineState) => {
          set((prev) => ({
            isPlaying: engineState.isPlaying,
            isBuffering: engineState.isBuffering,
            dspActive: engineState.dspActive,
            adShieldActive: engineState.adShieldActive,
            adShieldReason: engineState.adShieldReason,
            previewingKey: engineState.isPreviewPlaying ? prev.previewingKey : null,
            offlineCurrentTimeSec: prev.activeOfflinePackId
              ? (engineState.currentTimeSec ?? 0)
              : 0,
            offlineDurationSec: prev.activeOfflinePackId
              ? (engineState.durationSec ?? 0) > 0
                ? engineState.durationSec
                : prev.offlineDurationSec
              : 0,
          }));
        });
      };

      const handleOfflineTrackEnded = async (): Promise<void> => {
        const state = get();
        if (!state.activeOfflinePackId) return;
        const pack = state.downloadedPacks.find((p) => p.packId === state.activeOfflinePackId);
        if (!pack || pack.tracks.length === 0) return;

        if (state.offlineRepeatMode === 'one') {
          await get().playOfflinePackTrack(pack.packId, state.activeOfflineTrackIndex);
          return;
        }

        if (state.offlineShuffle) {
          if (pack.tracks.length === 1) {
            if (state.offlineRepeatMode === 'all') {
              await get().playOfflinePackTrack(pack.packId, 0);
            }
            return;
          }
          const nextIdx = pickShuffledTrackIndex(pack.tracks.length, state.activeOfflineTrackIndex);
          await get().playOfflinePackTrack(pack.packId, nextIdx);
          return;
        }

        const nextIdx = state.activeOfflineTrackIndex + 1;
        if (nextIdx < pack.tracks.length) {
          await get().playOfflinePackTrack(pack.packId, nextIdx);
        } else if (state.offlineRepeatMode === 'all') {
          await get().playOfflinePackTrack(pack.packId, 0);
        }
      };

      return {
        stations: getSoundscapeStations(),
        hiddenOfflineIds: [],
        loadingStations: false,
        activeStation: null,
        nowPlaying: null,
        isPlaying: false,
        isBuffering: false,
        dspActive: false,
        adShieldActive: false,
        adShieldReason: undefined,
        blockedAdsCount: 0,
        likedSongs: [],
        pinnedStationIds: [],
        favoriteStations: [],
        pinnedStationTimestamps: {},
        deletedStationIds: {},
        deletedSongKeys: {},
        profileUpdatedAtIso: '1970-01-01T00:00:00.000Z',
        volume: 0.85,
        muted: false,
        strictAdFreeOnly: true,
        adShieldMode: 'music_bridge',
        activeEqPresetId: 'flat',
        eqBands: getDefaultFlatBands(),
        sleepTimerMinutes: null,
        sleepTimerEndsAt: null,
        sleepEndsAtMs: null,
        previewingKey: null,
        preferredCountryCode: null,
        downloadedPacks: [],
        downloadProgressByPackId: {},
        activeOfflinePackId: null,
        activeOfflineTrackIndex: 0,
        offlineCurrentTimeSec: 0,
        offlineDurationSec: 0,
        offlineShuffle: false,
        offlineRepeatMode: 'all',
        offlineStorageBytes: 0,

        setStations: (stations: Station[]) => {
          set({ stations });
        },

        markStationOffline: (stationId: string) => {
          set((prev) => ({
            hiddenOfflineIds: prev.hiddenOfflineIds.includes(stationId)
              ? prev.hiddenOfflineIds
              : [...prev.hiddenOfflineIds, stationId],
            stations: prev.stations.filter((s) => s.id !== stationId),
          }));
        },

        loadStations: async (params?: LoadStationsParams): Promise<Station[]> => {
          set({ loadingStations: true });
          const strictAdFree = params?.strictAdFree ?? get().strictAdFreeOnly;
          const query = new URLSearchParams();
          if (params?.provider) query.set('provider', params.provider);
          if (params?.preset) query.set('preset', params.preset);
          if (params?.country) query.set('country', params.country);
          if (params?.q) query.set('q', params.q);
          query.set('strictAdFree', strictAdFree ? '1' : '0');

          try {
            const response = await fetch(`/api/stations?${query.toString()}`);
            if (!response.ok) {
              throw new Error(`HTTP ${response.status}`);
            }
            const data = (await response.json()) as { stations?: Station[] };
            const loaded = Array.isArray(data.stations) ? data.stations : [];
            const hiddenSet = new Set(get().hiddenOfflineIds);
            const visible = loaded.filter((s) => !hiddenSet.has(s.id));
            set({ stations: visible, loadingStations: false });
            return visible;
          } catch {
            const isOffline =
              typeof navigator !== 'undefined' && navigator.onLine === false;
            const fallback = isOffline ? getSoundscapeStations() : buildFallbackStations();
            const filtered =
              params?.preset === 'lobby-safe'
                ? fallback.filter((s) => s.lobbySafe === true)
                : fallback;
            set({ stations: filtered, loadingStations: false });
            return filtered;
          }
        },

        playStation: async (station: Station): Promise<void> => {
          ensureEngineBinding();
          const engine = getWebAudioEngine();
          const state = get();
          engine.setVolume(state.volume);
          engine.setMuted(state.muted);
          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqPresetId);
          engine.setEqBands(state.eqBands, preset?.preampDb ?? 0);

          set({
            activeStation: station,
            nowPlaying: null,
            adShieldActive: false,
            adShieldReason: undefined,
            activeOfflinePackId: null,
            activeOfflineTrackIndex: 0,
            offlineCurrentTimeSec: 0,
            offlineDurationSec: 0,
          });

          try {
            await engine.playStation(station);
          } catch {
            const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
            if (isOnline && station.providerId !== 'soundscape') {
              get().markStationOffline(station.id);
              const remaining = get().stations.filter(
                (s) => s.id !== station.id && !get().hiddenOfflineIds.includes(s.id),
              );
              const nextFallback = remaining[0];
              if (nextFallback) {
                await get().playStation(nextFallback);
              }
            }
            return;
          }

          clearNowPlayingPoll();
          void get().refreshNowPlaying();
          if (typeof window !== 'undefined') {
            nowPlayingPollTimer = setInterval(() => {
              const current = get();
              if (current.activeStation && current.isPlaying) {
                void current.refreshNowPlaying();
              }
            }, NOW_PLAYING_POLL_MS);
          }
        },

        playAdjacentStation: async (direction: -1 | 1): Promise<void> => {
          const state = get();
          const list = state.stations.length > 0 ? state.stations : getSoundscapeStations();
          if (list.length === 0) return;

          const currentIdx = state.activeStation
            ? list.findIndex((s) => s.id === state.activeStation?.id)
            : -1;
          const nextIdx =
            currentIdx < 0
              ? direction > 0
                ? 0
                : list.length - 1
              : (currentIdx + direction + list.length) % list.length;
          const nextStation = list[nextIdx];
          if (nextStation) {
            await get().playStation(nextStation);
          }
        },

        togglePlayPause: async (): Promise<void> => {
          ensureEngineBinding();
          const engine = getWebAudioEngine();
          const state = get();
          if (state.isPlaying) {
            engine.pause();
            return;
          }
          if (state.activeOfflinePackId) {
            await engine.resume();
            return;
          }
          if (state.activeStation) {
            await engine.resume();
            return;
          }
          const firstStation = state.stations[0];
          if (firstStation) {
            await get().playStation(firstStation);
          }
        },

        triggerManualAdSkip: (): void => {
          ensureEngineBinding();
          const engine = getWebAudioEngine();
          engine.triggerAdBridge('Manual ad skip');
          set((prev) => ({
            adShieldActive: true,
            adShieldReason: 'Manual ad skip',
            dspActive: true,
            blockedAdsCount: prev.blockedAdsCount + 1,
          }));
        },

        restoreFromAdShield: (): void => {
          ensureEngineBinding();
          const engine = getWebAudioEngine();
          engine.restoreFromBridge();
          set((prev) => ({
            adShieldActive: false,
            adShieldReason: undefined,
            dspActive: prev.activeStation?.providerId === 'soundscape',
          }));
        },

        toggleLikeSong: (track?: NowPlayingTrack | null): void => {
          const target = track ?? get().nowPlaying;
          if (!target) return;
          const nowIso = new Date().toISOString();

          set((prev) => {
            const exists = prev.likedSongs.some(
              (item) => item.canonicalKey === target.canonicalKey,
            );
            if (exists) {
              const nextDeleted = pruneTimestampRecord(
                { ...prev.deletedSongKeys, [target.canonicalKey]: nowIso },
                MAX_TOMBSTONES,
              );
              return {
                likedSongs: prev.likedSongs.filter(
                  (item) => item.canonicalKey !== target.canonicalKey,
                ),
                deletedSongKeys: nextDeleted,
                profileUpdatedAtIso: nowIso,
              };
            }
            const nextSong: LikedSong = {
              ...target,
              likedAtIso: nowIso,
              userTags: [],
            };
            const nextDeleted = { ...prev.deletedSongKeys };
            delete nextDeleted[target.canonicalKey];
            delete nextDeleted[target.canonicalKey.trim().toLowerCase()];
            return {
              likedSongs: dedupeLikedSongs([nextSong, ...prev.likedSongs]),
              deletedSongKeys: nextDeleted,
              profileUpdatedAtIso: nowIso,
            };
          });
        },

        togglePinStation: (stationOrId: string | Station): void => {
          const stationId = typeof stationOrId === 'string' ? stationOrId : stationOrId.id;
          if (!stationId) return;
          const nowIso = new Date().toISOString();

          set((prev) => {
            const exists = prev.pinnedStationIds.includes(stationId);
            if (exists) {
              const nextPinnedTimestamps = { ...prev.pinnedStationTimestamps };
              delete nextPinnedTimestamps[stationId];
              const nextDeleted = pruneTimestampRecord(
                { ...prev.deletedStationIds, [stationId]: nowIso },
                MAX_TOMBSTONES,
              );
              return {
                pinnedStationIds: prev.pinnedStationIds.filter((id) => id !== stationId),
                favoriteStations: prev.favoriteStations.filter((s) => s.id !== stationId),
                pinnedStationTimestamps: nextPinnedTimestamps,
                deletedStationIds: nextDeleted,
                profileUpdatedAtIso: nowIso,
              };
            }

            const resolvedSnapshot =
              typeof stationOrId !== 'string'
                ? stationOrId
                : prev.stations.find((s) => s.id === stationId) ??
                  prev.favoriteStations.find((s) => s.id === stationId) ??
                  (prev.activeStation?.id === stationId ? prev.activeStation : null);

            const nextFavoriteStations = resolvedSnapshot
              ? [
                  resolvedSnapshot,
                  ...prev.favoriteStations.filter((s) => s.id !== stationId),
                ].slice(0, MAX_FAVORITE_STATIONS)
              : prev.favoriteStations;

            const nextDeleted = { ...prev.deletedStationIds };
            delete nextDeleted[stationId];

            return {
              pinnedStationIds: [...prev.pinnedStationIds, stationId].slice(
                0,
                MAX_FAVORITE_STATIONS,
              ),
              favoriteStations: nextFavoriteStations,
              pinnedStationTimestamps: pruneTimestampRecord(
                { ...prev.pinnedStationTimestamps, [stationId]: nowIso },
                MAX_TOMBSTONES,
              ),
              deletedStationIds: nextDeleted,
              profileUpdatedAtIso: nowIso,
            };
          });
        },

        setVolume: (v: number): void => {
          const clamped = clamp(v, 0, 1);
          getWebAudioEngine().setVolume(clamped);
          set({
            volume: clamped,
            muted: clamped === 0 ? true : get().muted,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        toggleMute: (): void => {
          const nextMuted = !get().muted;
          getWebAudioEngine().setMuted(nextMuted);
          set({
            muted: nextMuted,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setStrictAdFreeOnly: (v: boolean): void => {
          set({
            strictAdFreeOnly: v,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setPreferredCountryCode: (code: string | null): void => {
          const normalized = code === null ? null : normalizeCountryCode(code);
          set({
            preferredCountryCode: normalized,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setAdShieldMode: (mode: AdShieldMode): void => {
          set({
            adShieldMode: mode,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setEqPreset: (id: string): void => {
          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === id);
          if (!preset) return;
          const bands = preset.bands.map((b) => ({ ...b }));
          getWebAudioEngine().setEqBands(bands, preset.preampDb);
          set({
            activeEqPresetId: preset.id,
            eqBands: bands,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setEqBandGain: (freq: EqBandGain['frequencyHz'], gainDb: number): void => {
          const clamped = clamp(gainDb, -12, 12);
          const nextBands = get().eqBands.map((band) =>
            band.frequencyHz === freq ? { ...band, gainDb: clamped } : band,
          );
          getWebAudioEngine().setEqBandGain(freq, clamped);
          set({
            activeEqPresetId: 'custom',
            eqBands: nextBands,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setSleepTimer: (minutes: number | null): void => {
          clearSleepTimerHandle();
          getWebAudioEngine().cancelSleepFadeOut();

          if (minutes === null || !Number.isFinite(minutes) || minutes <= 0) {
            set({ sleepTimerMinutes: null, sleepTimerEndsAt: null, sleepEndsAtMs: null });
            return;
          }

          const durationMs = Math.round(minutes * 60_000);
          const endsAt = Date.now() + durationMs;
          set({ sleepTimerMinutes: minutes, sleepTimerEndsAt: endsAt, sleepEndsAtMs: endsAt });

          const fadeLead = Math.min(SLEEP_FADE_LEAD_MS, durationMs);
          const waitMs = Math.max(0, durationMs - fadeLead);

          sleepTimerHandle = setTimeout(() => {
            sleepTimerHandle = null;
            getWebAudioEngine().startSleepFadeOut(fadeLead);
            sleepClearHandle = setTimeout(() => {
              sleepClearHandle = null;
              set({ sleepTimerMinutes: null, sleepTimerEndsAt: null, sleepEndsAtMs: null });
            }, fadeLead);
          }, waitMs);
        },

        playPreviewTrack: async (song: LikedSong | NowPlayingTrack): Promise<void> => {
          ensureEngineBinding();
          if (!song.previewUrl) return;
          const engine = getWebAudioEngine();
          if (get().previewingKey === song.canonicalKey) {
            engine.stopPreview();
            set({ previewingKey: null });
            return;
          }
          set({ previewingKey: song.canonicalKey });
          await engine.playPreview(song.previewUrl);
        },

        stopPreviewTrack: (): void => {
          getWebAudioEngine().stopPreview();
          set({ previewingKey: null });
        },

        refreshNowPlaying: async (): Promise<NowPlayingApiResponse | null> => {
          const { activeStation, adShieldMode, adShieldActive } = get();
          if (!activeStation) return null;

          const primaryStream = activeStation.streams[0];
          const query = new URLSearchParams({
            stationId: activeStation.id,
            providerId: activeStation.providerId,
            stationName: activeStation.name,
          });
          if (primaryStream?.url) {
            query.set('streamUrl', primaryStream.url);
          }

          try {
            const response = await fetch(`/api/now-playing?${query.toString()}`);
            if (!response.ok) return null;
            const data = (await response.json()) as NowPlayingApiResponse;

            if (data.isAdBreak && adShieldMode === 'music_bridge') {
              if (!adShieldActive) {
                getWebAudioEngine().triggerAdBridge(data.adReason ?? 'Commercial break detected');
                set((prev) => ({
                  adShieldActive: true,
                  adShieldReason: data.adReason ?? 'Commercial break detected',
                  dspActive: true,
                  blockedAdsCount: prev.blockedAdsCount + 1,
                }));
              }
            } else if (!data.isAdBreak && adShieldActive && data.track) {
              getWebAudioEngine().restoreFromBridge();
              set((prev) => ({
                adShieldActive: false,
                adShieldReason: undefined,
                dspActive: prev.activeStation?.providerId === 'soundscape',
              }));
            }

            if (data.track) {
              set({ nowPlaying: data.track });
              getWebAudioEngine().updateMediaSessionMetadata({
                title: data.track.title || activeStation.name,
                artist: data.track.artist || activeStation.name,
                album: data.track.album ?? activeStation.name,
                artworkUrl: data.track.artworkUrl ?? activeStation.artworkUrl,
              });
            }
            return data;
          } catch {
            return null;
          }
        },

        initOfflinePacks: async (): Promise<void> => {
          const [packs, stats] = await Promise.all([
            listDownloadedPacks(),
            getOfflineStorageStats(),
          ]);
          set({
            downloadedPacks: packs,
            offlineStorageBytes: stats.totalBytes,
          });
        },

        downloadOfflinePack: async (packId: string): Promise<DownloadedOfflinePack | null> => {
          const catalogPack = getOfflinePackById(packId);
          if (!catalogPack || catalogPack.desktopOnly) {
            return null;
          }
          if (offlineDownloadAbortControllers.has(packId)) {
            return null;
          }

          const controller = new AbortController();
          offlineDownloadAbortControllers.set(packId, controller);

          try {
            const downloaded = await downloadArchivePackToIndexedDb(catalogPack, {
              signal: controller.signal,
              onProgress: (progress) => {
                set((prev) => ({
                  downloadProgressByPackId: {
                    ...prev.downloadProgressByPackId,
                    [packId]: progress,
                  },
                }));
              },
            });

            const [packs, stats] = await Promise.all([
              listDownloadedPacks(),
              getOfflineStorageStats(),
            ]);
            set({
              downloadedPacks: packs,
              offlineStorageBytes: stats.totalBytes,
            });
            return downloaded;
          } catch (err) {
            const isCancelled =
              controller.signal.aborted ||
              (err instanceof DOMException && err.name === 'AbortError') ||
              (err instanceof Error && err.name === 'AbortError');
            if (isCancelled) {
              set((prev) => {
                const existing = prev.downloadProgressByPackId[packId];
                return {
                  downloadProgressByPackId: {
                    ...prev.downloadProgressByPackId,
                    [packId]: existing
                      ? { ...existing, status: 'cancelled' }
                      : {
                          packId,
                          status: 'cancelled',
                          currentTrackIndex: 0,
                          totalTracks: catalogPack.estimatedTrackCount,
                          bytesDownloaded: 0,
                          totalBytesEstimate: catalogPack.estimatedSizeMb * 1024 * 1024,
                          percent: 0,
                        },
                  },
                };
              });
            }
            return null;
          } finally {
            offlineDownloadAbortControllers.delete(packId);
          }
        },

        cancelOfflineDownload: (packId: string): void => {
          const controller = offlineDownloadAbortControllers.get(packId);
          if (controller) {
            controller.abort();
          }
          set((prev) => {
            const existing = prev.downloadProgressByPackId[packId];
            if (!existing) return prev;
            return {
              downloadProgressByPackId: {
                ...prev.downloadProgressByPackId,
                [packId]: { ...existing, status: 'cancelled' },
              },
            };
          });
        },

        deleteOfflinePack: async (packId: string): Promise<void> => {
          const activeController = offlineDownloadAbortControllers.get(packId);
          if (activeController) {
            activeController.abort();
            offlineDownloadAbortControllers.delete(packId);
          }

          if (get().activeOfflinePackId === packId) {
            getWebAudioEngine().stop();
            set({
              activeOfflinePackId: null,
              activeOfflineTrackIndex: 0,
              offlineCurrentTimeSec: 0,
              offlineDurationSec: 0,
              isPlaying: false,
              isBuffering: false,
              dspActive: false,
            });
          }

          await deleteOfflinePackFromStorage(packId);
          const [packs, stats] = await Promise.all([
            listDownloadedPacks(),
            getOfflineStorageStats(),
          ]);

          set((prev) => {
            const nextProgress = { ...prev.downloadProgressByPackId };
            delete nextProgress[packId];
            return {
              downloadedPacks: packs,
              offlineStorageBytes: stats.totalBytes,
              downloadProgressByPackId: nextProgress,
            };
          });
        },

        playOfflinePackTrack: async (packId: string, trackIndex = 0): Promise<void> => {
          ensureEngineBinding();
          const state = get();
          const pack =
            state.downloadedPacks.find((p) => p.packId === packId) ??
            (await getDownloadedPack(packId));
          if (!pack || pack.tracks.length === 0) return;

          const safeIndex = clamp(Math.trunc(trackIndex), 0, pack.tracks.length - 1);
          const track = pack.tracks[safeIndex];
          if (!track) return;

          const blob = await getTrackBlob(pack.packId, track.id);
          if (!blob) return;

          clearNowPlayingPoll();
          const engine = getWebAudioEngine();
          engine.setVolume(state.volume);
          engine.setMuted(state.muted);
          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqPresetId);
          engine.setEqBands(state.eqBands, preset?.preampDb ?? 0);

          set((prev) => ({
            downloadedPacks: prev.downloadedPacks.some((p) => p.packId === pack.packId)
              ? prev.downloadedPacks
              : [pack, ...prev.downloadedPacks],
            activeStation: null,
            nowPlaying: null,
            adShieldActive: false,
            adShieldReason: undefined,
            activeOfflinePackId: pack.packId,
            activeOfflineTrackIndex: safeIndex,
            offlineCurrentTimeSec: 0,
            offlineDurationSec: track.durationSeconds ?? 0,
          }));

          await engine.playOfflineBlob(
            blob,
            {
              title: track.title,
              artist: track.artist,
              album: track.album ?? pack.title,
              artworkUrl: track.artworkUrl ?? pack.artworkUrl,
            },
            {
              onEnded: () => {
                void handleOfflineTrackEnded();
              },
            },
          );
        },

        playAdjacentOfflineTrack: async (direction: -1 | 1): Promise<void> => {
          const state = get();
          if (!state.activeOfflinePackId) return;
          const pack = state.downloadedPacks.find((p) => p.packId === state.activeOfflinePackId);
          if (!pack || pack.tracks.length === 0) return;

          const nextIndex =
            state.offlineShuffle && pack.tracks.length > 1
              ? pickShuffledTrackIndex(pack.tracks.length, state.activeOfflineTrackIndex)
              : (state.activeOfflineTrackIndex + direction + pack.tracks.length) %
                pack.tracks.length;

          await get().playOfflinePackTrack(pack.packId, nextIndex);
        },

        seekOfflineTrack: (seconds: number): void => {
          const state = get();
          if (!state.activeOfflinePackId) return;
          const max = state.offlineDurationSec > 0 ? state.offlineDurationSec : Math.max(0, seconds);
          const clamped = clamp(Number.isFinite(seconds) ? seconds : 0, 0, max);
          getWebAudioEngine().seekOffline(clamped);
          set({ offlineCurrentTimeSec: clamped });
        },

        toggleOfflineShuffle: (): void => {
          set((prev) => ({ offlineShuffle: !prev.offlineShuffle }));
        },

        cycleOfflineRepeatMode: (): void => {
          set((prev) => ({
            offlineRepeatMode:
              prev.offlineRepeatMode === 'all'
                ? 'one'
                : prev.offlineRepeatMode === 'one'
                  ? 'off'
                  : 'all',
          }));
        },

        exportSyncProfile: (): CloudSyncProfile => {
          const state = get();
          const stationMap = new Map<string, Station>();
          for (const s of state.stations) {
            stationMap.set(s.id, s);
          }
          if (state.activeStation) {
            stationMap.set(state.activeStation.id, state.activeStation);
          }
          for (const s of state.favoriteStations) {
            stationMap.set(s.id, s);
          }

          const favoriteStations: Station[] = [];
          for (const id of state.pinnedStationIds) {
            const snap = stationMap.get(id);
            if (snap) {
              favoriteStations.push(snap);
            }
          }

          return {
            version: CLOUD_SYNC_SCHEMA_VERSION,
            updatedAtIso: state.profileUpdatedAtIso || '1970-01-01T00:00:00.000Z',
            pinnedStationIds: [...state.pinnedStationIds],
            favoriteStations,
            pinnedStationTimestamps: { ...state.pinnedStationTimestamps },
            deletedStationIds: { ...state.deletedStationIds },
            likedSongs: dedupeLikedSongs([...state.likedSongs]),
            deletedSongKeys: { ...state.deletedSongKeys },
            preferences: {
              volume: state.volume,
              muted: state.muted,
              strictAdFreeOnly: state.strictAdFreeOnly,
              adShieldMode: state.adShieldMode,
              activeEqPresetId: state.activeEqPresetId,
              eqBands: state.eqBands.map((b) => ({ ...b })),
              theme: readPersistedTheme(),
            },
          };
        },

        applySyncedProfile: (profile: CloudSyncProfile): void => {
          const eqBands =
            profile.preferences.eqBands.length > 0
              ? profile.preferences.eqBands.map((b) => ({ ...b }))
              : getDefaultFlatBands();
          const preset = BUILTIN_EQ_PRESETS.find(
            (p) => p.id === profile.preferences.activeEqPresetId,
          );
          const engine = getWebAudioEngine();
          engine.setVolume(profile.preferences.volume);
          engine.setMuted(profile.preferences.muted);
          engine.setEqBands(eqBands, preset?.preampDb ?? 0);

          if (profile.preferences.theme && typeof document !== 'undefined') {
            const isDark = profile.preferences.theme === 'dark';
            document.documentElement.classList.toggle('dark', isDark);
            try {
              window.localStorage.setItem('ez2listen-theme', profile.preferences.theme);
            } catch {
              // Ignore storage quota errors
            }
          }

          set({
            likedSongs: dedupeLikedSongs([...profile.likedSongs]),
            pinnedStationIds: [...profile.pinnedStationIds],
            favoriteStations: [...profile.favoriteStations],
            pinnedStationTimestamps: { ...profile.pinnedStationTimestamps },
            deletedStationIds: { ...profile.deletedStationIds },
            deletedSongKeys: { ...profile.deletedSongKeys },
            profileUpdatedAtIso: profile.updatedAtIso,
            volume: profile.preferences.volume,
            muted: profile.preferences.muted,
            strictAdFreeOnly: profile.preferences.strictAdFreeOnly,
            adShieldMode: profile.preferences.adShieldMode,
            activeEqPresetId: profile.preferences.activeEqPresetId,
            eqBands,
          });
        },
      };
    },
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (state) => ({
        likedSongs: state.likedSongs,
        pinnedStationIds: state.pinnedStationIds,
        favoriteStations: state.favoriteStations,
        pinnedStationTimestamps: state.pinnedStationTimestamps,
        deletedStationIds: state.deletedStationIds,
        deletedSongKeys: state.deletedSongKeys,
        profileUpdatedAtIso: state.profileUpdatedAtIso,
        volume: state.volume,
        muted: state.muted,
        strictAdFreeOnly: state.strictAdFreeOnly,
        adShieldMode: state.adShieldMode,
        activeEqPresetId: state.activeEqPresetId,
        eqBands: state.eqBands,
        blockedAdsCount: state.blockedAdsCount,
        preferredCountryCode: state.preferredCountryCode,
        offlineShuffle: state.offlineShuffle,
        offlineRepeatMode: state.offlineRepeatMode,
      }),
    },
  ),
);
