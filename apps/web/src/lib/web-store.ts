import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import {
  clampCrossfadeMs,
  clampStationGainDb,
  isCrossfeedPreset,
  isWarmthMode,
  removeStationGainMemory,
  resolveCrossfeedPreset,
  resolveWarmthMode,
  sanitizeStationGainMemoryMap,
  upsertStationGainMemory,
  type CrossfeedPreset,
  type WarmthMode,
} from '@ez2listen/core';
import {
  BUILTIN_EQ_PRESETS,
  DEFAULT_CIRCADIAN_SLOTS,
  DEFAULT_WAKE_ALARM_CONFIG,
  MAX_RECENTLY_PLAYED_ENTRIES,
  MAX_SOUNDSCAPE_MIX_LAYERS,
  VALID_SOUNDSCAPE_IDS,
  advancePomodoroPhase,
  buildPomodoroConfig,
  canStationBeReportedBroken,
  createEmptyFeedbackSummary,
  createEmptyPassportStats,
  createInitialPomodoroState,
  dedupeLikedSongs,
  formatAlarmMinuteKey,
  getActiveCircadianSlot,
  getCuratedZeroAdStations,
  getOfflinePackById,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  historyEntryToNowPlayingTrack,
  isAdFreeCuratedStation,
  isTeleportMood,
  isTeleportRouletteMood,
  mergeRecentlyPlayedEntries,
  normalizeAlarmTimeHHMM,
  normalizeTeleportMood,
  parseAlarmTimeHHMM,
  parsePomodoroParam,
  parseSoundscapeMix,
  pickTeleportRouletteStation,
  recordCommunityFeedbackXp,
  recordHistoryTrackEntry,
  recordListeningMinute,
  resolveActiveCircadianSlot,
  resolveCircadianManualOverride,
  roundCoarseCoordinates,
  sanitizeCircadianSlots,
  sanitizePomodoroConfig,
  sanitizeWakeAlarmConfig,
  serializeSoundscapeMix,
  shouldTriggerWakeAlarmAt,
  type AdShieldMode,
  type BrokenReportReason,
  type CircadianSlotConfig,
  type CircadianSlotId,
  type DownloadedOfflinePack,
  type EmbedPreset,
  type EqBandGain,
  type HistoryTrackEntry,
  type LikedSong,
  type ListeningPassportStats,
  type NowPlayingApiResponse,
  type NowPlayingTrack,
  type OfflineDownloadProgress,
  type OfflinePackCatalogItem,
  type PomodoroConfig,
  type PomodoroPhase,
  type PomodoroPresetId,
  type PomodoroState,
  type ProviderId,
  type SoundscapeId,
  type SoundscapeMixLayer,
  type Station,
  type StationFeedbackSummary,
  type StationVote,
  type TeleportAnyMood,
  type TeleportMood,
  type WakeAlarmConfig,
  type WeatherAmbienceRecommendation,
  type WeatherConditionCategory,
} from '@ez2listen/core';
import {
  getWebAudioEngine,
  playSingingBowlChime,
  type SoundscapeMixPreset,
} from './web-audio-engine';

export {
  MAX_SOUNDSCAPE_MIX_LAYERS,
  parsePomodoroParam,
  parseSoundscapeMix,
  serializeSoundscapeMix,
  type SoundscapeMixLayer,
  type SoundscapeMixPreset,
};

export const POMODORO_DEFAULT_FOCUS_OVERLAY: readonly SoundscapeMixLayer[] = [
  { id: 'binaural-40hz', gain: 60 },
  { id: 'soft-rain', gain: 35 },
] as const;

export interface PomodoroFocusSoundscapeProfile {
  id: string;
  label: string;
  layers: readonly SoundscapeMixLayer[];
}

export const POMODORO_FOCUS_SOUNDSCAPE_PROFILES: readonly PomodoroFocusSoundscapeProfile[] = [
  {
    id: '40hz-rain',
    label: '40Hz Binaural + Soft Rain',
    layers: POMODORO_DEFAULT_FOCUS_OVERLAY,
  },
  {
    id: '40hz-pink',
    label: '40Hz + Pink Noise',
    layers: [
      { id: 'binaural-40hz', gain: 65 },
      { id: 'pink-noise', gain: 35 },
    ],
  },
  {
    id: 'brown-rain',
    label: 'Brown Noise + Rain',
    layers: [
      { id: 'brown-noise', gain: 70 },
      { id: 'soft-rain', gain: 40 },
    ],
  },
  {
    id: 'lofi-rhodes',
    label: 'Lo-Fi Rhodes Study',
    layers: [{ id: 'gen-lofi-rhodes', gain: 70 }],
  },
  {
    id: 'singing-bowls',
    label: 'Tibetan Singing Bowls',
    layers: [{ id: 'gen-singing-bowls', gain: 65 }],
  },
  {
    id: 'creek-vinyl',
    label: 'Alpine Creek + Vinyl',
    layers: [
      { id: 'mountain-creek', gain: 65 },
      { id: 'vinyl-crackle', gain: 40 },
    ],
  },
] as const;

export const POMODORO_RADIO_DUCK_FACTOR = 0.82;
export const POMODORO_BREAK_OVERLAY_FACTOR = 0.3;
export const MAX_TELEPORT_HISTORY_IDS = 12;

export const BUILTIN_SOUNDSCAPE_MIX_PRESETS: readonly SoundscapeMixPreset[] = [
  {
    id: 'hostel-dorm-shield',
    name: 'Hostel Dorm Shield',
    description: 'Deep brown noise + balanced pink noise mask for shared dorms',
    layers: [
      { id: 'brown-noise', gain: 80 },
      { id: 'pink-noise', gain: 45 },
    ],
  },
  {
    id: 'red-eye-flight-cabin',
    name: 'Red-Eye Flight Cabin',
    description: 'Pressurized cabin drone + warm low-end brown rumble',
    layers: [
      { id: 'cabin-flight', gain: 85 },
      { id: 'brown-noise', gain: 40 },
    ],
  },
  {
    id: 'rainy-cabin-fireplace',
    name: 'Rainy Cabin Fireplace',
    description: 'Soft forest rain layered with crackling hearth & alpine creek',
    layers: [
      { id: 'soft-rain', gain: 75 },
      { id: 'warm-fireplace', gain: 55 },
      { id: 'mountain-creek', gain: 25 },
    ],
  },
  {
    id: '40hz-deep-coding',
    name: '40Hz Deep Coding',
    description: 'Gamma 40Hz focus waves softened by silky pink noise',
    layers: [
      { id: 'binaural-40hz', gain: 65 },
      { id: 'pink-noise', gain: 35 },
    ],
  },
] as const;

export function buildSoundscapeMixStation(
  layers: readonly SoundscapeMixLayer[],
  mixName?: string | null,
): Station {
  const serialized = serializeSoundscapeMix(layers);
  const label = mixName?.trim() || 'Custom Soundscape Mix';
  return {
    id: 'soundscape:mix',
    providerId: 'soundscape',
    remoteId: serialized || 'mix',
    slug: 'mix',
    name: label,
    brandName: 'EZ2Listen Soundscape Mixer',
    description: serialized
      ? `Layered offline Web Audio mix (${serialized})`
      : '100% offline procedural Web Audio mix (0 MB)',
    adFreeTier: 'royalty_free_safe',
    lobbySafe: true,
    tags: ['mix', 'procedural', 'lobby-safe', ...layers.map((l) => l.id)],
    accentPrimary: '#6366F1',
    accentSecondary: '#3B82F6',
    streams: [
      {
        url: `procedural://mix/${serialized}`,
        protocol: 'procedural',
        codec: 'WEBAUDIO',
        label: 'Multi-Layer Procedural Web Audio (0 MB)',
      },
    ],
  };
}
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
import { normalizeCountryCode, resolveFallbackWeatherCoordinates } from './countries';
import { sanitizeStayName, type WelcomePreset } from './stay-params';

export type ExtendedWelcomePreset = WelcomePreset | 'lobby-safe';

export interface SleepSessionCompleted {
  completedAtMs: number;
  stayName: string | null;
  dismissed: boolean;
}

const VALID_EXTENDED_PRESETS: ReadonlySet<ExtendedWelcomePreset> = new Set([
  'sleep',
  'chill',
  'jazz',
  'classical',
  'lobby-safe',
]);

const AFFILIATE_CODE_REGEX = /^[A-Za-z0-9_-]{2,32}$/;

export function sanitizeAffiliateParam(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  return AFFILIATE_CODE_REGEX.test(trimmed) ? trimmed : null;
}

export function parseExtendedWelcomePreset(
  raw: string | null | undefined,
): ExtendedWelcomePreset | null {
  if (!raw || typeof raw !== 'string') return null;
  const normalized = raw.trim().toLowerCase() as ExtendedWelcomePreset;
  return VALID_EXTENDED_PRESETS.has(normalized) ? normalized : null;
}

export function parseSoundscapeParam(raw: string | null | undefined): SoundscapeId | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim().toLowerCase();
  const stripped = trimmed.startsWith('soundscape:')
    ? trimmed.slice('soundscape:'.length)
    : trimmed;
  return VALID_SOUNDSCAPE_IDS.has(stripped as SoundscapeId) ? (stripped as SoundscapeId) : null;
}

export function parseCountryParam(raw: string | null | undefined): string | null {
  return normalizeCountryCode(raw);
}

export function parseInstallFlag(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export function parseBedsideFlag(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes';
}

export function parseAlarmDeepLink(
  raw: string | null | undefined,
): { open: boolean; timeHHMM?: string } {
  if (!raw || typeof raw !== 'string') return { open: false };
  const trimmed = raw.trim();
  if (!trimmed) return { open: false };
  const normalized = trimmed.toLowerCase();
  if (normalized === '1' || normalized === 'true' || normalized === 'yes') {
    return { open: true };
  }
  if (parseAlarmTimeHHMM(trimmed)) {
    return {
      open: true,
      timeHHMM: normalizeAlarmTimeHHMM(trimmed),
    };
  }
  return { open: false };
}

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
  locallyHiddenStationIds: string[];
  stationFeedback: Record<string, StationFeedbackSummary>;
  brokenUndoToast: { stationId: string; stationName: string; expiresAtMs: number } | null;
  streamErrorPrompt: { stationId: string; stationName: string; providerId: ProviderId } | null;
  feedbackErrorToast: string | null;
  loadingStations: boolean;
  activeStation: Station | null;
  nowPlaying: NowPlayingTrack | null;
  isPlaying: boolean;
  isBuffering: boolean;
  autoplayBlocked: boolean;
  dspActive: boolean;
  adShieldActive: boolean;
  adShieldReason?: string;
  blockedAdsCount: number;
  likedSongs: LikedSong[];
  recentlyPlayed: HistoryTrackEntry[];
  pinnedStationIds: string[];
  favoriteStations: Station[];
  pinnedStationTimestamps: Record<string, string>;
  deletedStationIds: Record<string, string>;
  deletedSongKeys: Record<string, string>;
  profileUpdatedAtIso: string;
  volume: number;
  muted: boolean;
  stationVolumeOffsets: Record<string, number>;
  crossfadeMs: number;
  strictAdFreeOnly: boolean;
  adShieldMode: AdShieldMode;
  activeEqPresetId: string;
  eqBands: EqBandGain[];
  headphoneCrossfeed: boolean;
  crossfeedPreset: CrossfeedPreset;
  tubeWarmth: boolean;
  warmthMode: WarmthMode;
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
  activeMixLayers: SoundscapeMixLayer[];
  activeMixName: string | null;
  customStations: Station[];
  overlayLayers: SoundscapeMixLayer[];
  overlayVolume: number;
  lobbySafeLocked: boolean;
  ambassadorCode: string | null;
  hostRefCode: string | null;
  lastStayName: string | null;
  sleepSessionCompleted: SleepSessionCompleted | null;
  listeningPassport: ListeningPassportStats;
  passportCompetition: {
    optedIn: boolean;
    nickname: string;
    countryCode: string | null;
  };
  pomodoro: PomodoroState;
  pomodoroAutoFocusAmbience: boolean;
  pomodoroChimeEnabled: boolean;
  pomodoroFocusLayers: SoundscapeMixLayer[];
  pomodoroPreFocusVolume: number | null;
  pomodoroPreFocusOverlayVolume: number | null;
  pomodoroManagedOverlay: boolean;
  wakeAlarm: WakeAlarmConfig;
  alarmRinging: boolean;
  alarmSnoozedUntilMs: number | null;
  alarmFallbackActive: boolean;
  lastAlarmTriggeredMinuteKey: string | null;
  circadianEnabled: boolean;
  circadianSlots: CircadianSlotConfig[];
  circadianPausedSlotId: CircadianSlotId | null;
  circadianLastAppliedSlotId: CircadianSlotId | null;
  weatherAmbienceEnabled: boolean;
  weatherAmbienceInfo: WeatherAmbienceRecommendation | null;
  weatherAmbienceLoading: boolean;
  weatherAmbienceStatus: 'idle' | 'syncing' | 'active' | 'offline' | 'error';
  teleportMood: TeleportMood;
  teleportTunerSoundEnabled: boolean;
  teleportHistoryIds: string[];

  setStations: (stations: Station[]) => void;
  markStationOffline: (stationId: string) => void;
  loadStations: (params?: LoadStationsParams) => Promise<Station[]>;
  playStation: (station: Station) => Promise<void>;
  playAdjacentStation: (direction: -1 | 1) => Promise<void>;
  togglePlayPause: () => Promise<void>;
  triggerManualAdSkip: () => void;
  restoreFromAdShield: () => void;
  toggleLikeSong: (track?: NowPlayingTrack | HistoryTrackEntry | null) => void;
  recordPlayedTrack: (track: NowPlayingTrack | HistoryTrackEntry) => void;
  clearRecentlyPlayed: () => void;
  togglePinStation: (stationOrId: string | Station) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setStationVolumeOffset: (stationId: string, db: number) => void;
  resetStationVolumeOffset: (stationId: string) => void;
  setCrossfadeMs: (ms: number) => void;
  setStrictAdFreeOnly: (v: boolean) => void;
  setPreferredCountryCode: (code: string | null) => void;
  setAdShieldMode: (mode: AdShieldMode) => void;
  setEqPreset: (id: string) => void;
  setEqBandGain: (freq: EqBandGain['frequencyHz'], gainDb: number) => void;
  setHeadphoneCrossfeed: (enabled: boolean) => void;
  setCrossfeedPreset: (preset: CrossfeedPreset) => void;
  setTubeWarmth: (enabled: boolean) => void;
  setWarmthMode: (mode: WarmthMode) => void;
  setSleepTimer: (minutes: number | null) => void;
  playPreviewTrack: (song: LikedSong | NowPlayingTrack) => Promise<void>;
  stopPreviewTrack: () => void;
  refreshNowPlaying: () => Promise<NowPlayingApiResponse | null>;
  initOfflinePacks: () => Promise<void>;
  downloadOfflinePack: (packOrId: string | OfflinePackCatalogItem) => Promise<DownloadedOfflinePack | null>;
  cancelOfflineDownload: (packId: string) => void;
  deleteOfflinePack: (packId: string) => Promise<void>;
  playOfflinePackTrack: (packId: string, trackIndex?: number) => Promise<void>;
  playAdjacentOfflineTrack: (direction: -1 | 1) => Promise<void>;
  seekOfflineTrack: (seconds: number) => void;
  toggleOfflineShuffle: () => void;
  cycleOfflineRepeatMode: () => void;
  exportSyncProfile: () => CloudSyncProfile;
  applySyncedProfile: (profile: CloudSyncProfile) => void;
  setLobbySafeLocked: (locked: boolean) => void;
  setAmbassadorCode: (code: string | null) => void;
  setHostRefCode: (code: string | null) => void;
  setLastStayName: (stayName: string | null) => void;
  dismissSleepSessionCompleted: () => void;
  recordSleepSessionCompleted: (stayName?: string | null) => void;
  playSoundscapeMix: (
    layers: readonly SoundscapeMixLayer[],
    name?: string | null,
  ) => Promise<void>;
  updateMixLayerVolumes: (layers: readonly SoundscapeMixLayer[]) => void;
  stopSoundscapeMix: () => void;
  addCustomStations: (stations: readonly Station[]) => void;
  removeCustomStation: (id: string) => void;
  setOverlayLayers: (layers: readonly SoundscapeMixLayer[]) => Promise<void>;
  toggleOverlayLayer: (id: SoundscapeId, defaultGain?: number) => Promise<void>;
  clearOverlay: () => void;
  setOverlayVolume: (volume: number) => void;
  recordPassportListeningMinute: (isZeroMbSoundscape?: boolean) => void;
  resetListeningPassport: () => void;
  setPassportCompetition: (patch: Partial<{ optedIn: boolean; nickname: string; countryCode: string | null }>) => void;
  startPomodoro: (configOrPreset?: Partial<PomodoroConfig> | PomodoroPresetId) => void;
  pausePomodoro: () => void;
  resumePomodoro: () => void;
  resetPomodoro: () => void;
  skipPomodoroPhase: () => void;
  setPomodoroPreset: (
    presetId: PomodoroPresetId,
    customMinutes?: {
      focusMinutes?: number;
      shortBreakMinutes?: number;
      longBreakMinutes?: number;
    },
  ) => void;
  tickPomodoro: (elapsedSeconds?: number) => void;
  setPomodoroAutoFocusAmbience: (enabled: boolean) => void;
  setPomodoroChimeEnabled: (enabled: boolean) => void;
  setPomodoroFocusLayers: (layers: readonly SoundscapeMixLayer[]) => void;
  updateWakeAlarm: (patch: Partial<WakeAlarmConfig>) => void;
  checkWakeAlarmTick: (nowMs?: number) => Promise<void>;
  triggerWakeAlarmNow: () => Promise<void>;
  snoozeWakeAlarm: (nowMs?: number) => void;
  dismissWakeAlarm: () => void;
  setCircadianEnabled: (enabled: boolean) => void;
  updateCircadianSlot: (
    slotId: CircadianSlotId,
    patch: Partial<Omit<CircadianSlotConfig, 'id'>>,
  ) => void;
  resetCircadianDefaults: () => void;
  checkCircadianScheduleTick: (nowDate?: Date) => Promise<void>;
  applyCircadianSlotNow: (slotId: CircadianSlotId, nowDate?: Date) => Promise<void>;
  toggleWeatherAmbienceSync: (fallbackCountryCode?: string | null) => Promise<void>;
  refreshWeatherAmbience: (
    fallbackCountryCode?: string | null,
  ) => Promise<WeatherAmbienceRecommendation | null>;
  setTeleportMood: (mood: TeleportAnyMood) => void;
  setTeleportTunerSoundEnabled: (enabled: boolean) => void;
  teleportStation: (
    moodOverride?: TeleportAnyMood,
    candidatePoolOverride?: readonly Station[],
  ) => Promise<Station | null>;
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

const STORAGE_KEY = 'ez2listen-web-v1';
const NOW_PLAYING_POLL_MS = 15_000;
export const SLEEP_FADE_LEAD_MS = 10_000;

let nowPlayingPollTimer: ReturnType<typeof setInterval> | null = null;
let sleepTimerHandle: ReturnType<typeof setTimeout> | null = null;
let sleepClearHandle: ReturnType<typeof setTimeout> | null = null;
let engineSubscribed = false;
let circadianInternalApplyDepth = 0;
let circadianClockOffsetMs: number | null = null;
let weatherRefreshInFlight: Promise<WeatherAmbienceRecommendation | null> | null = null;
const offlineDownloadAbortControllers = new Map<string, AbortController>();

const GEOLOCATION_COARSE_TIMEOUT_MS = 2500;
const VALID_WEATHER_CATEGORIES: ReadonlySet<WeatherConditionCategory> = new Set([
  'rain',
  'thunderstorm',
  'snow',
  'clear-night',
  'windy-overcast',
  'sunny-day',
]);

function requestCoarseGeolocationCoordinates(): Promise<{ lat: number; lon: number } | null> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.geolocation ||
    typeof navigator.geolocation.getCurrentPosition !== 'function'
  ) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    let settled = false;
    const finish = (coords: { lat: number; lon: number } | null): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(coords);
    };

    const timer = setTimeout(() => {
      finish(null);
    }, GEOLOCATION_COARSE_TIMEOUT_MS);

    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const rawLat = pos?.coords?.latitude;
          const rawLon = pos?.coords?.longitude;
          if (typeof rawLat === 'number' && typeof rawLon === 'number') {
            finish(roundCoarseCoordinates(rawLat, rawLon));
          } else {
            finish(null);
          }
        },
        () => {
          finish(null);
        },
        {
          enableHighAccuracy: false,
          timeout: GEOLOCATION_COARSE_TIMEOUT_MS,
          maximumAge: 15 * 60 * 1000,
        },
      );
    } catch {
      finish(null);
    }
  });
}

function parseWeatherApiRecommendation(raw: unknown): WeatherAmbienceRecommendation | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const category = obj.category;
  const weatherCode = obj.weatherCode;
  const temperatureC = obj.temperatureC;
  const isDay = obj.isDay;
  const label = obj.label;
  const layersRaw = obj.layers;

  if (
    typeof category !== 'string' ||
    !VALID_WEATHER_CATEGORIES.has(category as WeatherConditionCategory) ||
    typeof weatherCode !== 'number' ||
    !Number.isFinite(weatherCode) ||
    typeof temperatureC !== 'number' ||
    !Number.isFinite(temperatureC) ||
    typeof isDay !== 'boolean' ||
    typeof label !== 'string' ||
    !Array.isArray(layersRaw)
  ) {
    return null;
  }

  const normalizedLayers = parseSoundscapeMix(
    serializeSoundscapeMix(layersRaw as SoundscapeMixLayer[]),
  );
  if (normalizedLayers.length === 0) return null;

  return {
    category: category as WeatherConditionCategory,
    weatherCode,
    temperatureC,
    isDay,
    label,
    layers: normalizedLayers,
  };
}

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

const STORAGE_WRITE_DEBOUNCE_MS = 400;
const AD_SHIELD_MAX_HOLD_MS = 180_000;
let adShieldActivatedAtMs = 0;

export function createDebouncedStorage(
  rawStorage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null,
  debounceMs = STORAGE_WRITE_DEBOUNCE_MS,
): StateStorage & { flush: () => void } {
  const memoryMap = new Map<string, string>();
  const pendingWrites = new Map<string, string>();
  const lastWritten = new Map<string, string>();
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const commitKey = (name: string): void => {
    const timer = timers.get(name);
    if (timer) {
      clearTimeout(timer);
      timers.delete(name);
    }
    const value = pendingWrites.get(name);
    if (value === undefined) return;
    pendingWrites.delete(name);
    if (lastWritten.get(name) === value) return;
    if (rawStorage) {
      try {
        rawStorage.setItem(name, value);
        lastWritten.set(name, value);
        return;
      } catch {
        // Fallback to memory storage when storage quota is full or blocked.
      }
    }
    memoryMap.set(name, value);
    lastWritten.set(name, value);
  };

  const flush = (): void => {
    for (const key of Array.from(pendingWrites.keys())) {
      commitKey(key);
    }
  };

  return {
    getItem: (name: string): string | null => {
      if (pendingWrites.has(name)) {
        return pendingWrites.get(name) ?? null;
      }
      if (rawStorage) {
        try {
          return rawStorage.getItem(name);
        } catch {
          return memoryMap.get(name) ?? null;
        }
      }
      return memoryMap.get(name) ?? null;
    },
    setItem: (name: string, value: string): void => {
      if (lastWritten.get(name) === value && !pendingWrites.has(name)) {
        return;
      }
      pendingWrites.set(name, value);
      if (debounceMs <= 0) {
        commitKey(name);
        return;
      }
      const existingTimer = timers.get(name);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }
      timers.set(
        name,
        setTimeout(() => {
          commitKey(name);
        }, debounceMs),
      );
    },
    removeItem: (name: string): void => {
      const existingTimer = timers.get(name);
      if (existingTimer) {
        clearTimeout(existingTimer);
        timers.delete(name);
      }
      pendingWrites.delete(name);
      lastWritten.delete(name);
      if (rawStorage) {
        try {
          rawStorage.removeItem(name);
          return;
        } catch {
          // Ignore and clear memory fallback.
        }
      }
      memoryMap.delete(name);
    },
    flush,
  };
}

function getSafeStorage(): StateStorage {
  const hasLocalStorage =
    typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  const isVitest =
    typeof process !== 'undefined' && Boolean(process.env?.VITEST);
  const storage = createDebouncedStorage(
    hasLocalStorage ? window.localStorage : null,
    isVitest ? 0 : STORAGE_WRITE_DEBOUNCE_MS,
  );
  if (typeof window !== 'undefined' && !isVitest) {
    window.addEventListener('beforeunload', storage.flush);
    window.addEventListener('pagehide', storage.flush);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          storage.flush();
        }
      });
    }
  }
  return storage;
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

export function getWebAudioFrequencyData(): Uint8Array | null {
  const engine = getWebAudioEngine();
  if (typeof engine.getLiveFrequencyData === 'function') {
    return engine.getLiveFrequencyData();
  }
  if (typeof engine.getFrequencyData === 'function') {
    const data = engine.getFrequencyData();
    return data && data.length > 0 ? data : null;
  }
  return null;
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
          set((prev) => {
            let nextStreamErrorPrompt = prev.streamErrorPrompt;
            if (engineState.isPlaying || engineState.autoplayBlocked) {
              nextStreamErrorPrompt = null;
            } else if (
              engineState.status === 'error' &&
              prev.activeStation &&
              canStationBeReportedBroken(prev.activeStation) &&
              !prev.locallyHiddenStationIds.includes(prev.activeStation.id)
            ) {
              nextStreamErrorPrompt = {
                stationId: prev.activeStation.id,
                stationName: prev.activeStation.name,
                providerId: prev.activeStation.providerId,
              };
            }
            return {
              isPlaying: engineState.isPlaying,
              isBuffering: engineState.isBuffering,
              autoplayBlocked: Boolean(engineState.autoplayBlocked),
              dspActive: engineState.dspActive,
              adShieldActive: engineState.adShieldActive,
              adShieldReason: engineState.adShieldReason,
              streamErrorPrompt: nextStreamErrorPrompt,
              previewingKey: engineState.isPreviewPlaying ? prev.previewingKey : null,
              offlineCurrentTimeSec: prev.activeOfflinePackId
                ? (engineState.currentTimeSec ?? 0)
                : 0,
              offlineDurationSec: prev.activeOfflinePackId
                ? (engineState.durationSec ?? 0) > 0
                  ? engineState.durationSec
                  : prev.offlineDurationSec
                : 0,
            };
          });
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

      const getCircadianRefDate = (state: WebPlayerState): Date => {
        const useOffset =
          circadianClockOffsetMs !== null &&
          (state.circadianLastAppliedSlotId !== null || state.circadianPausedSlotId !== null);
        return useOffset ? new Date(Date.now() + (circadianClockOffsetMs ?? 0)) : new Date();
      };

      const resolveCircadianOverridePatch = (
        state: WebPlayerState,
        pickedStationId: string | null,
      ): Partial<Pick<WebPlayerState, 'circadianPausedSlotId' | 'circadianLastAppliedSlotId'>> => {
        if (circadianInternalApplyDepth > 0 || !state.circadianEnabled) {
          return {};
        }
        const result = resolveCircadianManualOverride(
          getCircadianRefDate(state),
          { enabled: state.circadianEnabled, slots: state.circadianSlots },
          pickedStationId,
          {
            isInternalApply: false,
            currentPausedSlotId: state.circadianPausedSlotId,
            currentLastAppliedSlotId: state.circadianLastAppliedSlotId,
          },
        );
        if (!result.activeSlot) {
          return {};
        }
        return {
          circadianPausedSlotId: result.nextPausedSlotId,
          circadianLastAppliedSlotId: result.nextLastAppliedSlotId,
        };
      };

      return {
        stations: getSoundscapeStations(),
        hiddenOfflineIds: [],
        locallyHiddenStationIds: [],
        stationFeedback: {},
        brokenUndoToast: null,
        streamErrorPrompt: null,
        feedbackErrorToast: null,
        loadingStations: false,
        activeStation: null,
        nowPlaying: null,
        isPlaying: false,
        isBuffering: false,
        autoplayBlocked: false,
        dspActive: false,
        adShieldActive: false,
        adShieldReason: undefined,
        blockedAdsCount: 0,
        likedSongs: [],
        recentlyPlayed: [],
        pinnedStationIds: [],
        favoriteStations: [],
        pinnedStationTimestamps: {},
        deletedStationIds: {},
        deletedSongKeys: {},
        profileUpdatedAtIso: '1970-01-01T00:00:00.000Z',
        volume: 0.85,
        muted: false,
        stationVolumeOffsets: {},
        crossfadeMs: 1000,
        strictAdFreeOnly: true,
        adShieldMode: 'music_bridge',
        activeEqPresetId: 'flat',
        eqBands: getDefaultFlatBands(),
        headphoneCrossfeed: false,
        crossfeedPreset: 'off',
        tubeWarmth: false,
        warmthMode: 'off',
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
        activeMixLayers: [],
        activeMixName: null,
        customStations: [],
        overlayLayers: [],
        overlayVolume: 0.35,
        lobbySafeLocked: false,
        ambassadorCode: null,
        hostRefCode: null,
        lastStayName: null,
        sleepSessionCompleted: null,
        listeningPassport: createEmptyPassportStats(),
        passportCompetition: {
          optedIn: false,
          nickname: '',
          countryCode: null,
        },
        pomodoro: createInitialPomodoroState('classic-25-5'),
        pomodoroAutoFocusAmbience: true,
        pomodoroChimeEnabled: true,
        pomodoroFocusLayers: [...POMODORO_DEFAULT_FOCUS_OVERLAY],
        pomodoroPreFocusVolume: null,
        pomodoroPreFocusOverlayVolume: null,
        pomodoroManagedOverlay: false,
        wakeAlarm: sanitizeWakeAlarmConfig(DEFAULT_WAKE_ALARM_CONFIG),
        alarmRinging: false,
        alarmSnoozedUntilMs: null,
        alarmFallbackActive: false,
        lastAlarmTriggeredMinuteKey: null,
        circadianEnabled: false,
        circadianSlots: sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS),
        circadianPausedSlotId: null,
        circadianLastAppliedSlotId: null,
        weatherAmbienceEnabled: false,
        weatherAmbienceInfo: null,
        weatherAmbienceLoading: false,
        weatherAmbienceStatus: 'idle',
        teleportMood: 'surprise',
        teleportTunerSoundEnabled: true,
        teleportHistoryIds: [],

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
          const effectiveLobbySafe = get().lobbySafeLocked || params?.preset === 'lobby-safe';
          const strictAdFree = params?.strictAdFree ?? get().strictAdFreeOnly;
          const query = new URLSearchParams();
          if (params?.provider && !effectiveLobbySafe) query.set('provider', params.provider);
          if (effectiveLobbySafe) {
            query.set('preset', 'lobby-safe');
          } else if (params?.preset) {
            query.set('preset', params.preset);
          }
          if (params?.country && !effectiveLobbySafe) query.set('country', params.country);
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
            const visible = loaded.filter(
              (s) => !hiddenSet.has(s.id) && (!effectiveLobbySafe || s.lobbySafe === true),
            );
            set({ stations: visible, loadingStations: false });
            return visible;
          } catch {
            const isOffline =
              typeof navigator !== 'undefined' && navigator.onLine === false;
            const fallback = isOffline ? getSoundscapeStations() : buildFallbackStations();
            const filtered = effectiveLobbySafe
              ? fallback.filter((s) => s.lobbySafe === true)
              : fallback;
            set({ stations: filtered, loadingStations: false });
            return filtered;
          }
        },

        playStation: async (station: Station): Promise<void> => {
          const state = get();
          if (state.lobbySafeLocked && station.lobbySafe !== true) {
            return;
          }
          ensureEngineBinding();
          const engine = getWebAudioEngine();
          engine.setVolume(state.volume);
          engine.setMuted(state.muted);
          const effectiveCrossfadeMs =
            circadianInternalApplyDepth > 0 && state.crossfadeMs <= 0
              ? 1500
              : state.crossfadeMs;
          engine.setCrossfadeMs?.(effectiveCrossfadeMs);
          const nextStationGainDb = state.stationVolumeOffsets[station.id] ?? 0;
          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqPresetId);
          engine.setEqBands(state.eqBands, preset?.preampDb ?? 0);
          engine.setCrossfeedPreset?.(state.crossfeedPreset);
          engine.setWarmthMode?.(state.warmthMode);

          const circadianOverridePatch = resolveCircadianOverridePatch(state, station.id);

          set({
            activeStation: station,
            nowPlaying: null,
            autoplayBlocked: false,
            adShieldActive: false,
            adShieldReason: undefined,
            activeOfflinePackId: null,
            activeOfflineTrackIndex: 0,
            offlineCurrentTimeSec: 0,
            offlineDurationSec: 0,
            activeMixLayers: [],
            activeMixName: null,
            ...circadianOverridePatch,
          });

          try {
            const playPromise = engine.playStation(station);
            // Apply incoming station's gain after beginStationCrossfade() captures the outgoing gain.
            engine.setStationGainDb?.(nextStationGainDb);
            await playPromise;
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
              if (current.activeStation && (current.isPlaying || current.autoplayBlocked)) {
                void current.refreshNowPlaying();
              }
            }, NOW_PLAYING_POLL_MS);
          }
        },

        playAdjacentStation: async (direction: -1 | 1): Promise<void> => {
          const state = get();
          const rawList = state.stations.length > 0 ? state.stations : getSoundscapeStations();
          const list = state.lobbySafeLocked
            ? rawList.filter((s) => s.lobbySafe === true)
            : rawList;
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
            if (state.activeMixLayers.length > 0 && state.activeStation.id === 'soundscape:mix') {
              await get().playSoundscapeMix(state.activeMixLayers, state.activeMixName);
              return;
            }
            await engine.resume();
            return;
          }
          const firstStation = state.lobbySafeLocked
            ? state.stations.find((s) => s.lobbySafe === true) ??
              getSoundscapeStations().find((s) => s.lobbySafe === true)
            : state.stations[0];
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
          set({
            adShieldActive: false,
            adShieldReason: undefined,
            dspActive: engine.getState().dspActive,
          });
        },

        toggleLikeSong: (track?: NowPlayingTrack | HistoryTrackEntry | null): void => {
          const rawTarget = track ?? get().nowPlaying;
          if (!rawTarget) return;
          const target = historyEntryToNowPlayingTrack(rawTarget);
          const targetNormKey = target.canonicalKey.trim().toLowerCase();
          const nowIso = new Date().toISOString();

          set((prev) => {
            const exists = prev.likedSongs.some(
              (item) => item.canonicalKey.trim().toLowerCase() === targetNormKey,
            );
            if (exists) {
              const nextDeleted = pruneTimestampRecord(
                { ...prev.deletedSongKeys, [target.canonicalKey]: nowIso },
                MAX_TOMBSTONES,
              );
              return {
                likedSongs: prev.likedSongs.filter(
                  (item) => item.canonicalKey.trim().toLowerCase() !== targetNormKey,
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
            delete nextDeleted[targetNormKey];
            return {
              likedSongs: dedupeLikedSongs([nextSong, ...prev.likedSongs]),
              deletedSongKeys: nextDeleted,
              profileUpdatedAtIso: nowIso,
            };
          });
        },

        recordPlayedTrack: (track: NowPlayingTrack | HistoryTrackEntry): void => {
          set((prev) => {
            const nextRecent = recordHistoryTrackEntry(prev.recentlyPlayed, track);
            const prevHead = prev.recentlyPlayed[0];
            const nextHead = nextRecent[0];
            const isNewTrack =
              Boolean(nextHead) &&
              (!prevHead ||
                nextHead?.playedAtIso !== prevHead.playedAtIso ||
                nextHead?.canonicalKey !== prevHead.canonicalKey);
            return {
              recentlyPlayed: nextRecent,
              listeningPassport: isNewTrack
                ? {
                    ...prev.listeningPassport,
                    adFreeTracksHeard:
                      Math.max(0, Math.floor(prev.listeningPassport.adFreeTracksHeard || 0)) + 1,
                    lastUpdatedIso: new Date().toISOString(),
                  }
                : prev.listeningPassport,
            };
          });
        },

        clearRecentlyPlayed: (): void => {
          set({ recentlyPlayed: [] });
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

        setStationVolumeOffset: (stationId: string, db: number): void => {
          if (!stationId) return;
          const clamped = clampStationGainDb(db);
          set((prev) => ({
            stationVolumeOffsets: upsertStationGainMemory(
              prev.stationVolumeOffsets,
              stationId,
              clamped,
            ),
            profileUpdatedAtIso: new Date().toISOString(),
          }));
          if (get().activeStation?.id === stationId) {
            getWebAudioEngine().setStationGainDb?.(clamped);
          }
        },

        resetStationVolumeOffset: (stationId: string): void => {
          if (!stationId) return;
          set((prev) => {
            const next = removeStationGainMemory(prev.stationVolumeOffsets, stationId);
            if (next === prev.stationVolumeOffsets) return prev;
            return {
              stationVolumeOffsets: next,
              profileUpdatedAtIso: new Date().toISOString(),
            };
          });
          if (get().activeStation?.id === stationId) {
            getWebAudioEngine().setStationGainDb?.(0);
          }
        },

        setCrossfadeMs: (ms: number): void => {
          const clamped = clampCrossfadeMs(ms);
          getWebAudioEngine().setCrossfadeMs?.(clamped);
          set({
            crossfadeMs: clamped,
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

        setCrossfeedPreset: (preset: CrossfeedPreset): void => {
          const safePreset: CrossfeedPreset = isCrossfeedPreset(preset) ? preset : 'off';
          const engine = getWebAudioEngine();
          if (typeof engine.setCrossfeedPreset === 'function') {
            engine.setCrossfeedPreset(safePreset);
          } else {
            engine.setHeadphoneCrossfeed?.(safePreset !== 'off');
          }
          set({
            crossfeedPreset: safePreset,
            headphoneCrossfeed: safePreset !== 'off',
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setHeadphoneCrossfeed: (enabled: boolean): void => {
          get().setCrossfeedPreset(Boolean(enabled) ? 'natural' : 'off');
        },

        setWarmthMode: (mode: WarmthMode): void => {
          const safeMode: WarmthMode = isWarmthMode(mode) ? mode : 'off';
          const engine = getWebAudioEngine();
          if (typeof engine.setWarmthMode === 'function') {
            engine.setWarmthMode(safeMode);
          } else {
            engine.setTubeWarmth?.(safeMode !== 'off');
          }
          set({
            warmthMode: safeMode,
            tubeWarmth: safeMode !== 'off',
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setTubeWarmth: (enabled: boolean): void => {
          get().setWarmthMode(Boolean(enabled) ? 'tube-warmth' : 'off');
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
              const currentStayName = get().lastStayName;
              set({
                sleepTimerMinutes: null,
                sleepTimerEndsAt: null,
                sleepEndsAtMs: null,
                sleepSessionCompleted: {
                  completedAtMs: Date.now(),
                  stayName: currentStayName,
                  dismissed: false,
                },
              });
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

            const isVerifiedZeroAds = activeStation.adFreeTier === 'verified_zero_ads';
            const adHoldExpired =
              adShieldActive &&
              adShieldActivatedAtMs > 0 &&
              Date.now() - adShieldActivatedAtMs >= AD_SHIELD_MAX_HOLD_MS;

            if (data.isAdBreak && !isVerifiedZeroAds && adShieldMode === 'music_bridge' && !adHoldExpired) {
              if (!adShieldActive) {
                adShieldActivatedAtMs = Date.now();
                getWebAudioEngine().triggerAdBridge(data.adReason ?? 'Commercial break detected');
                set((prev) => ({
                  adShieldActive: true,
                  adShieldReason: data.adReason ?? 'Commercial break detected',
                  dspActive: true,
                  blockedAdsCount: prev.blockedAdsCount + 1,
                }));
              }
            } else if (adShieldActive && (!data.isAdBreak || isVerifiedZeroAds || adHoldExpired)) {
              adShieldActivatedAtMs = 0;
              const engine = getWebAudioEngine();
              engine.restoreFromBridge();
              set({
                adShieldActive: false,
                adShieldReason: undefined,
                dspActive: engine.getState().dspActive,
              });
            }

            if (data.track) {
              set({ nowPlaying: data.track });
              if (data.source !== 'procedural') {
                get().recordPlayedTrack(data.track);
              }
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

        downloadOfflinePack: async (
          packOrId: string | OfflinePackCatalogItem,
        ): Promise<DownloadedOfflinePack | null> => {
          const catalogPack =
            typeof packOrId === 'string' ? getOfflinePackById(packOrId) : packOrId;
          if (!catalogPack || catalogPack.desktopOnly) {
            return null;
          }
          const packId = catalogPack.id;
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
          engine.setCrossfeedPreset?.(state.crossfeedPreset);
          engine.setWarmthMode?.(state.warmthMode);

          set((prev) => {
            const overridePatch = resolveCircadianOverridePatch(prev, null);
            return {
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
              ...overridePatch,
            };
          });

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
            ...(state.recentlyPlayed.length > 0
              ? { recentlyPlayed: state.recentlyPlayed.slice(0, MAX_RECENTLY_PLAYED_ENTRIES) }
              : {}),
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

          set((prev) => ({
            likedSongs: dedupeLikedSongs([...profile.likedSongs]),
            pinnedStationIds: [...profile.pinnedStationIds],
            favoriteStations: [...profile.favoriteStations],
            pinnedStationTimestamps: { ...profile.pinnedStationTimestamps },
            deletedStationIds: { ...profile.deletedStationIds },
            deletedSongKeys: { ...profile.deletedSongKeys },
            ...(profile.recentlyPlayed !== undefined
              ? {
                  recentlyPlayed: mergeRecentlyPlayedEntries(
                    prev.recentlyPlayed,
                    profile.recentlyPlayed,
                    MAX_RECENTLY_PLAYED_ENTRIES,
                  ),
                }
              : {}),
            profileUpdatedAtIso: profile.updatedAtIso,
            volume: profile.preferences.volume,
            muted: profile.preferences.muted,
            strictAdFreeOnly: profile.preferences.strictAdFreeOnly,
            adShieldMode: profile.preferences.adShieldMode,
            activeEqPresetId: profile.preferences.activeEqPresetId,
            eqBands,
          }));
        },

        setLobbySafeLocked: (locked: boolean): void => {
          set((prev) => {
            if (locked && prev.activeStation && prev.activeStation.lobbySafe !== true) {
              getWebAudioEngine().stop();
              return {
                lobbySafeLocked: true,
                activeStation: null,
                nowPlaying: null,
                isPlaying: false,
                isBuffering: false,
                stations: prev.stations.filter((s) => s.lobbySafe === true),
              };
            }
            return {
              lobbySafeLocked: locked,
              ...(locked
                ? { stations: prev.stations.filter((s) => s.lobbySafe === true) }
                : {}),
            };
          });
        },

        setAmbassadorCode: (code: string | null): void => {
          const sanitized = code === null ? null : sanitizeAffiliateParam(code);
          set({ ambassadorCode: sanitized });
        },

        setHostRefCode: (code: string | null): void => {
          const sanitized = code === null ? null : sanitizeAffiliateParam(code);
          set({ hostRefCode: sanitized });
        },

        setLastStayName: (stayName: string | null): void => {
          set({ lastStayName: sanitizeStayName(stayName) });
        },

        dismissSleepSessionCompleted: (): void => {
          set((prev) => ({
            sleepSessionCompleted: prev.sleepSessionCompleted
              ? { ...prev.sleepSessionCompleted, dismissed: true }
              : null,
          }));
        },

        recordSleepSessionCompleted: (stayName?: string | null): void => {
          const resolvedStay =
            stayName !== undefined ? sanitizeStayName(stayName) : get().lastStayName;
          set({
            sleepSessionCompleted: {
              completedAtMs: Date.now(),
              stayName: resolvedStay,
              dismissed: false,
            },
          });
        },

        playSoundscapeMix: async (
          layers: readonly SoundscapeMixLayer[],
          name?: string | null,
        ): Promise<void> => {
          const serialized = serializeSoundscapeMix(layers);
          const normalized = parseSoundscapeMix(serialized);
          if (normalized.length === 0) return;

          ensureEngineBinding();
          const engine = getWebAudioEngine();
          const state = get();
          engine.setVolume(state.volume);
          engine.setMuted(state.muted);
          engine.setCrossfadeMs?.(state.crossfadeMs);
          engine.setStationGainDb?.(state.stationVolumeOffsets['soundscape:mix'] ?? 0);
          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqPresetId);
          engine.setEqBands(state.eqBands, preset?.preampDb ?? 0);
          engine.setCrossfeedPreset?.(state.crossfeedPreset);
          engine.setWarmthMode?.(state.warmthMode);

          const mixStation = buildSoundscapeMixStation(normalized, name);
          const overridePatch = resolveCircadianOverridePatch(state, null);
          clearNowPlayingPoll();
          set({
            activeStation: mixStation,
            nowPlaying: null,
            adShieldActive: false,
            adShieldReason: undefined,
            activeOfflinePackId: null,
            activeOfflineTrackIndex: 0,
            offlineCurrentTimeSec: 0,
            offlineDurationSec: 0,
            activeMixLayers: normalized,
            activeMixName: mixStation.name,
            ...overridePatch,
          });
          await engine.playSoundscapeMix?.(normalized, mixStation.name);
        },

        updateMixLayerVolumes: (layers: readonly SoundscapeMixLayer[]): void => {
          const serialized = serializeSoundscapeMix(layers);
          const normalized = parseSoundscapeMix(serialized);
          set({ activeMixLayers: normalized });
          getWebAudioEngine().updateSoundscapeMixLayerVolumes?.(normalized);
        },

        stopSoundscapeMix: (): void => {
          getWebAudioEngine().stop();
          set({
            activeStation: null,
            activeMixLayers: [],
            activeMixName: null,
            isPlaying: false,
            isBuffering: false,
            dspActive: false,
          });
        },

        addCustomStations: (incoming: readonly Station[]): void => {
          if (incoming.length === 0) return;
          set((prev) => {
            const seenIds = new Set(prev.customStations.map((s) => s.id));
            const seenUrls = new Set(
              prev.customStations
                .map((s) => s.streams[0]?.url?.trim().toLowerCase())
                .filter((u): u is string => Boolean(u)),
            );
            const added: Station[] = [];
            for (const station of incoming) {
              const primaryUrl = station.streams[0]?.url?.trim().toLowerCase();
              if (!primaryUrl || seenIds.has(station.id) || seenUrls.has(primaryUrl)) {
                continue;
              }
              seenIds.add(station.id);
              seenUrls.add(primaryUrl);
              added.push({
                ...station,
                providerId: 'custom',
              });
            }
            if (added.length === 0) return prev;
            return {
              customStations: [...added, ...prev.customStations].slice(0, MAX_FAVORITE_STATIONS),
              profileUpdatedAtIso: new Date().toISOString(),
            };
          });
        },

        removeCustomStation: (id: string): void => {
          if (!id) return;
          set((prev) => ({
            customStations: prev.customStations.filter((s) => s.id !== id),
            profileUpdatedAtIso: new Date().toISOString(),
          }));
        },

        setOverlayLayers: async (layers: readonly SoundscapeMixLayer[]): Promise<void> => {
          const normalized = parseSoundscapeMix(serializeSoundscapeMix(layers));
          const engine = getWebAudioEngine();
          engine.setOverlayVolume?.(get().overlayVolume);
          if (normalized.length === 0) {
            engine.stopOverlay?.();
            set({ overlayLayers: [] });
            return;
          }
          set({ overlayLayers: normalized });
          await engine.startOverlay?.(normalized);
        },

        toggleOverlayLayer: async (id: SoundscapeId, defaultGain = 70): Promise<void> => {
          const current = get().overlayLayers;
          const exists = current.some((l) => l.id === id);
          let next: SoundscapeMixLayer[];
          if (exists) {
            next = current.filter((l) => l.id !== id);
          } else {
            const clampedGain = clamp(Math.round(defaultGain), 1, 100);
            next = [...current, { id, gain: clampedGain }].slice(0, MAX_SOUNDSCAPE_MIX_LAYERS);
          }
          await get().setOverlayLayers(next);
        },

        clearOverlay: (): void => {
          getWebAudioEngine().stopOverlay?.();
          set({
            overlayLayers: [],
            weatherAmbienceEnabled: false,
            weatherAmbienceInfo: null,
            weatherAmbienceLoading: false,
            weatherAmbienceStatus: 'idle',
          });
        },

        setOverlayVolume: (volume: number): void => {
          const clamped = clamp(Number.isFinite(volume) ? volume : 0, 0, 1);
          getWebAudioEngine().setOverlayVolume?.(clamped);
          set({ overlayVolume: clamped });
        },

        recordPassportListeningMinute: (isZeroMbSoundscape?: boolean): void => {
          const state = get();
          if (state.activeStation) {
            const inferredZeroMb =
              state.activeStation.providerId === 'soundscape' ||
              state.activeMixLayers.length > 0 ||
              state.activeStation.streams.some((s) => s.protocol === 'procedural');
            const isZeroMb = isZeroMbSoundscape ?? inferredZeroMb;
            set((prev) => ({
              listeningPassport: recordListeningMinute(prev.listeningPassport, {
                stationId: state.activeStation!.id,
                stationName: state.activeStation!.name,
                countryCode: state.activeStation!.countryCode,
                isZeroMbSoundscape: isZeroMb,
              }),
            }));
            return;
          }

          if (state.activeOfflinePackId) {
            const pack = state.downloadedPacks.find((p) => p.packId === state.activeOfflinePackId);
            set((prev) => ({
              listeningPassport: recordListeningMinute(prev.listeningPassport, {
                stationId: `offline:${state.activeOfflinePackId}`,
                stationName: pack?.title ?? 'Offline Travel Pack',
                isZeroMbSoundscape: isZeroMbSoundscape ?? true,
              }),
            }));
            return;
          }

          if (isZeroMbSoundscape !== undefined) {
            set((prev) => ({
              listeningPassport: recordListeningMinute(prev.listeningPassport, {
                stationId: isZeroMbSoundscape ? 'soundscape:procedural' : 'radio:ez2listen',
                stationName: isZeroMbSoundscape ? 'Procedural Soundscape' : 'EZ2Listen Radio',
                isZeroMbSoundscape,
              }),
            }));
          }
        },

        resetListeningPassport: (): void => {
          set({ listeningPassport: createEmptyPassportStats() });
        },

        setPassportCompetition: (
          patch: Partial<{ optedIn: boolean; nickname: string; countryCode: string | null }>,
        ): void => {
          set((prev) => ({
            passportCompetition: {
              ...prev.passportCompetition,
              ...patch,
            },
          }));
        },

        startPomodoro: (configOrPreset?: Partial<PomodoroConfig> | PomodoroPresetId): void => {
          const state = get();
          const resolvedConfig =
            configOrPreset !== undefined
              ? typeof configOrPreset === 'string'
                ? buildPomodoroConfig(configOrPreset)
                : sanitizePomodoroConfig(configOrPreset)
              : state.pomodoro.config;

          const initial = createInitialPomodoroState(resolvedConfig);
          const nextPomodoro: PomodoroState = {
            ...initial,
            isActive: true,
            isRunning: true,
          };

          if (state.pomodoroChimeEnabled) {
            playSingingBowlChime();
          }

          const engine = getWebAudioEngine();
          const canAutomateOverlay =
            state.pomodoroAutoFocusAmbience &&
            !state.lobbySafeLocked &&
            state.activeStation?.providerId !== 'soundscape';

          if (canAutomateOverlay) {
            const baseVolume = state.pomodoroPreFocusVolume ?? state.volume;
            const baseOverlayVolume =
              state.pomodoroPreFocusOverlayVolume ??
              (state.overlayVolume > 0 ? state.overlayVolume : 0.35);
            const focusOverlayVolume = Math.max(baseOverlayVolume, 0.35);
            const duckedRadioVolume =
              Math.round(clamp(baseVolume * POMODORO_RADIO_DUCK_FACTOR, 0.05, 1) * 100) / 100;
            const shouldManageOverlay = state.overlayLayers.length === 0;
            const chosenFocusLayers =
              state.pomodoroFocusLayers.length > 0
                ? state.pomodoroFocusLayers
                : POMODORO_DEFAULT_FOCUS_OVERLAY;
            const targetLayers = shouldManageOverlay
              ? [...chosenFocusLayers]
              : state.overlayLayers;

            set({
              pomodoro: nextPomodoro,
              pomodoroPreFocusVolume: baseVolume,
              pomodoroPreFocusOverlayVolume: baseOverlayVolume,
              pomodoroManagedOverlay: shouldManageOverlay || state.pomodoroManagedOverlay,
              volume: duckedRadioVolume,
              overlayVolume: focusOverlayVolume,
              overlayLayers: targetLayers,
            });

            engine.setVolume(duckedRadioVolume);
            engine.setOverlayVolume?.(focusOverlayVolume);
            void engine.startOverlay?.(targetLayers);
            return;
          }

          set({ pomodoro: nextPomodoro });
        },

        pausePomodoro: (): void => {
          set((prev) => ({
            pomodoro: prev.pomodoro.isActive
              ? { ...prev.pomodoro, isRunning: false }
              : prev.pomodoro,
          }));
        },

        resumePomodoro: (): void => {
          const state = get();
          if (!state.pomodoro.isActive) {
            get().startPomodoro();
            return;
          }
          set({
            pomodoro: {
              ...state.pomodoro,
              isRunning: true,
            },
          });
        },

        resetPomodoro: (): void => {
          const state = get();
          const engine = getWebAudioEngine();
          const restoredVolume = state.pomodoroPreFocusVolume ?? state.volume;
          const restoredOverlayVolume = state.pomodoroPreFocusOverlayVolume ?? state.overlayVolume;

          if (state.pomodoroPreFocusVolume !== null) {
            engine.setVolume(restoredVolume);
          }
          if (state.pomodoroPreFocusOverlayVolume !== null) {
            engine.setOverlayVolume?.(restoredOverlayVolume);
          }
          if (state.pomodoroManagedOverlay) {
            engine.stopOverlay?.();
          }

          set({
            pomodoro: createInitialPomodoroState(state.pomodoro.config),
            volume: restoredVolume,
            overlayVolume: restoredOverlayVolume,
            overlayLayers: state.pomodoroManagedOverlay ? [] : state.overlayLayers,
            pomodoroPreFocusVolume: null,
            pomodoroPreFocusOverlayVolume: null,
            pomodoroManagedOverlay: false,
          });
        },

        skipPomodoroPhase: (): void => {
          const state = get();
          const advanced = advancePomodoroPhase({
            ...state.pomodoro,
            isActive: true,
          });

          if (state.pomodoroChimeEnabled) {
            playSingingBowlChime();
          }

          const engine = getWebAudioEngine();
          const canAutomate =
            state.pomodoroAutoFocusAmbience &&
            !state.lobbySafeLocked &&
            state.activeStation?.providerId !== 'soundscape';

          if (!canAutomate) {
            set({ pomodoro: advanced });
            return;
          }

          const baseVolume = state.pomodoroPreFocusVolume ?? state.volume;
          const baseOverlayVolume =
            state.pomodoroPreFocusOverlayVolume ??
            (state.overlayVolume > 0 ? state.overlayVolume : 0.35);

          if (advanced.phase === 'short_break' || advanced.phase === 'long_break') {
            const breakOverlayVolume =
              Math.round(
                clamp(baseOverlayVolume * POMODORO_BREAK_OVERLAY_FACTOR, 0.08, 0.25) * 100,
              ) / 100;

            set({
              pomodoro: advanced,
              pomodoroPreFocusVolume: baseVolume,
              pomodoroPreFocusOverlayVolume: baseOverlayVolume,
              volume: baseVolume,
              overlayVolume: breakOverlayVolume,
            });
            engine.setVolume(baseVolume);
            engine.setOverlayVolume?.(breakOverlayVolume);
            return;
          }

          // Returning from break to focus phase
          const focusOverlayVolume = Math.max(baseOverlayVolume, 0.35);
          const duckedRadioVolume =
            Math.round(clamp(baseVolume * POMODORO_RADIO_DUCK_FACTOR, 0.05, 1) * 100) / 100;
          const shouldManageOverlay = state.overlayLayers.length === 0;
          const chosenFocusLayers =
            state.pomodoroFocusLayers.length > 0
              ? state.pomodoroFocusLayers
              : POMODORO_DEFAULT_FOCUS_OVERLAY;
          const targetLayers = shouldManageOverlay
            ? [...chosenFocusLayers]
            : state.overlayLayers;

          set({
            pomodoro: advanced,
            pomodoroPreFocusVolume: baseVolume,
            pomodoroPreFocusOverlayVolume: baseOverlayVolume,
            pomodoroManagedOverlay: shouldManageOverlay || state.pomodoroManagedOverlay,
            volume: duckedRadioVolume,
            overlayVolume: focusOverlayVolume,
            overlayLayers: targetLayers,
          });
          engine.setVolume(duckedRadioVolume);
          engine.setOverlayVolume?.(focusOverlayVolume);
          void engine.startOverlay?.(targetLayers);
        },

        setPomodoroPreset: (
          presetId: PomodoroPresetId,
          customMinutes?: {
            focusMinutes?: number;
            shortBreakMinutes?: number;
            longBreakMinutes?: number;
          },
        ): void => {
          const state = get();
          const nextConfig = buildPomodoroConfig(presetId, customMinutes);
          if (state.pomodoro.isActive) {
            get().resetPomodoro();
          }
          set({
            pomodoro: createInitialPomodoroState(nextConfig),
          });
        },

        tickPomodoro: (elapsedSeconds = 1): void => {
          const state = get();
          if (!state.pomodoro.isRunning || !state.pomodoro.isActive) {
            return;
          }
          const delta = Number.isFinite(elapsedSeconds) ? Math.max(0, elapsedSeconds) : 1;
          const nextRemaining = state.pomodoro.remainingSeconds - delta;
          if (nextRemaining > 0) {
            set({
              pomodoro: {
                ...state.pomodoro,
                remainingSeconds: nextRemaining,
              },
            });
            return;
          }
          get().skipPomodoroPhase();
        },

        setPomodoroAutoFocusAmbience: (enabled: boolean): void => {
          const state = get();
          const engine = getWebAudioEngine();

          if (!enabled) {
            const restoredVolume = state.pomodoroPreFocusVolume ?? state.volume;
            const restoredOverlayVolume =
              state.pomodoroPreFocusOverlayVolume ?? state.overlayVolume;
            if (state.pomodoroPreFocusVolume !== null) {
              engine.setVolume(restoredVolume);
            }
            if (state.pomodoroPreFocusOverlayVolume !== null) {
              engine.setOverlayVolume?.(restoredOverlayVolume);
            }
            if (state.pomodoroManagedOverlay) {
              engine.stopOverlay?.();
            }
            set({
              pomodoroAutoFocusAmbience: false,
              volume: restoredVolume,
              overlayVolume: restoredOverlayVolume,
              overlayLayers: state.pomodoroManagedOverlay ? [] : state.overlayLayers,
              pomodoroPreFocusVolume: null,
              pomodoroPreFocusOverlayVolume: null,
              pomodoroManagedOverlay: false,
            });
            return;
          }

          set({ pomodoroAutoFocusAmbience: true });
          if (
            state.pomodoro.isActive &&
            state.pomodoro.phase === 'focus' &&
            !state.lobbySafeLocked &&
            state.activeStation?.providerId !== 'soundscape'
          ) {
            const baseVolume = state.pomodoroPreFocusVolume ?? state.volume;
            const baseOverlayVolume =
              state.pomodoroPreFocusOverlayVolume ??
              (state.overlayVolume > 0 ? state.overlayVolume : 0.35);
            const focusOverlayVolume = Math.max(baseOverlayVolume, 0.35);
            const duckedRadioVolume =
              Math.round(clamp(baseVolume * POMODORO_RADIO_DUCK_FACTOR, 0.05, 1) * 100) / 100;
            const shouldManageOverlay = state.overlayLayers.length === 0;
            const chosenFocusLayers =
              state.pomodoroFocusLayers.length > 0
                ? state.pomodoroFocusLayers
                : POMODORO_DEFAULT_FOCUS_OVERLAY;
            const targetLayers = shouldManageOverlay
              ? [...chosenFocusLayers]
              : state.overlayLayers;

            set({
              pomodoroPreFocusVolume: baseVolume,
              pomodoroPreFocusOverlayVolume: baseOverlayVolume,
              pomodoroManagedOverlay: shouldManageOverlay || state.pomodoroManagedOverlay,
              volume: duckedRadioVolume,
              overlayVolume: focusOverlayVolume,
              overlayLayers: targetLayers,
            });
            engine.setVolume(duckedRadioVolume);
            engine.setOverlayVolume?.(focusOverlayVolume);
            void engine.startOverlay?.(targetLayers);
          }
        },

        setPomodoroChimeEnabled: (enabled: boolean): void => {
          set({ pomodoroChimeEnabled: enabled });
        },

        setPomodoroFocusLayers: (layers: readonly SoundscapeMixLayer[]): void => {
          const parsed = parseSoundscapeMix(serializeSoundscapeMix(layers));
          const nextLayers =
            parsed.length > 0 ? parsed : [...POMODORO_DEFAULT_FOCUS_OVERLAY];
          const state = get();
          const shouldApplyLive =
            state.pomodoro.isActive &&
            state.pomodoro.phase === 'focus' &&
            state.pomodoroAutoFocusAmbience &&
            !state.lobbySafeLocked &&
            state.activeStation?.providerId !== 'soundscape' &&
            (state.pomodoroManagedOverlay || state.overlayLayers.length === 0);

          if (shouldApplyLive) {
            const engine = getWebAudioEngine();
            set({
              pomodoroFocusLayers: nextLayers,
              overlayLayers: nextLayers,
              pomodoroManagedOverlay: true,
            });
            void engine.startOverlay?.(nextLayers);
            return;
          }

          set({ pomodoroFocusLayers: nextLayers });
        },

        updateWakeAlarm: (patch: Partial<WakeAlarmConfig>): void => {
          set((prev) => {
            const current = sanitizeWakeAlarmConfig(prev.wakeAlarm);
            const next = sanitizeWakeAlarmConfig({
              ...current,
              ...patch,
            });
            const scheduleChanged =
              next.timeHHMM !== current.timeHHMM ||
              next.daysOfWeek.join(',') !== current.daysOfWeek.join(',');
            return {
              wakeAlarm: next,
              alarmSnoozedUntilMs: next.enabled ? prev.alarmSnoozedUntilMs : null,
              lastAlarmTriggeredMinuteKey: scheduleChanged
                ? null
                : prev.lastAlarmTriggeredMinuteKey,
            };
          });
        },

        checkWakeAlarmTick: async (nowMs?: number): Promise<void> => {
          const ts = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
          const state = get();
          if (state.alarmRinging) {
            return;
          }

          if (state.alarmSnoozedUntilMs !== null) {
            if (ts >= state.alarmSnoozedUntilMs) {
              set({
                alarmSnoozedUntilMs: null,
                lastAlarmTriggeredMinuteKey: formatAlarmMinuteKey(ts),
              });
              await get().triggerWakeAlarmNow();
            }
            return;
          }

          const config = sanitizeWakeAlarmConfig(state.wakeAlarm);
          if (!shouldTriggerWakeAlarmAt(config, ts, state.lastAlarmTriggeredMinuteKey)) {
            return;
          }

          set({
            lastAlarmTriggeredMinuteKey: formatAlarmMinuteKey(ts),
          });
          await get().triggerWakeAlarmNow();
        },

        triggerWakeAlarmNow: async (): Promise<void> => {
          ensureEngineBinding();
          const state = get();
          const config = sanitizeWakeAlarmConfig(state.wakeAlarm);
          const engine = getWebAudioEngine();

          const soundscapes = getSoundscapeStations();
          const fallbackStation =
            soundscapes.find(
              (s) =>
                s.id === `soundscape:${config.fallbackSoundscapeId}` ||
                s.remoteId === config.fallbackSoundscapeId,
            ) ??
            soundscapes.find((s) => s.id === 'soundscape:mountain-creek') ??
            soundscapes[0]!;

          const catalog = [
            ...state.stations,
            ...state.favoriteStations,
            ...state.customStations,
            ...buildFallbackStations(),
          ];
          const targetLower = config.stationId.trim().toLowerCase();
          const configuredStation =
            catalog.find(
              (s) =>
                s.id.toLowerCase() === targetLower ||
                (s.slug && s.slug.toLowerCase() === targetLower) ||
                s.remoteId.toLowerCase() === targetLower,
            ) ?? null;

          const isConfiguredProcedural =
            configuredStation !== null &&
            (configuredStation.providerId === 'soundscape' ||
              configuredStation.streams.some((ep) => ep.protocol === 'procedural'));

          const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
          const blockedByLobbySafe =
            state.lobbySafeLocked &&
            configuredStation !== null &&
            configuredStation.lobbySafe !== true;

          const mustUseImmediateFallback =
            configuredStation === null ||
            blockedByLobbySafe ||
            (!isConfiguredProcedural && (isOffline || configuredStation.streams.length === 0));

          const stationToStart = mustUseImmediateFallback ? fallbackStation : configuredStation;
          const targetVolumeNormalized = clamp(config.targetVolume / 100, 0, 1);
          const fadeDurationMs = config.fadeInMinutes * 60_000;

          const preset = BUILTIN_EQ_PRESETS.find((p) => p.id === state.activeEqPresetId);
          engine.setEqBands(state.eqBands, preset?.preampDb ?? 0);
          engine.setCrossfeedPreset?.(state.crossfeedPreset);
          engine.setWarmthMode?.(state.warmthMode);
          engine.setStationGainDb?.(state.stationVolumeOffsets[stationToStart.id] ?? 0);
          engine.setMuted(false);

          set({
            alarmRinging: true,
            alarmSnoozedUntilMs: null,
            alarmFallbackActive: mustUseImmediateFallback,
            activeStation: stationToStart,
            isPlaying: true,
            nowPlaying: null,
            adShieldActive: false,
            adShieldReason: undefined,
            activeOfflinePackId: null,
            activeOfflineTrackIndex: 0,
            offlineCurrentTimeSec: 0,
            offlineDurationSec: 0,
            activeMixLayers: [],
            activeMixName: null,
            muted: false,
            volume: targetVolumeNormalized,
          });

          engine.startSunriseFadeIn?.(targetVolumeNormalized, fadeDurationMs);

          let activePlayedStation = stationToStart;
          if (mustUseImmediateFallback) {
            engine.disarmAlarmFallback?.();
            await engine.playStation(fallbackStation);
          } else {
            engine.armAlarmFallback?.(config.fallbackSoundscapeId, (autoFallbackStation) => {
              set({
                activeStation: autoFallbackStation,
                alarmFallbackActive: true,
                isPlaying: true,
              });
            });
            let streamFailed = false;
            try {
              await engine.playStation(stationToStart);
              const currentEngineState = engine.getState?.();
              if (currentEngineState?.status === 'error') {
                streamFailed = true;
              }
            } catch {
              streamFailed = true;
            }

            if (streamFailed && get().alarmRinging && !get().alarmFallbackActive) {
              engine.disarmAlarmFallback?.();
              activePlayedStation = fallbackStation;
              set({
                activeStation: fallbackStation,
                alarmFallbackActive: true,
                isPlaying: true,
              });
              await engine.playStation(fallbackStation);
            }
          }

          clearNowPlayingPoll();
          if (activePlayedStation.providerId !== 'soundscape') {
            void get().refreshNowPlaying();
            if (typeof window !== 'undefined') {
              nowPlayingPollTimer = setInterval(() => {
                const current = get();
                if (current.activeStation && current.isPlaying) {
                  void current.refreshNowPlaying();
                }
              }, NOW_PLAYING_POLL_MS);
            }
          }
        },

        snoozeWakeAlarm: (nowMs?: number): void => {
          const state = get();
          const config = sanitizeWakeAlarmConfig(state.wakeAlarm);
          const baseNow = typeof nowMs === 'number' && Number.isFinite(nowMs) ? nowMs : Date.now();
          const snoozedUntilMs = baseNow + config.snoozeMinutes * 60_000;
          const engine = getWebAudioEngine();
          engine.cancelSunriseFadeIn?.();
          engine.disarmAlarmFallback?.();
          engine.pause();
          clearNowPlayingPoll();
          set({
            alarmRinging: false,
            alarmSnoozedUntilMs: snoozedUntilMs,
            alarmFallbackActive: false,
            isPlaying: false,
            isBuffering: false,
          });
        },

        dismissWakeAlarm: (): void => {
          const state = get();
          const config = sanitizeWakeAlarmConfig(state.wakeAlarm);
          const restoredVol = clamp(config.targetVolume / 100, 0, 1);
          const engine = getWebAudioEngine();
          engine.cancelSunriseFadeIn?.();
          engine.disarmAlarmFallback?.();
          engine.pause();
          engine.setVolume(restoredVol);
          clearNowPlayingPoll();
          set({
            alarmRinging: false,
            alarmSnoozedUntilMs: null,
            alarmFallbackActive: false,
            isPlaying: false,
            isBuffering: false,
            volume: restoredVol,
          });
        },

        setCircadianEnabled: (enabled: boolean): void => {
          circadianClockOffsetMs = null;
          set({
            circadianEnabled: Boolean(enabled),
            circadianPausedSlotId: null,
            circadianLastAppliedSlotId: null,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        updateCircadianSlot: (
          slotId: CircadianSlotId,
          patch: Partial<Omit<CircadianSlotConfig, 'id'>>,
        ): void => {
          set((prev) => {
            const currentSlots = sanitizeCircadianSlots(prev.circadianSlots);
            const updatedRaw = currentSlots.map((slot) =>
              slot.id === slotId
                ? {
                    ...slot,
                    ...patch,
                    id: slot.id,
                  }
                : slot,
            );
            const nextSlots = sanitizeCircadianSlots(updatedRaw);
            const resetApplied =
              prev.circadianLastAppliedSlotId === slotId ? null : prev.circadianLastAppliedSlotId;
            return {
              circadianSlots: nextSlots,
              circadianLastAppliedSlotId: resetApplied,
              profileUpdatedAtIso: new Date().toISOString(),
            };
          });
        },

        resetCircadianDefaults: (): void => {
          circadianClockOffsetMs = null;
          set({
            circadianSlots: sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS),
            circadianPausedSlotId: null,
            circadianLastAppliedSlotId: null,
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        checkCircadianScheduleTick: async (nowDate?: Date): Promise<void> => {
          const hasExplicitDate = nowDate instanceof Date && !Number.isNaN(nowDate.getTime());
          if (hasExplicitDate) {
            circadianClockOffsetMs = nowDate.getTime() - Date.now();
          } else {
            circadianClockOffsetMs = null;
          }
          const effectiveDate = hasExplicitDate ? nowDate : new Date();
          const state = get();
          if (!state.circadianEnabled || !state.isPlaying || state.alarmRinging) {
            return;
          }

          const resolution = resolveActiveCircadianSlot(
            effectiveDate,
            {
              enabled: state.circadianEnabled,
              slots: state.circadianSlots,
            },
            {
              lastAppliedSlotId: state.circadianLastAppliedSlotId,
              pausedSlotId: state.circadianPausedSlotId,
              fallbackCrossfadeMs: state.crossfadeMs,
            },
          );

          if (!resolution.activeSlot || !resolution.shouldTransition) {
            if (
              state.circadianPausedSlotId !== resolution.nextPausedSlotId ||
              state.circadianLastAppliedSlotId !== resolution.nextAppliedSlotId
            ) {
              set({
                circadianPausedSlotId: resolution.nextPausedSlotId,
                circadianLastAppliedSlotId: resolution.nextAppliedSlotId,
              });
            }
            return;
          }

          const activeSlot = resolution.activeSlot;

          const catalog = [
            ...state.stations,
            ...state.favoriteStations,
            ...state.customStations,
            ...buildFallbackStations(),
          ];
          const targetLower = activeSlot.stationId.trim().toLowerCase();
          const targetStation =
            catalog.find(
              (s) =>
                s.id.toLowerCase() === targetLower ||
                (s.slug && s.slug.toLowerCase() === targetLower) ||
                s.remoteId.toLowerCase() === targetLower,
            ) ?? null;

          if (!targetStation) {
            return;
          }
          if (state.lobbySafeLocked && targetStation.lobbySafe !== true) {
            return;
          }

          const targetOverlay = activeSlot.overlayLayers
            ? parseSoundscapeMix(serializeSoundscapeMix(activeSlot.overlayLayers))
            : [];

          circadianInternalApplyDepth += 1;
          try {
            set({
              circadianLastAppliedSlotId: activeSlot.id,
              circadianPausedSlotId: null,
            });
            await get().setOverlayLayers(targetOverlay);
            const currentState = get();
            const needsStationSwitch =
              currentState.activeStation?.id !== targetStation.id ||
              currentState.activeOfflinePackId !== null ||
              currentState.activeMixLayers.length > 0;
            if (needsStationSwitch) {
              await get().playStation(targetStation);
            }
          } finally {
            circadianInternalApplyDepth = Math.max(0, circadianInternalApplyDepth - 1);
          }
        },

        applyCircadianSlotNow: async (slotId: CircadianSlotId, nowDate?: Date): Promise<void> => {
          const state = get();
          const slots = sanitizeCircadianSlots(state.circadianSlots);
          const slot = slots.find((item) => item.id === slotId);
          if (!slot) {
            return;
          }

          const catalog = [
            ...state.stations,
            ...state.favoriteStations,
            ...state.customStations,
            ...buildFallbackStations(),
          ];
          const targetLower = slot.stationId.trim().toLowerCase();
          const targetStation =
            catalog.find(
              (s) =>
                s.id.toLowerCase() === targetLower ||
                (s.slug && s.slug.toLowerCase() === targetLower) ||
                s.remoteId.toLowerCase() === targetLower,
            ) ?? null;

          if (!targetStation) {
            return;
          }
          if (state.lobbySafeLocked && targetStation.lobbySafe !== true) {
            return;
          }

          const effectiveDate =
            nowDate instanceof Date && !Number.isNaN(nowDate.getTime()) ? nowDate : new Date();
          const currentActiveSlot = state.circadianEnabled
            ? getActiveCircadianSlot(effectiveDate, slots)
            : null;
          const nextPausedSlotId =
            state.circadianEnabled && currentActiveSlot && currentActiveSlot.id !== slot.id
              ? currentActiveSlot.id
              : null;

          const targetOverlay = slot.overlayLayers
            ? parseSoundscapeMix(serializeSoundscapeMix(slot.overlayLayers))
            : [];

          circadianInternalApplyDepth += 1;
          try {
            await get().setOverlayLayers(targetOverlay);
            await get().playStation(targetStation);
            set({
              isPlaying: true,
              circadianLastAppliedSlotId: slot.id,
              circadianPausedSlotId: nextPausedSlotId,
            });
          } finally {
            circadianInternalApplyDepth = Math.max(0, circadianInternalApplyDepth - 1);
          }
        },

        toggleWeatherAmbienceSync: async (fallbackCountryCode?: string | null): Promise<void> => {
          const currentlyEnabled = get().weatherAmbienceEnabled;
          if (currentlyEnabled) {
            weatherRefreshInFlight = null;
            getWebAudioEngine().stopOverlay?.();
            set({
              weatherAmbienceEnabled: false,
              weatherAmbienceInfo: null,
              weatherAmbienceLoading: false,
              weatherAmbienceStatus: 'idle',
              overlayLayers: [],
              profileUpdatedAtIso: new Date().toISOString(),
            });
            return;
          }

          set({
            weatherAmbienceEnabled: true,
            weatherAmbienceStatus:
              typeof navigator !== 'undefined' && navigator.onLine === false
                ? 'offline'
                : 'syncing',
            profileUpdatedAtIso: new Date().toISOString(),
          });
          await get().refreshWeatherAmbience(fallbackCountryCode);
        },

        refreshWeatherAmbience: async (
          fallbackCountryCode?: string | null,
        ): Promise<WeatherAmbienceRecommendation | null> => {
          if (!get().weatherAmbienceEnabled) {
            return null;
          }
          if (typeof navigator !== 'undefined' && navigator.onLine === false) {
            set({
              weatherAmbienceLoading: false,
              weatherAmbienceStatus: 'offline',
            });
            return null;
          }
          if (weatherRefreshInFlight) {
            return weatherRefreshInFlight;
          }

          const run = (async (): Promise<WeatherAmbienceRecommendation | null> => {
            set({ weatherAmbienceLoading: true, weatherAmbienceStatus: 'syncing' });
            try {
              const geoCoords = await requestCoarseGeolocationCoordinates();
              const fallbackCoords = resolveFallbackWeatherCoordinates(
                get().preferredCountryCode,
                fallbackCountryCode,
              );
              const coarse =
                geoCoords ?? roundCoarseCoordinates(fallbackCoords.lat, fallbackCoords.lon);

              const response = await fetch(
                `/api/weather?lat=${encodeURIComponent(String(coarse.lat))}&lon=${encodeURIComponent(String(coarse.lon))}`,
              );
              if (!response.ok) {
                set({
                  weatherAmbienceLoading: false,
                  weatherAmbienceStatus: 'error',
                });
                return null;
              }

              const json = (await response.json()) as unknown;
              const recommendation = parseWeatherApiRecommendation(json);
              if (!recommendation || !get().weatherAmbienceEnabled) {
                set({
                  weatherAmbienceLoading: false,
                  weatherAmbienceStatus: recommendation ? 'idle' : 'error',
                });
                return null;
              }

              await get().setOverlayLayers(recommendation.layers);
              set({
                weatherAmbienceInfo: recommendation,
                weatherAmbienceLoading: false,
                weatherAmbienceStatus: 'active',
              });
              return recommendation;
            } catch {
              set({
                weatherAmbienceLoading: false,
                weatherAmbienceStatus:
                  typeof navigator !== 'undefined' && navigator.onLine === false
                    ? 'offline'
                    : 'error',
              });
              return null;
            } finally {
              weatherRefreshInFlight = null;
            }
          })();

          weatherRefreshInFlight = run;
          return run;
        },

        setTeleportMood: (mood: TeleportAnyMood): void => {
          if (!isTeleportMood(mood) && !isTeleportRouletteMood(mood)) return;
          set({
            teleportMood: normalizeTeleportMood(mood),
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        setTeleportTunerSoundEnabled: (enabled: boolean): void => {
          set({
            teleportTunerSoundEnabled: Boolean(enabled),
            profileUpdatedAtIso: new Date().toISOString(),
          });
        },

        teleportStation: async (
          moodOverride?: TeleportAnyMood,
          candidatePoolOverride?: readonly Station[],
        ): Promise<Station | null> => {
          const state = get();
          const hasValidOverride =
            moodOverride !== undefined &&
            (isTeleportMood(moodOverride) || isTeleportRouletteMood(moodOverride));
          const mood: TeleportMood = hasValidOverride
            ? normalizeTeleportMood(moodOverride)
            : normalizeTeleportMood(state.teleportMood);

          const hiddenSet = new Set(state.hiddenOfflineIds);
          const sourceCandidates: readonly Station[] =
            candidatePoolOverride && candidatePoolOverride.length > 0
              ? candidatePoolOverride
              : state.stations.length > 0
                ? [...state.stations, ...state.customStations, ...state.favoriteStations]
                : buildFallbackStations();

          const isOffline =
            typeof navigator !== 'undefined' && navigator.onLine === false;

          const dedupedPool: Station[] = [];
          const seenIds = new Set<string>();
          for (const station of sourceCandidates) {
            if (!station || seenIds.has(station.id) || hiddenSet.has(station.id)) continue;
            if (
              !isAdFreeCuratedStation(station, {
                lobbySafeOnly: state.lobbySafeLocked,
                allowSoundscapes: true,
              })
            ) {
              continue;
            }
            if (isOffline && station.providerId !== 'soundscape') continue;
            seenIds.add(station.id);
            dedupedPool.push(station);
          }

          if (dedupedPool.length === 0) {
            return null;
          }

          const excludeIds: string[] = [];
          if (state.activeStation?.id) {
            excludeIds.push(state.activeStation.id);
          }
          for (const histId of state.teleportHistoryIds) {
            if (!excludeIds.includes(histId)) {
              excludeIds.push(histId);
            }
          }

          const nextStation = pickTeleportRouletteStation(dedupedPool, mood, {
            excludeIds,
            lobbySafeOnly: state.lobbySafeLocked,
            allowSoundscapes: true,
            allowMoodFallback: true,
          });
          if (!nextStation) {
            return null;
          }

          const chosenId = nextStation.id;
          set((prev) => ({
            teleportHistoryIds: [
              chosenId,
              ...prev.teleportHistoryIds.filter((id) => id !== chosenId),
            ].slice(0, MAX_TELEPORT_HISTORY_IDS),
          }));

          if (get().teleportTunerSoundEnabled && !get().muted) {
            ensureEngineBinding();
            getWebAudioEngine().playAnalogTunerBurst?.(260);
          }

          await get().playStation(nextStation);
          return nextStation;
        },

        fetchStationFeedback: async (stationIds: readonly string[]) => {
          const uniqueIds = Array.from(new Set(stationIds.filter(Boolean))).slice(0, 120);
          if (uniqueIds.length === 0) return;
          try {
            const res = await fetch(
              `/api/stations/feedback?ids=${encodeURIComponent(uniqueIds.join(','))}`,
              { cache: 'no-store' },
            );
            if (!res.ok) return;
            const data = (await res.json()) as {
              summaries?: Record<string, StationFeedbackSummary>;
              hiddenIds?: string[];
            };
            const summaries = data.summaries ?? {};
            const hiddenSet = new Set(data.hiddenIds ?? []);
            set((prev) => {
              const nextFeedback = { ...prev.stationFeedback, ...summaries };
              const hasHidden =
                hiddenSet.size > 0 && prev.stations.some((s) => hiddenSet.has(s.id));
              return hasHidden
                ? {
                    stationFeedback: nextFeedback,
                    stations: prev.stations.filter((s) => !hiddenSet.has(s.id)),
                  }
                : { stationFeedback: nextFeedback };
            });
          } catch {
            // Network errors should not disrupt playback or browsing.
          }
        },

        voteStation: async (
          stationId: string,
          vote: StationVote,
          reason: BrokenReportReason | null = null,
        ) => {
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
            if (prevSummary.userVote !== 'dislike') {
              nextSummary.dislikes += 1;
            }
            if (prevSummary.userVote === 'like') {
              nextSummary.likes = Math.max(0, prevSummary.likes - 1);
            }
            nextSummary.userVote = 'dislike';
            if (reason) nextSummary.userReason = reason;
          }

          set((prev) => {
            const shouldAwardXp =
              nextSummary.userVote !== null && prevSummary.userVote !== nextSummary.userVote;
            const xpRes = shouldAwardXp
              ? recordCommunityFeedbackXp(prev.listeningPassport)
              : { stats: prev.listeningPassport, awardedXp: 0 };
            return {
              stationFeedback: { ...prev.stationFeedback, [stationId]: nextSummary },
              listeningPassport: xpRes.stats,
            };
          });

          try {
            const res = await fetch('/api/stations/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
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
            // Keep optimistic state if offline.
          }
        },

        reportStationBroken: async (
          station: Station,
          reason: BrokenReportReason | null = null,
        ) => {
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

          set((prev) => {
            const xpRes = !prevSummary.userReportedBroken
              ? recordCommunityFeedbackXp(prev.listeningPassport)
              : { stats: prev.listeningPassport, awardedXp: 0 };
            return {
              locallyHiddenStationIds: prev.locallyHiddenStationIds.includes(stationId)
                ? prev.locallyHiddenStationIds
                : [...prev.locallyHiddenStationIds, stationId],
              stationFeedback: { ...prev.stationFeedback, [stationId]: optimistic },
              brokenUndoToast: {
                stationId,
                stationName: station.name,
                expiresAtMs: Date.now() + 5000,
              },
              streamErrorPrompt:
                prev.streamErrorPrompt?.stationId === stationId ? null : prev.streamErrorPrompt,
              listeningPassport: xpRes.stats,
            };
          });

          try {
            const res = await fetch('/api/stations/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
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
                set((prev) => ({
                  locallyHiddenStationIds: prev.locallyHiddenStationIds.filter(
                    (id) => id !== stationId,
                  ),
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
            // Keep local hide if offline.
          }
        },

        undoReportStationBroken: async (stationId: string) => {
          set((prev) => ({
            locallyHiddenStationIds: prev.locallyHiddenStationIds.filter((id) => id !== stationId),
            brokenUndoToast:
              prev.brokenUndoToast?.stationId === stationId ? null : prev.brokenUndoToast,
          }));
          try {
            const res = await fetch('/api/stations/feedback', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                action: 'report_broken',
                stationId,
                broken: false,
              }),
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

        dismissStreamErrorPrompt: () => {
          set({ streamErrorPrompt: null });
        },

        dismissBrokenUndoToast: () => {
          set({ brokenUndoToast: null });
        },

        dismissFeedbackErrorToast: () => {
          set({ feedbackErrorToast: null });
        },
      };
    },
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => getSafeStorage()),
      partialize: (state) => ({
        likedSongs: state.likedSongs,
        locallyHiddenStationIds: state.locallyHiddenStationIds,
        recentlyPlayed: state.recentlyPlayed.slice(0, MAX_RECENTLY_PLAYED_ENTRIES),
        pinnedStationIds: state.pinnedStationIds,
        favoriteStations: state.favoriteStations,
        customStations: state.customStations,
        overlayVolume: state.overlayVolume,
        pinnedStationTimestamps: state.pinnedStationTimestamps,
        deletedStationIds: state.deletedStationIds,
        deletedSongKeys: state.deletedSongKeys,
        profileUpdatedAtIso: state.profileUpdatedAtIso,
        volume: state.volume,
        muted: state.muted,
        stationVolumeOffsets: state.stationVolumeOffsets,
        crossfadeMs: state.crossfadeMs,
        strictAdFreeOnly: state.strictAdFreeOnly,
        adShieldMode: state.adShieldMode,
        activeEqPresetId: state.activeEqPresetId,
        eqBands: state.eqBands,
        headphoneCrossfeed: state.headphoneCrossfeed,
        crossfeedPreset: state.crossfeedPreset,
        tubeWarmth: state.tubeWarmth,
        warmthMode: state.warmthMode,
        blockedAdsCount: state.blockedAdsCount,
        preferredCountryCode: state.preferredCountryCode,
        offlineShuffle: state.offlineShuffle,
        offlineRepeatMode: state.offlineRepeatMode,
        ambassadorCode: state.ambassadorCode,
        hostRefCode: state.hostRefCode,
        lastStayName: state.lastStayName,
        sleepSessionCompleted: state.sleepSessionCompleted,
        activeMixLayers: state.activeMixLayers,
        activeMixName: state.activeMixName,
        listeningPassport: state.listeningPassport,
        passportCompetition: state.passportCompetition,
        pomodoroAutoFocusAmbience: state.pomodoroAutoFocusAmbience,
        pomodoroChimeEnabled: state.pomodoroChimeEnabled,
        pomodoroFocusLayers: state.pomodoroFocusLayers,
        wakeAlarm: state.wakeAlarm,
        circadianEnabled: state.circadianEnabled,
        circadianSlots: state.circadianSlots,
        weatherAmbienceEnabled: state.weatherAmbienceEnabled,
        teleportMood: state.teleportMood,
        teleportTunerSoundEnabled: state.teleportTunerSoundEnabled,
      }),
      merge: (persistedState, currentState) => {
        const persistedRaw = persistedState as Partial<WebPlayerState> | undefined;
        const merged = {
          ...currentState,
          ...persistedRaw,
        };
        const resolvedCrossfeedPreset = resolveCrossfeedPreset(
          persistedRaw?.crossfeedPreset,
          persistedRaw?.headphoneCrossfeed,
        );
        const resolvedWarmthMode = resolveWarmthMode(
          persistedRaw?.warmthMode,
          persistedRaw?.tubeWarmth,
        );
        return {
          ...merged,
          stationVolumeOffsets: sanitizeStationGainMemoryMap(merged.stationVolumeOffsets),
          crossfadeMs:
            typeof merged.crossfadeMs === 'number' && Number.isFinite(merged.crossfadeMs)
              ? clampCrossfadeMs(merged.crossfadeMs)
              : 1000,
          wakeAlarm: sanitizeWakeAlarmConfig(merged.wakeAlarm),
          crossfeedPreset: resolvedCrossfeedPreset,
          headphoneCrossfeed: resolvedCrossfeedPreset !== 'off',
          warmthMode: resolvedWarmthMode,
          tubeWarmth: resolvedWarmthMode !== 'off',
          circadianEnabled:
            typeof merged.circadianEnabled === 'boolean' ? merged.circadianEnabled : false,
          circadianSlots: sanitizeCircadianSlots(merged.circadianSlots),
          circadianPausedSlotId: null,
          circadianLastAppliedSlotId: null,
          weatherAmbienceEnabled:
            typeof merged.weatherAmbienceEnabled === 'boolean'
              ? merged.weatherAmbienceEnabled
              : false,
          weatherAmbienceInfo: null,
          weatherAmbienceLoading: false,
          weatherAmbienceStatus: 'idle',
          teleportMood: isTeleportMood(merged.teleportMood) ? merged.teleportMood : 'surprise',
          teleportTunerSoundEnabled:
            typeof merged.teleportTunerSoundEnabled === 'boolean'
              ? merged.teleportTunerSoundEnabled
              : true,
          teleportHistoryIds: [],
        };
      },
      onRehydrateStorage: () => (rehydratedState) => {
        if (!rehydratedState) return;
        const engine = getWebAudioEngine();
        engine.setCrossfeedPreset?.(rehydratedState.crossfeedPreset);
        engine.setWarmthMode?.(rehydratedState.warmthMode);
      },
    },
  ),
);
