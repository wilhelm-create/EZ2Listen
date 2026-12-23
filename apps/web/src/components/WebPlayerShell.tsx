'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import type {
  ArtistDiscoveryMatch,
  CuratedMixRecipe,
  EqBandGain,
  NowPlayingTrack,
  PassportChallengeSnapshot,
  SoundscapeId,
  Station,
  TeleportMood,
} from '@ez2listen/core';
import {
  BUILTIN_EQ_PRESETS,
  SOUNDSCAPE_CONFIGS,
  TELEPORT_MOODS,
  computePassportCompetitionProfile,
  decodePassportChallenge,
  formatOfflineDuration,
  formatPomodoroCountdown,
  getActiveCircadianSlot,
  getActiveShowcaseBadgeId,
  getSoundscapeStations,
  getWeatherCategoryEmoji,
  parseCircadianDeepLink,
  parseMixRecipeParams,
  parsePomodoroParam,
  parseTeleportDeepLink,
  parseWorldMapDeepLink,
} from '@ez2listen/core';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  CloudSun,
  Gift,
  Globe,
  Heart,
  Layers,
  LayoutGrid,
  Loader2,
  Maximize2,
  Pause,
  PictureInPicture2,
  Pin,
  Plane,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Search,
  Share2,
  ShieldCheck,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Smartphone,
  Sparkles,
  Timer,
  User,
  Volume2,
  VolumeX,
  Waves,
  WifiOff,
  X,
} from 'lucide-react';
import {
  parseAlarmDeepLink,
  parseBedsideFlag,
  parseCountryParam,
  parseExtendedWelcomePreset,
  parseInstallFlag,
  parseSoundscapeMix,
  parseSoundscapeParam,
  sanitizeAffiliateParam,
  serializeSoundscapeMix,
  useWebPlayerStore,
  type ExtendedWelcomePreset,
} from '../lib/web-store';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';
import { useOfflinePacksCopy } from '../lib/offline-packs-copy';
import { useGoogleDriveSync } from '../lib/use-google-drive-sync';
import { getCategoryById, type CategoryId } from '../lib/categories';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { formatTemplate } from '../lib/i18n/locales';
import { getShellUiCopy } from '../lib/i18n/shell-ui-copy';
import { getListenTogetherCopy } from '../lib/listen-together-copy';
import type { BuiltinEqPresetId } from '../lib/i18n/types';
import {
  detectCountryFromBrowserSignals,
  normalizeCountryCode,
} from '../lib/countries';
import { sanitizeStayName } from '../lib/stay-params';
import { StationBrowser } from './StationBrowser';
import { StationFeedbackBar } from './StationFeedbackBar';
import { AudiophileDspControls } from './AudiophileDspControls';
import { LikedSongsDrawer } from './LikedSongsDrawer';
import { RecentlyPlayedDrawer } from './RecentlyPlayedDrawer';
import { TravelPacksDrawer } from './TravelPacksDrawer';
import { WebShareModal } from './WebShareModal';
import { InstallAppModal, useInstallPwa } from './InstallAppModal';
import { AccountSyncModal } from './AccountSyncModal';
import { HostReferralModal } from './HostReferralModal';
import { MixBuilderModal } from './MixBuilderModal';
import { MusicVisualizerOverlay } from './MusicVisualizerOverlay';
import { CosmicGameLaunchButton, isCosmicGameDeepLink } from './cosmic-runner/CosmicGameLaunchButton';
import {
  ListeningPassportModal,
  ListeningPassportSection,
} from './ListeningPassportModal';
import { GeneratedSoundStudioSection } from './GeneratedSoundStudioSection';
import { PomodoroTimerModal } from './PomodoroTimerModal';
import { WakeUpAlarmModal, WakeUpAlarmRingingBanner } from './WakeUpAlarmModal';
import {
  BedsideClockOverlay,
  computeNextSleepExtensionMinutes,
} from './BedsideClockOverlay';
import { CircadianScheduleModal } from './CircadianScheduleModal';
import { WorldRadioMapModal, getWorldMapCopy } from './WorldRadioMapModal';
import { SiteBrandFooter } from './SiteBrandFooter';
import { BrandLogo } from './BrandLogo';
import { WebCommandPalette } from './WebCommandPalette';
import {
  getCommandPaletteCopy,
  type CommandPaletteQuickAction,
} from '../lib/command-palette';
import {
  openDocumentPipMiniPlayer,
  type DocumentPipSessionHandle,
} from '../lib/document-pip';
import {
  buildAdaptiveGlassCssVars,
  computeAdaptiveGlassTint,
  sampleArtworkDominantColor,
  type AdaptiveGlassCssVars,
} from '../lib/adaptive-glass-tint';
import { ShellToolsSheet } from './ShellToolsSheet';

export type ShellSectionId = 'genres' | 'passport' | 'studio';

export interface WebPlayerShellProps {
  initialStations: Station[];
  initialStayName?: string | null;
  initialPreset?: ExtendedWelcomePreset | null;
  initialDetectedCountryCode?: string | null;
  initialLocalStations?: Station[];
  initialStationParam?: string | null;
  initialMixParam?: string | null;
  initialOverlayParam?: string | null;
  initialCategoryId?: CategoryId | null;
  initialCountryParam?: string | null;
  initialSoundscapeParam?: SoundscapeId | null;
  initialPomodoroParam?: string | null;
  initialInstallOpen?: boolean;
  initialBedsideOpen?: boolean;
  initialWorldMapOpen?: boolean;
  initialWorldMapHubId?: string | null;
  initialAmbassadorCode?: string | null;
  initialHostRef?: string | null;
  initialSharedStation?: Station | null;
  initialSharedNowPlaying?: NowPlayingTrack | null;
  initialTogetherMode?: boolean;
  beforeFooter?: React.ReactNode;
}

export type ArtistSearchMatch = ArtistDiscoveryMatch & { directStationCount: number };

interface CachedRemoteDiscovery {
  stations: Station[];
  artistMatch: ArtistSearchMatch | null;
}

const SLEEP_TIMER_DURATIONS: readonly (number | null)[] = [null, 15, 30, 45, 60, 90];

const GENRE_SECTION_EXCLUDED_CATEGORIES: readonly CategoryId[] = [
  'sleep-rain',
  'travel-flight',
  'local-radio',
];

const AMBIENCE_OVERLAY_QUICK_PILLS: readonly {
  id: SoundscapeId;
  label: string;
  defaultGain: number;
}[] = [
  { id: 'soft-rain', label: '+ Rain', defaultGain: 75 },
  { id: 'vinyl-crackle', label: '+ Vinyl', defaultGain: 65 },
  { id: 'cozy-bistro', label: '+ Café', defaultGain: 70 },
  { id: 'binaural-40hz', label: '+ 40Hz', defaultGain: 60 },
  { id: 'gen-eno-ambient', label: '+ Eno Pad', defaultGain: 70 },
] as const;

function formatFreq(hz: number): string {
  return hz >= 1000 ? `${hz / 1000}k` : `${hz}`;
}

function formatRemainingSleep(endsAtMs: number | null, nowMs: number): string | null {
  if (!endsAtMs) return null;
  const remainingSec = Math.max(0, Math.ceil((endsAtMs - nowMs) / 1000));
  if (remainingSec <= 0) return null;
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function presetToCategory(preset: ExtendedWelcomePreset | null | undefined): CategoryId | null {
  switch (preset) {
    case 'sleep':
    case 'lobby-safe':
      return 'sleep-rain';
    case 'chill':
      return 'chill-lofi';
    case 'jazz':
      return 'jazz-lounge';
    case 'classical':
      return 'classical-piano';
    default:
      return null;
  }
}

function useSleepCountdown(sleepEndsAtMs: number | null): string | null {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!sleepEndsAtMs) return;
    setNowMs(Date.now());
    const tick = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(tick);
  }, [sleepEndsAtMs]);

  return useMemo(
    () => formatRemainingSleep(sleepEndsAtMs, nowMs),
    [sleepEndsAtMs, nowMs],
  );
}

function SleepTimerCountdownBadge({
  sleepEndsAtMs,
}: {
  sleepEndsAtMs: number | null;
}): React.ReactElement | null {
  const sleepCountdown = useSleepCountdown(sleepEndsAtMs);

  if (!sleepCountdown) return null;
  return (
    <span
      aria-live="polite"
      className="rounded-full bg-[#3b6df6]/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300"
    >
      {sleepCountdown}
    </span>
  );
}

function SleepTimerDockChip({
  sleepEndsAtMs,
  ariaLabel,
  onClick,
}: {
  sleepEndsAtMs: number | null;
  ariaLabel: string;
  onClick: () => void;
}): React.ReactElement | null {
  const sleepCountdown = useSleepCountdown(sleepEndsAtMs);

  if (!sleepCountdown) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-testid="dock-sleep-timer-chip"
      className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-[#3b6df6]/30 bg-[#3b6df6]/12 px-2.5 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-[#3b6df6]/20 md:min-h-[40px] dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300"
    >
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span className="font-mono font-bold">{sleepCountdown}</span>
    </button>
  );
}

function OfflineProgressBar({
  seekAria,
  onSeek,
}: {
  seekAria: string;
  onSeek: (sec: number) => void;
}): React.ReactElement {
  const { offlineCurrentTimeSec, offlineDurationSec } = useWebPlayerStore(
    useShallow((s) => ({
      offlineCurrentTimeSec: s.offlineCurrentTimeSec,
      offlineDurationSec: s.offlineDurationSec,
    })),
  );

  return (
    <div className="flex items-center gap-2.5 px-1">
      <span className="w-10 text-right font-mono text-[11px] text-slate-500 dark:text-slate-400">
        {formatOfflineDuration(offlineCurrentTimeSec)}
      </span>
      <input
        type="range"
        min={0}
        max={Math.max(1, Math.floor(offlineDurationSec))}
        step={1}
        value={Math.min(
          Math.floor(offlineCurrentTimeSec),
          Math.max(1, Math.floor(offlineDurationSec)),
        )}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-label={seekAria}
        className="h-6 flex-1 cursor-pointer accent-[#3b6df6]"
      />
      <span className="w-10 font-mono text-[11px] text-slate-500 dark:text-slate-400">
        {formatOfflineDuration(offlineDurationSec)}
      </span>
    </div>
  );
}

function PomodoroCountdownText(): React.ReactElement {
  const remainingSeconds = useWebPlayerStore((s) => s.pomodoro.remainingSeconds);
  return <>{formatPomodoroCountdown(remainingSeconds)}</>;
}

function ConnectedTravelPacksDrawer(
  props: Omit<React.ComponentProps<typeof TravelPacksDrawer>, 'downloadProgressByPackId'>,
): React.ReactElement {
  const downloadProgressByPackId = useWebPlayerStore((s) => s.downloadProgressByPackId);
  return <TravelPacksDrawer {...props} downloadProgressByPackId={downloadProgressByPackId} />;
}

function ConnectedPomodoroPanel(
  props: Omit<
    React.ComponentProps<typeof PomodoroTimerModal>,
    'pomodoro' | 'focusLayers' | 'onSelectFocusLayers'
  >,
): React.ReactElement {
  const pomodoro = useWebPlayerStore((s) => s.pomodoro);
  const focusLayers = useWebPlayerStore((s) => s.pomodoroFocusLayers);
  const setPomodoroFocusLayers = useWebPlayerStore((s) => s.setPomodoroFocusLayers);
  return (
    <PomodoroTimerModal
      {...props}
      pomodoro={pomodoro}
      focusLayers={focusLayers}
      onSelectFocusLayers={setPomodoroFocusLayers}
    />
  );
}

export function WebPlayerShell({
  initialStations,
  initialStayName = null,
  initialPreset = null,
  initialDetectedCountryCode = null,
  initialLocalStations = [],
  initialStationParam = null,
  initialMixParam = null,
  initialOverlayParam = null,
  initialCategoryId = null,
  initialCountryParam = null,
  initialSoundscapeParam = null,
  initialPomodoroParam = null,
  initialInstallOpen = false,
  initialBedsideOpen = false,
  initialWorldMapOpen = false,
  initialWorldMapHubId = null,
  initialAmbassadorCode = null,
  initialHostRef = null,
  initialSharedStation = null,
  initialSharedNowPlaying = null,
  initialTogetherMode = false,
  beforeFooter,
}: WebPlayerShellProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const isRo = locale === 'ro';
  const listenTogetherCopy = useMemo(() => getListenTogetherCopy(locale), [locale]);
  const offlineCopy = useOfflinePacksCopy();
  const {
    stations: storeStations,
    hiddenOfflineIds,
    loadingStations,
    activeStation,
    nowPlaying,
    isPlaying,
    isBuffering,
    autoplayBlocked,
    dspActive,
    blockedAdsCount,
    likedSongs,
    recentlyPlayed,
    pinnedStationIds,
    favoriteStations,
    volume,
    muted,
    stationVolumeOffsets,
    crossfadeMs,
    activeEqPresetId,
    eqBands,
    crossfeedPreset,
    warmthMode,
    sleepTimerMinutes,
    sleepEndsAtMs,
    previewingKey,
    preferredCountryCode,
    downloadedPacks,
    activeOfflinePackId,
    activeOfflineTrackIndex,
    offlineShuffle,
    offlineRepeatMode,
    offlineStorageBytes,
    activeMixLayers,
    activeMixName,
    customStations,
    overlayLayers,
    overlayVolume,
    lobbySafeLocked,
    ambassadorCode,
    sleepSessionCompleted,
    listeningPassport,
    passportCompetition,
    pomodoroIsActive,
    pomodoroIsRunning,
    pomodoroPhase,
    pomodoroAutoFocusAmbience,
    pomodoroChimeEnabled,
    wakeAlarm,
    alarmRinging,
    alarmSnoozedUntilMs,
    alarmFallbackActive,
    circadianEnabled,
    circadianSlots,
    circadianPausedSlotId,
    weatherAmbienceEnabled,
    weatherAmbienceInfo,
    weatherAmbienceLoading,
    weatherAmbienceStatus,
    teleportMood,
    teleportTunerSoundEnabled,
    loadStations,
    playStation,
    playAdjacentStation,
    togglePlayPause,
    toggleLikeSong,
    clearRecentlyPlayed,
    togglePinStation,
    setVolume,
    toggleMute,
    setStationVolumeOffset,
    resetStationVolumeOffset,
    setCrossfadeMs,
    setPreferredCountryCode,
    setEqPreset,
    setEqBandGain,
    setCrossfeedPreset,
    setWarmthMode,
    setSleepTimer,
    playPreviewTrack,
    stopPreviewTrack,
    refreshNowPlaying,
    initOfflinePacks,
    downloadOfflinePack,
    cancelOfflineDownload,
    deleteOfflinePack,
    playOfflinePackTrack,
    playAdjacentOfflineTrack,
    seekOfflineTrack,
    toggleOfflineShuffle,
    cycleOfflineRepeatMode,
    setLobbySafeLocked,
    setAmbassadorCode,
    setHostRefCode,
    setLastStayName,
    dismissSleepSessionCompleted,
    playSoundscapeMix,
    updateMixLayerVolumes,
    stopSoundscapeMix,
    addCustomStations,
    removeCustomStation,
    setOverlayLayers,
    toggleOverlayLayer,
    clearOverlay,
    setOverlayVolume,
    recordPassportListeningMinute,
    resetListeningPassport,
    setPassportCompetition,
    startPomodoro,
    pausePomodoro,
    resumePomodoro,
    resetPomodoro,
    skipPomodoroPhase,
    setPomodoroPreset,
    tickPomodoro,
    setPomodoroAutoFocusAmbience,
    setPomodoroChimeEnabled,
    updateWakeAlarm,
    checkWakeAlarmTick,
    triggerWakeAlarmNow,
    snoozeWakeAlarm,
    dismissWakeAlarm,
    setCircadianEnabled,
    updateCircadianSlot,
    resetCircadianDefaults,
    checkCircadianScheduleTick,
    applyCircadianSlotNow,
    toggleWeatherAmbienceSync,
    refreshWeatherAmbience,
    setTeleportMood,
    setTeleportTunerSoundEnabled,
    teleportStation,
    stationFeedback,
    locallyHiddenStationIds,
    brokenUndoToast,
    streamErrorPrompt,
    feedbackErrorToast,
    fetchStationFeedback,
    voteStation,
    reportStationBroken,
    undoReportStationBroken,
    dismissStreamErrorPrompt,
    dismissBrokenUndoToast,
    dismissFeedbackErrorToast,
  } = useWebPlayerStore(
    useShallow((s) => ({
      stations: s.stations,
      hiddenOfflineIds: s.hiddenOfflineIds,
      loadingStations: s.loadingStations,
      activeStation: s.activeStation,
      nowPlaying: s.nowPlaying,
      isPlaying: s.isPlaying,
      isBuffering: s.isBuffering,
      autoplayBlocked: s.autoplayBlocked,
      dspActive: s.dspActive,
      blockedAdsCount: s.blockedAdsCount,
      likedSongs: s.likedSongs,
      recentlyPlayed: s.recentlyPlayed,
      pinnedStationIds: s.pinnedStationIds,
      favoriteStations: s.favoriteStations,
      volume: s.volume,
      muted: s.muted,
      stationVolumeOffsets: s.stationVolumeOffsets,
      crossfadeMs: s.crossfadeMs,
      activeEqPresetId: s.activeEqPresetId,
      eqBands: s.eqBands,
      crossfeedPreset: s.crossfeedPreset,
      warmthMode: s.warmthMode,
      sleepTimerMinutes: s.sleepTimerMinutes,
      sleepEndsAtMs: s.sleepEndsAtMs,
      previewingKey: s.previewingKey,
      preferredCountryCode: s.preferredCountryCode,
      downloadedPacks: s.downloadedPacks,
      activeOfflinePackId: s.activeOfflinePackId,
      activeOfflineTrackIndex: s.activeOfflineTrackIndex,
      offlineShuffle: s.offlineShuffle,
      offlineRepeatMode: s.offlineRepeatMode,
      offlineStorageBytes: s.offlineStorageBytes,
      activeMixLayers: s.activeMixLayers,
      activeMixName: s.activeMixName,
      customStations: s.customStations,
      overlayLayers: s.overlayLayers,
      overlayVolume: s.overlayVolume,
      lobbySafeLocked: s.lobbySafeLocked,
      ambassadorCode: s.ambassadorCode,
      sleepSessionCompleted: s.sleepSessionCompleted,
      listeningPassport: s.listeningPassport,
      passportCompetition: s.passportCompetition,
      pomodoroIsActive: s.pomodoro.isActive,
      pomodoroIsRunning: s.pomodoro.isRunning,
      pomodoroPhase: s.pomodoro.phase,
      pomodoroAutoFocusAmbience: s.pomodoroAutoFocusAmbience,
      pomodoroChimeEnabled: s.pomodoroChimeEnabled,
      wakeAlarm: s.wakeAlarm,
      alarmRinging: s.alarmRinging,
      alarmSnoozedUntilMs: s.alarmSnoozedUntilMs,
      alarmFallbackActive: s.alarmFallbackActive,
      circadianEnabled: s.circadianEnabled,
      circadianSlots: s.circadianSlots,
      circadianPausedSlotId: s.circadianPausedSlotId,
      weatherAmbienceEnabled: s.weatherAmbienceEnabled,
      weatherAmbienceInfo: s.weatherAmbienceInfo,
      weatherAmbienceLoading: s.weatherAmbienceLoading,
      weatherAmbienceStatus: s.weatherAmbienceStatus,
      teleportMood: s.teleportMood,
      teleportTunerSoundEnabled: s.teleportTunerSoundEnabled,
      loadStations: s.loadStations,
      playStation: s.playStation,
      playAdjacentStation: s.playAdjacentStation,
      togglePlayPause: s.togglePlayPause,
      toggleLikeSong: s.toggleLikeSong,
      clearRecentlyPlayed: s.clearRecentlyPlayed,
      togglePinStation: s.togglePinStation,
      setVolume: s.setVolume,
      toggleMute: s.toggleMute,
      setStationVolumeOffset: s.setStationVolumeOffset,
      resetStationVolumeOffset: s.resetStationVolumeOffset,
      setCrossfadeMs: s.setCrossfadeMs,
      setPreferredCountryCode: s.setPreferredCountryCode,
      setEqPreset: s.setEqPreset,
      setEqBandGain: s.setEqBandGain,
      setCrossfeedPreset: s.setCrossfeedPreset,
      setWarmthMode: s.setWarmthMode,
      setSleepTimer: s.setSleepTimer,
      playPreviewTrack: s.playPreviewTrack,
      stopPreviewTrack: s.stopPreviewTrack,
      refreshNowPlaying: s.refreshNowPlaying,
      initOfflinePacks: s.initOfflinePacks,
      downloadOfflinePack: s.downloadOfflinePack,
      cancelOfflineDownload: s.cancelOfflineDownload,
      deleteOfflinePack: s.deleteOfflinePack,
      playOfflinePackTrack: s.playOfflinePackTrack,
      playAdjacentOfflineTrack: s.playAdjacentOfflineTrack,
      seekOfflineTrack: s.seekOfflineTrack,
      toggleOfflineShuffle: s.toggleOfflineShuffle,
      cycleOfflineRepeatMode: s.cycleOfflineRepeatMode,
      setLobbySafeLocked: s.setLobbySafeLocked,
      setAmbassadorCode: s.setAmbassadorCode,
      setHostRefCode: s.setHostRefCode,
      setLastStayName: s.setLastStayName,
      dismissSleepSessionCompleted: s.dismissSleepSessionCompleted,
      playSoundscapeMix: s.playSoundscapeMix,
      updateMixLayerVolumes: s.updateMixLayerVolumes,
      stopSoundscapeMix: s.stopSoundscapeMix,
      addCustomStations: s.addCustomStations,
      removeCustomStation: s.removeCustomStation,
      setOverlayLayers: s.setOverlayLayers,
      toggleOverlayLayer: s.toggleOverlayLayer,
      clearOverlay: s.clearOverlay,
      setOverlayVolume: s.setOverlayVolume,
      recordPassportListeningMinute: s.recordPassportListeningMinute,
      resetListeningPassport: s.resetListeningPassport,
      setPassportCompetition: s.setPassportCompetition,
      startPomodoro: s.startPomodoro,
      pausePomodoro: s.pausePomodoro,
      resumePomodoro: s.resumePomodoro,
      resetPomodoro: s.resetPomodoro,
      skipPomodoroPhase: s.skipPomodoroPhase,
      setPomodoroPreset: s.setPomodoroPreset,
      tickPomodoro: s.tickPomodoro,
      setPomodoroAutoFocusAmbience: s.setPomodoroAutoFocusAmbience,
      setPomodoroChimeEnabled: s.setPomodoroChimeEnabled,
      updateWakeAlarm: s.updateWakeAlarm,
      checkWakeAlarmTick: s.checkWakeAlarmTick,
      triggerWakeAlarmNow: s.triggerWakeAlarmNow,
      snoozeWakeAlarm: s.snoozeWakeAlarm,
      dismissWakeAlarm: s.dismissWakeAlarm,
      setCircadianEnabled: s.setCircadianEnabled,
      updateCircadianSlot: s.updateCircadianSlot,
      resetCircadianDefaults: s.resetCircadianDefaults,
      checkCircadianScheduleTick: s.checkCircadianScheduleTick,
      applyCircadianSlotNow: s.applyCircadianSlotNow,
      toggleWeatherAmbienceSync: s.toggleWeatherAmbienceSync,
      refreshWeatherAmbience: s.refreshWeatherAmbience,
      setTeleportMood: s.setTeleportMood,
      setTeleportTunerSoundEnabled: s.setTeleportTunerSoundEnabled,
      teleportStation: s.teleportStation,
      stationFeedback: s.stationFeedback,
      locallyHiddenStationIds: s.locallyHiddenStationIds,
      brokenUndoToast: s.brokenUndoToast,
      streamErrorPrompt: s.streamErrorPrompt,
      feedbackErrorToast: s.feedbackErrorToast,
      fetchStationFeedback: s.fetchStationFeedback,
      voteStation: s.voteStation,
      reportStationBroken: s.reportStationBroken,
      undoReportStationBroken: s.undoReportStationBroken,
      dismissStreamErrorPrompt: s.dismissStreamErrorPrompt,
      dismissBrokenUndoToast: s.dismissBrokenUndoToast,
      dismissFeedbackErrorToast: s.dismissFeedbackErrorToast,
    })),
  );

  useEffect(() => {
    if (!brokenUndoToast) return;
    const delay = Math.max(500, brokenUndoToast.expiresAtMs - Date.now());
    const timer = window.setTimeout(() => {
      dismissBrokenUndoToast();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [brokenUndoToast, dismissBrokenUndoToast]);

  useEffect(() => {
    if (!feedbackErrorToast) return;
    const timer = window.setTimeout(() => {
      dismissFeedbackErrorToast();
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [feedbackErrorToast, dismissFeedbackErrorToast]);

  const [activePreset, setActivePreset] = useState<ExtendedWelcomePreset | null>(initialPreset);
  const isLobbySafeLocked = lobbySafeLocked || activePreset === 'lobby-safe';

  const [activeSection, setActiveSection] = useState<ShellSectionId>(() => {
    if (initialPreset === 'lobby-safe' || initialMixParam || initialSoundscapeParam) {
      return 'studio';
    }
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('passport_challenge')) return 'passport';
      const rawSection = sp.get('section')?.trim().toLowerCase();
      if (rawSection === 'passport' || rawSection === 'folklore') return 'passport';
      if (rawSection === 'studio') return 'studio';
    }
    return 'genres';
  });

  useEffect(() => {
    if (isLobbySafeLocked && activeSection !== 'studio') {
      setActiveSection('studio');
    }
  }, [isLobbySafeLocked, activeSection]);

  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | null>(() =>
    initialPreset === 'lobby-safe'
      ? 'sleep-rain'
      : initialCategoryId ?? presetToCategory(initialPreset),
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [stayName, setStayName] = useState<string | null>(sanitizeStayName(initialStayName));
  const [likedDrawerOpen, setLikedDrawerOpen] = useState(false);
  const [recentDrawerOpen, setRecentDrawerOpen] = useState(false);
  const [travelDrawerOpen, setTravelDrawerOpen] = useState(false);
  const [eqDrawerOpen, setEqDrawerOpen] = useState(false);
  const [mixModalOpen, setMixModalOpen] = useState(false);
  const [referralModalOpen, setReferralModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareModalStationOverride, setShareModalStationOverride] = useState<Station | null>(null);
  const [resolvedRemoteSharedStation, setResolvedRemoteSharedStation] = useState<Station | null>(
    initialSharedStation ?? null,
  );
  const [loadingSharedStation, setLoadingSharedStation] = useState(false);
  const [sharedStationNotFound, setSharedStationNotFound] = useState(false);
  const [togetherBannerDismissed, setTogetherBannerDismissed] = useState(false);
  const [togetherMode, setTogetherMode] = useState<boolean>(
    () => Boolean(initialTogetherMode || initialStationParam || initialSoundscapeParam),
  );
  const [installModalOpen, setInstallModalOpen] = useState(initialInstallOpen);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [passportModalOpen, setPassportModalOpen] = useState(false);
  const [incomingChallenge, setIncomingChallenge] = useState<PassportChallengeSnapshot | null>(null);
  const [incomingChallengeVerified, setIncomingChallengeVerified] = useState(false);

  const passportCompetitionProfile = useMemo(
    () => computePassportCompetitionProfile(listeningPassport),
    [listeningPassport],
  );
  const activeHeaderShieldId = useMemo(
    () => getActiveShowcaseBadgeId(passportCompetitionProfile),
    [passportCompetitionProfile],
  );
  const activeHeaderShieldTitle =
    activeHeaderShieldId === 'newcomer'
      ? dict.passportModal.competition.newcomerBadge.title
      : dict.passportModal.competition.badges[activeHeaderShieldId].title;
  const [pomodoroPanelOpen, setPomodoroPanelOpen] = useState(
    () => parsePomodoroParam(initialPomodoroParam) !== null,
  );
  const [alarmModalOpen, setAlarmModalOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return parseAlarmDeepLink(new URLSearchParams(window.location.search).get('alarm')).open;
  });
  const [circadianModalOpen, setCircadianModalOpen] = useState(false);
  const [worldMapOpen, setWorldMapOpen] = useState<boolean>(() => {
    if (initialWorldMapOpen) return true;
    if (typeof window === 'undefined') return false;
    const sp = new URLSearchParams(window.location.search);
    return parseWorldMapDeepLink(sp.get('worldMap') ?? sp.get('worldmap'), sp.get('hub')).open;
  });
  const [worldMapHubId, setWorldMapHubId] = useState<string | null>(() => {
    if (initialWorldMapHubId) return initialWorldMapHubId;
    if (typeof window === 'undefined') return null;
    const sp = new URLSearchParams(window.location.search);
    return parseWorldMapDeepLink(sp.get('worldMap') ?? sp.get('worldmap'), sp.get('hub')).hubId;
  });
  const [bedsideOpen, setBedsideOpen] = useState<boolean>(() => {
    if (initialBedsideOpen) return true;
    if (typeof window === 'undefined') return false;
    return parseBedsideFlag(new URLSearchParams(window.location.search).get('bedside'));
  });
  const [visualizerOpen, setVisualizerOpen] = useState(false);
  const [cosmicGameLaunchNonce, setCosmicGameLaunchNonce] = useState(0);
  const openCosmicGame = React.useCallback(() => {
    setVisualizerOpen(true);
    setCosmicGameLaunchNonce((n) => n + 1);
  }, []);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isCosmicGameDeepLink(window.location.search)) {
      openCosmicGame();
    }
  }, [openCosmicGame]);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [dockExpanded, setDockExpanded] = useState(false);
  const toolsTriggerRef = useRef<HTMLButtonElement | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const shellCopy = getShellUiCopy(locale);
  const dockPanelId = 'ez-dock-expanded-panel';
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [pipActive, setPipActive] = useState(false);
  const [pipNotice, setPipNotice] = useState<string | null>(null);
  const pipSessionRef = useRef<DocumentPipSessionHandle | null>(null);
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    if (typeof document === 'undefined') return false;
    return document.documentElement.classList.contains('dark');
  });
  const [adaptiveGlassVars, setAdaptiveGlassVars] = useState<AdaptiveGlassCssVars>(() =>
    buildAdaptiveGlassCssVars(
      computeAdaptiveGlassTint({
        mode: 'light',
      }),
    ),
  );
  const commandPaletteCopy = useMemo(() => getCommandPaletteCopy(locale), [locale]);

  const [pendingDeepLinkMix, setPendingDeepLinkMix] = useState<SoundscapeMixLayer[] | null>(() => {
    const parsed = parseSoundscapeMix(initialMixParam);
    return parsed.length > 0 ? parsed : null;
  });
  const [pendingDeepLinkStation, setPendingDeepLinkStation] = useState<string | null>(() => {
    if (initialSoundscapeParam) return `soundscape:${initialSoundscapeParam}`;
    return initialStationParam?.trim() || null;
  });
  const [pendingDeepLinkOverlay, setPendingDeepLinkOverlay] = useState<SoundscapeMixLayer[] | null>(
    () => {
      if (initialPreset === 'lobby-safe') return null;
      const parsed = parseSoundscapeMix(initialOverlayParam);
      return parsed.length > 0 ? parsed : null;
    },
  );
  const deepLinkOverlayAutoAppliedRef = useRef(false);
  const deepLinkStationAutoPlayRef = useRef<string | null>(null);
  const fetchedSharedStationIdRef = useRef<string | null>(null);
  const deepLinkPomodoroAppliedRef = useRef(false);
  const deepLinkAlarmAppliedRef = useRef(false);
  const deepLinkCircadianAppliedRef = useRef(false);
  const deepLinkTeleportAppliedRef = useRef(false);
  const deepLinkWorldMapAppliedRef = useRef(false);

  const {
    configured: googleConfigured,
    loadingSession,
    user: syncUser,
    syncStatus,
    lastSyncedAtIso,
    syncError,
    authError,
    clearAuthError,
    signIn,
    signOut,
    syncNow,
    exportBackupJson,
    importBackupJson,
  } = useGoogleDriveSync();
  const [circadianNowMs, setCircadianNowMs] = useState(() => Date.now());
  const [remoteStations, setRemoteStations] = useState<Station[]>([]);
  const [artistMatch, setArtistMatch] = useState<ArtistSearchMatch | null>(null);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const remoteCacheRef = useRef<Map<string, CachedRemoteDiscovery>>(new Map());

  const normalizedInitialCountry = normalizeCountryCode(initialDetectedCountryCode);
  const [detectedCountryCode, setDetectedCountryCode] = useState<string | null>(
    normalizedInitialCountry,
  );
  const activeCountryCode = preferredCountryCode ?? detectedCountryCode ?? 'US';

  const [localCountryStations, setLocalCountryStations] = useState<Station[]>(() =>
    normalizedInitialCountry &&
    (preferredCountryCode ?? normalizedInitialCountry) === normalizedInitialCountry &&
    initialLocalStations.length > 0
      ? initialLocalStations
      : [],
  );
  const [loadingLocalCountry, setLoadingLocalCountry] = useState(false);
  const localCountryCacheRef = useRef<Map<string, Station[]>>(
    normalizedInitialCountry && initialLocalStations.length > 0
      ? new Map([[normalizedInitialCountry, initialLocalStations]])
      : new Map(),
  );

  const {
    canNativeInstall,
    isStandalone,
    isIos,
    installedJustNow,
    triggerNativeInstall,
  } = useInstallPwa();

  const stations = useMemo(() => {
    const raw =
      storeStations.length > initialStations.length
        ? storeStations
        : initialStations.length > 0
          ? initialStations
          : storeStations;
    const hiddenSet = new Set(hiddenOfflineIds);
    return raw.filter((s) => {
      if (hiddenSet.has(s.id)) return false;
      if (isLobbySafeLocked && s.lobbySafe !== true) return false;
      return true;
    });
  }, [storeStations, initialStations, hiddenOfflineIds, isLobbySafeLocked]);

  const deepLinkStationMatch = useMemo(() => {
    if (!pendingDeepLinkStation) return null;
    const targetLower = pendingDeepLinkStation.trim().toLowerCase();
    const soundscapeCandidate = targetLower.includes(':') ? null : `soundscape:${targetLower}`;
    const matchesExactId = (s: Station): boolean => {
      const idLower = s.id.toLowerCase();
      return (
        idLower === targetLower ||
        (soundscapeCandidate !== null && idLower === soundscapeCandidate)
      );
    };
    const matchesFallback = (s: Station): boolean =>
      (s.slug !== undefined && s.slug.toLowerCase() === targetLower) ||
      s.remoteId.toLowerCase() === targetLower;

    const candidates = [
      ...(resolvedRemoteSharedStation ? [resolvedRemoteSharedStation] : []),
      ...stations,
      ...localCountryStations,
      ...remoteStations,
      ...favoriteStations,
      ...customStations,
      ...getSoundscapeStations(),
    ];
    const matched = candidates.find(matchesExactId) ?? candidates.find(matchesFallback) ?? null;
    if (matched && isLobbySafeLocked && matched.lobbySafe !== true) {
      return null;
    }
    return matched;
  }, [
    pendingDeepLinkStation,
    resolvedRemoteSharedStation,
    stations,
    localCountryStations,
    remoteStations,
    favoriteStations,
    customStations,
    isLobbySafeLocked,
  ]);

  // Sync URL deep-links (`?stay=`, `?preset=`, `?station=`, `?mix=`, `?cat=`, `?country=`, `?soundscape=`, `?install=`, `?amb=`, `?hostRef=`) on mount
  useEffect(() => {
    if (initialPreset === 'lobby-safe') {
      setLobbySafeLocked(true);
    }
    if (initialStayName) {
      setLastStayName(initialStayName);
    }
    if (initialAmbassadorCode) {
      setAmbassadorCode(initialAmbassadorCode);
    }
    if (initialHostRef) {
      setHostRefCode(initialHostRef);
    }
    if (initialCountryParam && initialPreset !== 'lobby-safe') {
      setPreferredCountryCode(initialCountryParam);
    }

    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);

    const stayFromUrl = sanitizeStayName(params.get('stay'));
    if (stayFromUrl) {
      setStayName(stayFromUrl);
      setLastStayName(stayFromUrl);
    }

    const presetFromUrl = parseExtendedWelcomePreset(params.get('preset'));
    if (presetFromUrl) {
      setActivePreset(presetFromUrl);
      if (presetFromUrl === 'lobby-safe') {
        setLobbySafeLocked(true);
        setSelectedCategoryId('sleep-rain');
      } else if (!initialPreset && !initialCategoryId) {
        setSelectedCategoryId(presetToCategory(presetFromUrl));
      }
    }

    if (presetFromUrl !== 'lobby-safe' && initialPreset !== 'lobby-safe') {
      const catParam = params.get('cat')?.trim();
      if (catParam) {
        const matchedCat = getCategoryById(catParam as CategoryId);
        if (matchedCat) {
          setSelectedCategoryId(matchedCat.id);
        }
      }

      const countryFromUrl = parseCountryParam(params.get('country'));
      if (countryFromUrl) {
        setPreferredCountryCode(countryFromUrl);
      }
    }

    const recipeFromUrl = parseMixRecipeParams(params);
    if (recipeFromUrl.mixLayers.length > 0) {
      setPendingDeepLinkMix(recipeFromUrl.mixLayers);
    }
    if (
      recipeFromUrl.overlayLayers.length > 0 &&
      presetFromUrl !== 'lobby-safe' &&
      initialPreset !== 'lobby-safe'
    ) {
      setPendingDeepLinkOverlay(recipeFromUrl.overlayLayers);
    }

    const soundscapeFromUrl = parseSoundscapeParam(params.get('soundscape'));
    if (soundscapeFromUrl) {
      setPendingDeepLinkStation(`soundscape:${soundscapeFromUrl}`);
    } else if (recipeFromUrl.stationId) {
      setPendingDeepLinkStation(recipeFromUrl.stationId);
    }

    if (parseInstallFlag(params.get('install'))) {
      setInstallModalOpen(true);
    }

    if (parseBedsideFlag(params.get('bedside'))) {
      setBedsideOpen(true);
    }

    if (!deepLinkWorldMapAppliedRef.current) {
      const parsedWorldMap = parseWorldMapDeepLink(
        params.get('worldMap') ?? params.get('worldmap'),
        params.get('hub'),
      );
      if (parsedWorldMap.open) {
        deepLinkWorldMapAppliedRef.current = true;
        setWorldMapOpen(true);
        if (parsedWorldMap.hubId) {
          setWorldMapHubId(parsedWorldMap.hubId);
        }
      }
    }

    if (!deepLinkAlarmAppliedRef.current) {
      const parsedAlarm = parseAlarmDeepLink(params.get('alarm'));
      if (parsedAlarm.open) {
        deepLinkAlarmAppliedRef.current = true;
        setAlarmModalOpen(true);
        if (parsedAlarm.timeHHMM) {
          updateWakeAlarm({ timeHHMM: parsedAlarm.timeHHMM, enabled: true });
        }
      }
    }

    if (!deepLinkCircadianAppliedRef.current) {
      const parsedCircadian = parseCircadianDeepLink(params.get('circadian'));
      if (parsedCircadian.enabled) {
        deepLinkCircadianAppliedRef.current = true;
        setCircadianEnabled(true);
        if (parsedCircadian.openModal) {
          setCircadianModalOpen(true);
        }
      }
    }

    if (
      !deepLinkTeleportAppliedRef.current &&
      presetFromUrl !== 'lobby-safe' &&
      initialPreset !== 'lobby-safe'
    ) {
      const parsedTeleport = parseTeleportDeepLink(
        params.get('teleport'),
        params.get('tuner'),
      );
      if (parsedTeleport.tunerSoundEnabled !== null) {
        setTeleportTunerSoundEnabled(parsedTeleport.tunerSoundEnabled);
      }
      if (parsedTeleport.shouldTeleport) {
        deepLinkTeleportAppliedRef.current = true;
        setTeleportMood(parsedTeleport.mood);
        void teleportStation(parsedTeleport.mood, stations.length > 0 ? stations : undefined);
      }
    }

    const ambFromUrl = sanitizeAffiliateParam(params.get('amb'));
    if (ambFromUrl) {
      setAmbassadorCode(ambFromUrl);
    }

    const hostRefFromUrl = sanitizeAffiliateParam(params.get('hostRef'));
    if (hostRefFromUrl) {
      setHostRefCode(hostRefFromUrl);
    }

    if (!deepLinkPomodoroAppliedRef.current) {
      const parsedPomodoro =
        parsePomodoroParam(params.get('pomodoro')) ?? parsePomodoroParam(initialPomodoroParam);
      if (parsedPomodoro) {
        deepLinkPomodoroAppliedRef.current = true;
        setPomodoroPreset(parsedPomodoro.presetId, parsedPomodoro);
        setPomodoroPanelOpen(true);
      }
    }
  }, [
    initialPreset,
    initialStayName,
    initialCategoryId,
    initialCountryParam,
    initialPomodoroParam,
    initialAmbassadorCode,
    initialHostRef,
    setLobbySafeLocked,
    setLastStayName,
    setAmbassadorCode,
    setHostRefCode,
    setPreferredCountryCode,
    setPomodoroPreset,
    updateWakeAlarm,
  ]);

  // Fetch shared station via /api/stations?id=... if not already in initial/local catalogs (e.g. RadioBrowser UUID)
  useEffect(() => {
    if (!pendingDeepLinkStation || deepLinkStationMatch) {
      setLoadingSharedStation(false);
      return;
    }
    const fetchKey = `${pendingDeepLinkStation.trim().toLowerCase()}|${isLobbySafeLocked ? '1' : '0'}`;
    if (fetchedSharedStationIdRef.current === fetchKey) return;
    fetchedSharedStationIdRef.current = fetchKey;

    let cancelled = false;
    setLoadingSharedStation(true);
    setSharedStationNotFound(false);

    const apiUrl = `/api/stations?id=${encodeURIComponent(pendingDeepLinkStation)}${
      isLobbySafeLocked ? '&preset=lobby-safe' : ''
    }`;
    fetch(apiUrl)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { station?: Station | null };
      })
      .then((data) => {
        if (cancelled) return;
        if (data?.station) {
          setResolvedRemoteSharedStation(data.station);
          setSharedStationNotFound(false);
          setTogetherMode(true);
          setTogetherBannerDismissed(false);
        } else {
          setSharedStationNotFound(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSharedStationNotFound(true);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingSharedStation(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [pendingDeepLinkStation, deepLinkStationMatch, isLobbySafeLocked]);

  // Automatically tune shared Radio station (and optional Ambience Overlay) on initial load
  useEffect(() => {
    if (isLobbySafeLocked) return;
    if (pendingDeepLinkMix && pendingDeepLinkMix.length > 0) return;

    const hasOverlay = Boolean(pendingDeepLinkOverlay && pendingDeepLinkOverlay.length > 0);

    if (pendingDeepLinkStation) {
      if (!deepLinkStationMatch) return;
      if (hasOverlay && !deepLinkOverlayAutoAppliedRef.current) {
        deepLinkOverlayAutoAppliedRef.current = true;
        deepLinkStationAutoPlayRef.current = deepLinkStationMatch.id;
        setTogetherMode(true);
        setTogetherBannerDismissed(false);
        void (async () => {
          if (pendingDeepLinkOverlay) {
            await setOverlayLayers(pendingDeepLinkOverlay);
          }
          await playStation(deepLinkStationMatch);
        })();
        return;
      }
      if (deepLinkStationAutoPlayRef.current !== deepLinkStationMatch.id) {
        deepLinkStationAutoPlayRef.current = deepLinkStationMatch.id;
        setTogetherMode(true);
        setTogetherBannerDismissed(false);
        void playStation(deepLinkStationMatch);
      }
      return;
    }

    if (hasOverlay && !deepLinkOverlayAutoAppliedRef.current && pendingDeepLinkOverlay) {
      deepLinkOverlayAutoAppliedRef.current = true;
      void setOverlayLayers(pendingDeepLinkOverlay);
    }
  }, [
    pendingDeepLinkMix,
    pendingDeepLinkOverlay,
    pendingDeepLinkStation,
    deepLinkStationMatch,
    isLobbySafeLocked,
    setOverlayLayers,
    playStation,
  ]);

  // Track Airplane Mode / Offline status
  useEffect(() => {
    if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
    const syncOnline = (): void => {
      setIsOffline(navigator.onLine === false);
    };
    syncOnline();
    window.addEventListener('online', syncOnline);
    window.addEventListener('offline', syncOnline);
    return () => {
      window.removeEventListener('online', syncOnline);
      window.removeEventListener('offline', syncOnline);
    };
  }, []);

  useEffect(() => {
    if (initialStations && initialStations.length > 0 && !isLobbySafeLocked) {
      return;
    }
    void loadStations(isLobbySafeLocked ? { preset: 'lobby-safe' } : undefined);
  }, [loadStations, isLobbySafeLocked, initialStations]);

  useEffect(() => {
    void initOfflinePacks();
  }, [initOfflinePacks]);

  // Detect visitor country on client mount when server did not provide one
  useEffect(() => {
    if (normalizedInitialCountry) {
      setDetectedCountryCode(normalizedInitialCountry);
      return;
    }

    const browserSignal = detectCountryFromBrowserSignals();
    if (browserSignal) {
      setDetectedCountryCode(browserSignal);
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }

    const controller = new AbortController();
    void (async () => {
      try {
        const response = await fetch('/api/geo', { signal: controller.signal });
        if (!response.ok) return;
        const data = (await response.json()) as {
          countryCode?: string | null;
          source?: 'geo-header' | 'accept-language' | 'none';
        };
        const geoCode = normalizeCountryCode(data.countryCode);
        if (controller.signal.aborted || !geoCode) return;
        if (data.source === 'geo-header' || !browserSignal) {
          setDetectedCountryCode(geoCode);
        }
      } catch {
        // Keep browser signal or fallback
      }
    })();

    return () => {
      controller.abort();
    };
  }, [normalizedInitialCountry]);

  // Fetch & cache local radio stations for the active country (disabled in lobby-safe lock)
  useEffect(() => {
    if (isLobbySafeLocked) {
      setLocalCountryStations([]);
      setLoadingLocalCountry(false);
      return;
    }

    const cached = localCountryCacheRef.current.get(activeCountryCode);
    if (cached) {
      setLocalCountryStations(cached);
      setLoadingLocalCountry(false);
      return;
    }

    if (isOffline) {
      setLocalCountryStations([]);
      setLoadingLocalCountry(false);
      return;
    }

    const controller = new AbortController();
    setLocalCountryStations([]);
    setLoadingLocalCountry(true);

    void (async () => {
      try {
        const response = await fetch(
          `/api/stations?country=${encodeURIComponent(activeCountryCode)}&strictAdFree=0`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data = (await response.json()) as { stations?: Station[] };
        const list = Array.isArray(data.stations) ? data.stations : [];
        if (list.length > 0) {
          localCountryCacheRef.current.set(activeCountryCode, list);
        }
        if (!controller.signal.aborted) {
          setLocalCountryStations(list);
        }
      } catch {
        if (!controller.signal.aborted) {
          setLocalCountryStations([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingLocalCountry(false);
        }
      }
    })();

    return () => {
      controller.abort();
    };
  }, [activeCountryCode, isOffline, isLobbySafeLocked]);

  const visibleLocalStations = useMemo(() => {
    if (isLobbySafeLocked) return [];
    if (hiddenOfflineIds.length === 0) return localCountryStations;
    const hiddenSet = new Set(hiddenOfflineIds);
    return localCountryStations.filter((s) => !hiddenSet.has(s.id));
  }, [localCountryStations, hiddenOfflineIds, isLobbySafeLocked]);

  useEffect(() => {
    const ids = new Set<string>();
    for (const s of stations) ids.add(s.id);
    for (const s of remoteStations) ids.add(s.id);
    for (const s of visibleLocalStations) ids.add(s.id);
    if (activeStation) ids.add(activeStation.id);
    if (ids.size === 0) return;
    void fetchStationFeedback(Array.from(ids));
  }, [stations, remoteStations, visibleLocalStations, activeStation, fetchStationFeedback]);

  // Live genre tag & search discovery via /api/stations (disabled in lobby-safe lock)
  useEffect(() => {
    if (isOffline || isLobbySafeLocked) {
      setRemoteStations([]);
      setArtistMatch(null);
      setLoadingRemote(false);
      return;
    }

    const trimmedQuery = searchQuery.trim();
    const catDef = getCategoryById(selectedCategoryId);

    let cacheKey: string | null = null;
    let endpointUrl: string | null = null;
    let debounceMs = 0;

    if (trimmedQuery.length >= 2) {
      cacheKey = `q:${trimmedQuery.toLowerCase()}`;
      endpointUrl = `/api/stations?q=${encodeURIComponent(trimmedQuery)}&discover=1`;
      debounceMs = 300;
    } else if (!trimmedQuery && catDef?.radioBrowserTag) {
      cacheKey = `tag:${catDef.radioBrowserTag}`;
      endpointUrl = `/api/stations?tag=${encodeURIComponent(catDef.radioBrowserTag)}`;
      debounceMs = 0;
    }

    if (!cacheKey || !endpointUrl) {
      setRemoteStations([]);
      setArtistMatch(null);
      setLoadingRemote(false);
      return;
    }

    const cached = remoteCacheRef.current.get(cacheKey);
    if (cached) {
      setRemoteStations(cached.stations);
      setArtistMatch(cached.artistMatch);
      setLoadingRemote(false);
      return;
    }

    const controller = new AbortController();
    setRemoteStations([]);
    setArtistMatch(null);
    setLoadingRemote(true);

    const timerId = window.setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(endpointUrl, { signal: controller.signal });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          const data = (await response.json()) as {
            stations?: Station[];
            artistMatch?: ArtistSearchMatch | null;
          };
          const list = Array.isArray(data.stations) ? data.stations : [];
          const match = data.artistMatch ?? null;
          if (list.length > 0 || match !== null) {
            remoteCacheRef.current.set(cacheKey, { stations: list, artistMatch: match });
          }
          if (!controller.signal.aborted) {
            setRemoteStations(list);
            setArtistMatch(match);
          }
        } catch {
          if (!controller.signal.aborted) {
            setRemoteStations([]);
            setArtistMatch(null);
          }
        } finally {
          if (!controller.signal.aborted) {
            setLoadingRemote(false);
          }
        }
      })();
    }, debounceMs);

    return () => {
      window.clearTimeout(timerId);
      controller.abort();
    };
  }, [selectedCategoryId, searchQuery, isOffline, isLobbySafeLocked]);

  // Note: now-playing polling is managed centrally by useWebPlayerStore (NOW_PLAYING_POLL_MS)

  // Privacy-first local Listening Passport 60-second active playback ticker
  useEffect(() => {
    if (!isPlaying || (!activeStation && !activeOfflinePackId)) return;
    const intervalId = window.setInterval(() => {
      const isZeroMb =
        Boolean(activeOfflinePackId) ||
        activeStation?.providerId === 'soundscape' ||
        activeMixLayers.length > 0 ||
        Boolean(activeStation?.streams.some((s) => s.protocol === 'procedural'));
      recordPassportListeningMinute(isZeroMb);
      if (passportCompetition.optedIn) {
        const stationId =
          activeStation?.id ?? (activeOfflinePackId ? `offline:${activeOfflinePackId}` : 'soundscape:procedural');
        const countryCode = activeStation?.countryCode ?? null;
        void fetch('/api/passport/heartbeat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            stationId,
            countryCode,
            isZeroMbSoundscape: isZeroMb,
          }),
        }).catch(() => {
          // Offline / transient network errors are ignored safely
        });
      }
    }, 60_000);
    return () => window.clearInterval(intervalId);
  }, [
    isPlaying,
    activeStation,
    activeOfflinePackId,
    activeMixLayers.length,
    recordPassportListeningMinute,
    passportCompetition.optedIn,
  ]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const rawChallenge = params.get('passport_challenge');
    if (!rawChallenge) return;

    const decoded = decodePassportChallenge(rawChallenge);
    if (!decoded) return;

    setIncomingChallenge(decoded.snapshot);
    setIncomingChallengeVerified(false);
    setActiveSection('passport');

    if (decoded.signature) {
      void fetch(`/api/passport/challenge?token=${encodeURIComponent(rawChallenge)}`)
        .then(async (res) => {
          if (!res.ok) return null;
          return (await res.json()) as { verified?: boolean };
        })
        .then((data) => {
          if (data?.verified) {
            setIncomingChallengeVerified(true);
          }
        })
        .catch(() => {
          // Ignore verification network errors
        });
    }

    params.delete('passport_challenge');
    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ''}${window.location.hash}`;
    window.history.replaceState({}, '', nextUrl);
  }, []);

  // Integrated Focus Pomodoro 1-second countdown ticker
  useEffect(() => {
    if (!pomodoroIsActive || !pomodoroIsRunning) return;
    const intervalId = window.setInterval(() => {
      tickPomodoro(1);
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [pomodoroIsActive, pomodoroIsRunning, tickPomodoro]);

  // Sunrise Wake-Up Radio Alarm 1-second schedule & snooze ticker
  useEffect(() => {
    if (!wakeAlarm.enabled && alarmSnoozedUntilMs === null) return;
    void checkWakeAlarmTick();
    const intervalId = window.setInterval(() => {
      void checkWakeAlarmTick();
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [
    wakeAlarm.enabled,
    wakeAlarm.timeHHMM,
    wakeAlarm.daysOfWeek,
    alarmSnoozedUntilMs,
    checkWakeAlarmTick,
  ]);

  // Circadian Auto-Mood Schedule 30-second active playback ticker
  useEffect(() => {
    if (!circadianEnabled || !isPlaying) return;
    void checkCircadianScheduleTick();
    const intervalId = window.setInterval(() => {
      void checkCircadianScheduleTick();
    }, 30_000);
    return () => window.clearInterval(intervalId);
  }, [circadianEnabled, isPlaying, circadianSlots, checkCircadianScheduleTick]);

  // Opt-In Live Weather Ambience Sync 15-minute refresh ticker
  useEffect(() => {
    if (!weatherAmbienceEnabled || isOffline || isLobbySafeLocked) return;
    const current = useWebPlayerStore.getState();
    if (
      !current.weatherAmbienceInfo &&
      !current.weatherAmbienceLoading &&
      current.weatherAmbienceStatus !== 'error' &&
      current.weatherAmbienceStatus !== 'offline'
    ) {
      void refreshWeatherAmbience(activeCountryCode);
    }
    const intervalId = window.setInterval(() => {
      void refreshWeatherAmbience(activeCountryCode);
    }, 15 * 60_000);
    return () => window.clearInterval(intervalId);
  }, [
    weatherAmbienceEnabled,
    isOffline,
    isLobbySafeLocked,
    activeCountryCode,
    refreshWeatherAmbience,
  ]);

  useEffect(() => {
    if (!circadianEnabled) return;
    setCircadianNowMs(Date.now());
    const tick = window.setInterval(() => {
      setCircadianNowMs(Date.now());
    }, 60_000);
    return () => window.clearInterval(tick);
  }, [circadianEnabled]);

  const activeCircadianSlot = useMemo(
    () => (circadianEnabled ? getActiveCircadianSlot(new Date(circadianNowMs), circadianSlots) : null),
    [circadianEnabled, circadianSlots, circadianNowMs],
  );
  const activeCircadianSlotLabel = activeCircadianSlot
    ? dict.circadian.slots[activeCircadianSlot.id].label
    : null;

  const isCurrentTrackLiked = useMemo(() => {
    if (!nowPlaying) return false;
    return likedSongs.some((song) => song.canonicalKey === nowPlaying.canonicalKey);
  }, [likedSongs, nowPlaying]);

  const isActiveStationPinned = useMemo(() => {
    if (!activeStation) return false;
    return pinnedStationIds.includes(activeStation.id);
  }, [activeStation, pinnedStationIds]);

  const handlePlayStation = (station: Station): void => {
    if (deepLinkStationMatch && station.id !== deepLinkStationMatch.id) {
      setPendingDeepLinkStation(null);
      setResolvedRemoteSharedStation(null);
      setSharedStationNotFound(false);
      setTogetherMode(false);
    }
    void playStation(station);
  };

  const handleReplayStationFromHistory = (stationId: string): void => {
    const candidates = [
      ...stations,
      ...favoriteStations,
      ...customStations,
      ...getSoundscapeStations(),
    ];
    const matched = candidates.find((station) => station.id === stationId);
    if (matched) {
      void playStation(matched);
      setRecentDrawerOpen(false);
    }
  };

  const handleSelectCategory = (categoryId: CategoryId | null): void => {
    setSelectedCategoryId(categoryId);
    setSearchQuery('');
  };

  const activeStationDisplayName = activeStation
    ? getStationDisplayName(activeStation, dict)
    : null;

  const activeOfflinePack = useMemo(
    () =>
      activeOfflinePackId
        ? downloadedPacks.find((p) => p.packId === activeOfflinePackId) ?? null
        : null,
    [activeOfflinePackId, downloadedPacks],
  );
  const activeOfflineTrack = activeOfflinePack
    ? activeOfflinePack.tracks[activeOfflineTrackIndex] ?? null
    : null;
  const hasActiveToolsRoutine =
    sleepEndsAtMs !== null ||
    sleepTimerMinutes !== null ||
    pomodoroIsActive ||
    wakeAlarm.enabled ||
    alarmSnoozedUntilMs !== null ||
    alarmRinging ||
    circadianEnabled;

  // Sync dark theme class for Adaptive Glass Tint & Document PiP window
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const syncTheme = (): void => {
      setIsDarkTheme(document.documentElement.classList.contains('dark'));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent): void => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Adaptive Glass Tint: sample station artwork with CORS-safe accentPrimary/Secondary fallback
  useEffect(() => {
    const mode = isDarkTheme ? 'dark' : 'light';
    const immediateTint = computeAdaptiveGlassTint({
      accentPrimary: activeStation?.accentPrimary,
      accentSecondary: activeStation?.accentSecondary,
      mode,
    });
    setAdaptiveGlassVars(buildAdaptiveGlassCssVars(immediateTint));

    const artworkUrl = nowPlaying?.artworkUrl ?? activeStation?.artworkUrl ?? null;
    if (!artworkUrl) return;

    const controller = new AbortController();
    void sampleArtworkDominantColor(artworkUrl, {
      signal: controller.signal,
      timeoutMs: 2500,
    }).then((sampledRgb) => {
      if (controller.signal.aborted || !sampledRgb) return;
      const artworkTint = computeAdaptiveGlassTint({
        sampledRgb,
        accentPrimary: activeStation?.accentPrimary,
        accentSecondary: activeStation?.accentSecondary,
        mode,
      });
      setAdaptiveGlassVars(buildAdaptiveGlassCssVars(artworkTint));
    });

    return () => {
      controller.abort();
    };
  }, [
    activeStation?.accentPrimary,
    activeStation?.accentSecondary,
    activeStation?.artworkUrl,
    nowPlaying?.artworkUrl,
    isDarkTheme,
  ]);

  const buildCurrentPipState = useCallback(() => {
    const trackLine =
      nowPlaying && !activeOfflinePackId
        ? [nowPlaying.artist, nowPlaying.title].filter(Boolean).join(' — ') || null
        : activeOfflineTrack?.title ?? null;

    return {
      stationName: activeStationDisplayName ?? activeOfflinePack?.title ?? 'EZ2Listen',
      stationSubtitle: activeStation?.brandName ?? 'Zero-Ad World Radio',
      trackLine,
      artworkUrl:
        nowPlaying?.artworkUrl ??
        activeOfflineTrack?.artworkUrl ??
        activeStation?.artworkUrl ??
        null,
      accentPrimary: adaptiveGlassVars['--ez-adaptive-primary'],
      accentSecondary: adaptiveGlassVars['--ez-adaptive-secondary'],
      isPlaying,
      isLiked: isCurrentTrackLiked,
      canLike: Boolean(activeStation && nowPlaying && !activeOfflinePackId),
      isDark: isDarkTheme,
      locale,
    };
  }, [
    activeStation,
    activeStationDisplayName,
    activeOfflinePack,
    activeOfflinePackId,
    activeOfflineTrack,
    nowPlaying,
    adaptiveGlassVars,
    isPlaying,
    isCurrentTrackLiked,
    isDarkTheme,
    locale,
  ]);

  const handleToggleDocumentPip = useCallback(async (): Promise<void> => {
    if (pipSessionRef.current) {
      pipSessionRef.current.close();
      pipSessionRef.current = null;
      setPipActive(false);
      return;
    }

    setPipNotice(null);
    const result = await openDocumentPipMiniPlayer({
      state: buildCurrentPipState(),
      callbacks: {
        onTogglePlayPause: () => {
          void togglePlayPause();
        },
        onTeleport: () => {
          void teleportStation(isLobbySafeLocked ? undefined : undefined);
        },
        onToggleLike: () => {
          toggleLikeSong();
        },
        onReturnToTab: () => {
          pipSessionRef.current = null;
          setPipActive(false);
        },
        onClose: () => {
          pipSessionRef.current = null;
          setPipActive(false);
        },
      },
    });

    if (result.ok) {
      pipSessionRef.current = result.session;
      setPipActive(true);
    } else {
      setPipActive(false);
      setPipNotice(result.message);
    }
  }, [buildCurrentPipState, togglePlayPause, teleportStation, isLobbySafeLocked, toggleLikeSong]);

  // Keep Document PiP Mini-Player synced with live playback state
  useEffect(() => {
    if (!pipSessionRef.current) return;
    pipSessionRef.current.update(buildCurrentPipState());
  }, [buildCurrentPipState]);

  // Cleanup Document PiP on unmount
  useEffect(() => {
    return () => {
      pipSessionRef.current?.close();
      pipSessionRef.current = null;
    };
  }, []);

  const handleExecuteCommandPaletteAction = useCallback(
    (action: CommandPaletteQuickAction): void => {
      switch (action.type) {
        case 'sleep':
          setSleepTimer(action.minutes);
          break;
        case 'pomodoro':
          setPomodoroPanelOpen(true);
          break;
        case 'bedside':
          setBedsideOpen(true);
          break;
        case 'teleport':
          if (!isLobbySafeLocked) {
            void teleportStation();
          }
          break;
        case 'passport':
          setActiveSection('passport');
          break;
        case 'worldmap':
          setWorldMapOpen(true);
          break;
        case 'alarm':
          setAlarmModalOpen(true);
          break;
        case 'pip':
          void handleToggleDocumentPip();
          break;
        case 'flac':
          setActiveSection('genres');
          setSelectedCategoryId('flac-lossless');
          setSearchQuery('');
          break;
        case 'toggle-overlay':
          toggleOverlayLayer(action.soundscapeId, 65);
          break;
        case 'play-pause':
          if (action.desired === 'play' && isPlaying) return;
          if (action.desired === 'pause' && !isPlaying) return;
          void togglePlayPause();
          break;
        case 'like':
          if (activeStation) {
            toggleLikeSong();
          }
          break;
      }
    },
    [
      setSleepTimer,
      isLobbySafeLocked,
      teleportStation,
      handleToggleDocumentPip,
      toggleOverlayLayer,
      isPlaying,
      togglePlayPause,
      activeStation,
      toggleLikeSong,
    ],
  );

  const handleSelectRecipeFromPalette = useCallback(
    (recipe: CuratedMixRecipe): void => {
      if (recipe.recommendedStationId && !isLobbySafeLocked) {
        const matched = stations.find((s) => s.id === recipe.recommendedStationId);
        if (matched) {
          void playStation(matched);
          setOverlayLayers([...recipe.layers]);
          return;
        }
      }
      void playSoundscapeMix([...recipe.layers], recipe.name);
    },
    [isLobbySafeLocked, stations, playStation, setOverlayLayers, playSoundscapeMix],
  );

  return (
    <div
      style={adaptiveGlassVars as unknown as React.CSSProperties}
      className="ez-pastel-canvas ez-adaptive-shell flex min-h-screen flex-col overflow-x-clip pb-[calc(11.5rem+env(safe-area-inset-bottom,0px))] text-slate-900 sm:pb-[calc(7rem+env(safe-area-inset-bottom,0px))] dark:text-slate-100"
    >
      {/* Minimalist Frosted Apple Top Bar with 3-Section Segmented Pill */}
      <header className="ez-safe-top sticky top-0 z-30 border-b border-white/70 bg-white/65 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/75">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-3 py-2 sm:gap-3 sm:px-6 sm:py-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveSection(isLobbySafeLocked ? 'studio' : 'genres');
              setSelectedCategoryId(null);
              setSearchQuery('');
            }}
            className="flex min-h-11 shrink-0 items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:min-h-10"
          >
            <BrandLogo
              size="md"
              showWordmark
              wordmarkClassName="text-base font-bold tracking-tight text-slate-900 dark:text-white"
            />
          </button>

          {/* Desktop 3-Section Segmented Pill */}
          <nav
            role="tablist"
            aria-label={shellCopy.sectionsNavAria}
            data-testid="shell-section-tabs"
            className="apple-glass-pill hidden items-center gap-1 rounded-full p-1 sm:inline-flex"
          >
            {(
              [
                {
                  id: 'genres' as const,
                  label: shellCopy.sectionGenresShort,
                  icon: <Radio className="h-3.5 w-3.5 shrink-0" />,
                  disabled: isLobbySafeLocked,
                },
                {
                  id: 'passport' as const,
                  label: shellCopy.sectionPassportLabel,
                  icon: <Globe className="h-3.5 w-3.5 shrink-0" />,
                  disabled: isLobbySafeLocked,
                  dot: Boolean(incomingChallenge),
                },
                {
                  id: 'studio' as const,
                  label: shellCopy.sectionStudioLabel,
                  icon: <Sparkles className="h-3.5 w-3.5 shrink-0" />,
                  disabled: false,
                  badgeCount: activeMixLayers.length,
                },
              ] as const
            ).map((tab) => {
              const isSelected = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  disabled={tab.disabled}
                  data-testid={`section-tab-${tab.id}`}
                  onClick={() => setActiveSection(tab.id)}
                  className={`relative inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] disabled:cursor-not-allowed disabled:opacity-40 ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                  {'dot' in tab && tab.dot ? (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-amber-400"
                    />
                  ) : null}
                  {'badgeCount' in tab && tab.badgeCount > 0 ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${
                        isSelected
                          ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
                          : 'bg-[#3b6df6]/15 text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                      }`}
                    >
                      {tab.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {!isStandalone ? (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                aria-label={dict.player.installApp}
                title={dict.player.installApp}
                className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-slate-900 px-0 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:h-10 sm:w-auto sm:px-3.5 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400"
              >
                <Smartphone className="h-4 w-4 shrink-0" />
                <span className="hidden sm:inline">{dict.player.installApp}</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setLikedDrawerOpen(true)}
              aria-label={dict.player.openLikedSongsAria}
              className="apple-glass-pill inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-full px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 sm:h-10 sm:min-w-10 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
            >
              <Heart className="h-4 w-4 text-rose-500" />
              <span>{likedSongs.length}</span>
            </button>

            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              aria-label={
                syncUser
                  ? formatTemplate(dict.player.accountSignedInAria, { email: syncUser.email })
                  : dict.player.signInAndSync
              }
              title={
                syncUser
                  ? formatTemplate(dict.player.accountSignedInTitle, { email: syncUser.email })
                  : dict.player.signInAndSync
              }
              className="apple-glass-pill inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 sm:h-10 sm:min-w-10 sm:px-3 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
            >
              {syncUser ? (
                <>
                  {syncUser.picture ? (
                    <img
                      src={syncUser.picture}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-4 w-4 rounded-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                  )}
                  <span
                    className={`h-2 w-2 rounded-full ${
                      syncStatus === 'syncing'
                        ? 'animate-pulse bg-[#3b6df6]'
                        : syncStatus === 'error'
                          ? 'bg-rose-500'
                          : 'bg-sky-500'
                    }`}
                  />
                </>
              ) : (
                <>
                  <User className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                  <span className="hidden sm:inline">{dict.player.signInShort}</span>
                </>
              )}
            </button>

            <button
              ref={toolsTriggerRef}
              type="button"
              onClick={() => setToolsOpen((prev) => !prev)}
              aria-label={shellCopy.toolsButtonAria}
              title={shellCopy.toolsButtonAria}
              aria-haspopup="dialog"
              aria-expanded={toolsOpen}
              data-testid="open-tools-button"
              className={`apple-glass-pill inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition sm:h-10 sm:min-w-10 lg:px-3 ${
                toolsOpen
                  ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                  : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
              }`}
            >
              <span className="relative inline-flex shrink-0">
                <LayoutGrid className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                {hasActiveToolsRoutine ? (
                  <span
                    aria-hidden="true"
                    data-testid="tools-active-dot"
                    className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-[#3b6df6] ring-2 ring-white dark:bg-sky-400 dark:ring-[#0d1426]"
                  />
                ) : null}
              </span>
              <span className="hidden lg:inline">{shellCopy.toolsButtonLabel}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-7">
        {/* Strict Lobby-Safe Commercial Reception Lock Banner */}
        {isLobbySafeLocked ? (
          <div
            role="status"
            className="apple-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3b6df6]/30 px-4 py-3 text-xs text-slate-800 dark:border-sky-400/30 dark:text-slate-100"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <p>
                <strong className="font-semibold">
                  {isRo
                    ? 'Mod Lobby-Safe Activ (100% Fără Taxe UCMR-ADA):'
                    : 'Lobby-Safe Lock Active (100% Royalty-Free):'}
                </strong>{' '}
                {isRo
                  ? `Redarea este blocată strict pe cele ${SOUNDSCAPE_CONFIGS.length} peisaje sonore procedurale fără drepturi de autor.`
                  : `Playback is strictly locked to the ${SOUNDSCAPE_CONFIGS.length} royalty-free procedural soundscapes with zero PRO risk.`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMixModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isRo ? 'Mixer Lobby-Safe' : 'Open Mix Builder'}</span>
            </button>
          </div>
        ) : null}

        {/* Deep-Link Ready-to-Play Card (?mix= or ?station= or ?soundscape=) */}
        {pendingDeepLinkMix && pendingDeepLinkMix.length > 0 ? (
          <div
            role="region"
            aria-label="Shared soundscape mix"
            className="apple-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-slate-800 dark:text-slate-100"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <div>
                <p className="font-semibold">
                  {isRo ? 'Mix Ambiental Gata de Redare (0 MB Offline)' : 'Shared Soundscape Mix Ready (0 MB Offline)'}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {serializeSoundscapeMix(pendingDeepLinkMix)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  void playSoundscapeMix(pendingDeepLinkMix, 'Shared Soundscape Mix');
                  setPendingDeepLinkMix(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>{isRo ? 'Redă Mixul' : 'Tap to Play Mix'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPendingDeepLinkMix(null)}
                aria-label="Dismiss mix card"
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : !togetherBannerDismissed &&
          (deepLinkStationMatch || loadingSharedStation || (pendingDeepLinkStation && sharedStationNotFound)) ? (
          <div
            role="region"
            data-testid="listen-together-banner"
            aria-label={listenTogetherCopy.modalTitle}
            className="apple-glass mb-5 rounded-3xl border border-[#3b6df6]/25 bg-white/80 p-4 text-xs text-slate-800 shadow-lg dark:border-sky-400/25 dark:bg-slate-900/75 dark:text-slate-100"
          >
            {loadingSharedStation && !deepLinkStationMatch ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#3b6df6] dark:text-sky-400" />
                  <p className="font-medium">{listenTogetherCopy.loadingStation}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTogetherBannerDismissed(true)}
                  aria-label={listenTogetherCopy.dismissAria}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : !deepLinkStationMatch ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Radio className="h-4 w-4 shrink-0 text-amber-500" />
                  <p className="font-medium">{listenTogetherCopy.stationNotFound}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTogetherBannerDismissed(true);
                    setPendingDeepLinkStation(null);
                  }}
                  aria-label={listenTogetherCopy.dismissAria}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (() => {
              const isSharedActive = activeStation?.id === deepLinkStationMatch.id;
              const isSharedLivePlaying = isSharedActive && isPlaying;
              const displayedTrack = isSharedActive
                ? nowPlaying ?? initialSharedNowPlaying
                : initialSharedNowPlaying;
              const sharedDisplayName = getStationDisplayName(deepLinkStationMatch, dict);
              const sharedPrimaryStream = deepLinkStationMatch.streams[0];
              const sharedSubtitle = [
                deepLinkStationMatch.brandName,
                deepLinkStationMatch.countryCode,
                sharedPrimaryStream?.label ?? sharedPrimaryStream?.codec,
              ]
                .filter(Boolean)
                .join(' · ');

              return (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-white shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, ${deepLinkStationMatch.accentPrimary ?? '#3b6df6'}, ${deepLinkStationMatch.accentSecondary ?? '#6366f1'})`,
                      }}
                    >
                      {deepLinkStationMatch.artworkUrl ? (
                        <img
                          src={deepLinkStationMatch.artworkUrl}
                          alt={sharedDisplayName}
                          className="h-12 w-12 object-cover"
                        />
                      ) : (
                        <Radio className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-500" />
                        <span>
                          {togetherMode || isSharedLivePlaying
                            ? listenTogetherCopy.badgeLive
                            : listenTogetherCopy.modalTitle}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                        {sharedDisplayName}
                        {sharedSubtitle ? (
                          <span className="ml-2 text-xs font-normal text-slate-500 dark:text-slate-400">
                            {sharedSubtitle}
                          </span>
                        ) : null}
                      </p>
                      {displayedTrack?.title ? (
                        <p className="mt-0.5 truncate text-xs font-medium text-[#2563eb] dark:text-sky-300">
                          {listenTogetherCopy.playingNowPrefix}{' '}
                          {displayedTrack.artist
                            ? `${displayedTrack.artist} — ${displayedTrack.title}`
                            : displayedTrack.title}
                        </p>
                      ) : (
                        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                          {isSharedActive && isBuffering
                            ? listenTogetherCopy.tuningInLabel
                            : autoplayBlocked && isSharedActive
                              ? listenTogetherCopy.autoplayPromptHint
                              : listenTogetherCopy.invitedSubtitle}
                        </p>
                      )}
                      {autoplayBlocked && isSharedActive && displayedTrack?.title ? (
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {listenTogetherCopy.autoplayPromptHint}
                        </p>
                      ) : null}
                      {pendingDeepLinkOverlay && pendingDeepLinkOverlay.length > 0 ? (
                        <p className="mt-0.5 font-mono text-[11px] text-[#3b6df6] dark:text-sky-300">
                          + Ambience: {serializeSoundscapeMix(pendingDeepLinkOverlay)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {isSharedLivePlaying ? (
                      <>
                        <span className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-emerald-500/15 px-3.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                          <span className="h-2 w-2 rounded-full bg-emerald-500" />
                          <span>{listenTogetherCopy.listeningTogetherLive}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setShareModalStationOverride(deepLinkStationMatch);
                            setShareModalOpen(true);
                          }}
                          className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/80"
                        >
                          <Share2 className="h-3.5 w-3.5" />
                          <span>{listenTogetherCopy.shareAgainCta}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        data-testid="listen-together-play-btn"
                        onClick={() => {
                          if (pendingDeepLinkOverlay && pendingDeepLinkOverlay.length > 0) {
                            void setOverlayLayers(pendingDeepLinkOverlay);
                            setPendingDeepLinkOverlay(null);
                          }
                          setTogetherMode(true);
                          void playStation(deepLinkStationMatch);
                        }}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        <span>{listenTogetherCopy.joinLiveCta}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setTogetherBannerDismissed(true);
                        setPendingDeepLinkStation(null);
                        setPendingDeepLinkOverlay(null);
                      }}
                      aria-label={listenTogetherCopy.dismissAria}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : null}

        {/* Discreet Pastel Glass ?stay=<property> Welcome Pill */}
        {stayName ? (
          <div
            role="status"
            className="apple-glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-slate-700 dark:text-slate-200 sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <p>
                {dict.player.stayWelcomePrefix}{' '}
                <strong className="font-semibold text-slate-900 dark:text-white">{stayName}</strong>{' '}
                {dict.player.stayWelcomeSuffix}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {!isLobbySafeLocked ? (
                <button
                  type="button"
                  onClick={() => setInstallModalOpen(true)}
                  className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#2563eb] transition hover:bg-white dark:text-sky-300"
                >
                  <Plane className="h-3 w-3" />
                  <span>{isRo ? 'Salvează pentru zbor (Offline)' : 'Save for Flight (Offline)'}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => setStayName(null)}
                aria-label={dict.player.dismissWelcomeAria}
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {/* Local-Only Morning-After-Sleep-Timer Dismissible Card */}
        {sleepSessionCompleted && !sleepSessionCompleted.dismissed && !isLobbySafeLocked ? (
          <div
            role="region"
            aria-label={isRo ? 'Rezumat sesiune somn' : 'Morning sleep session recap'}
            className="apple-glass mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#3b6df6]/25 px-4 py-3 text-xs text-slate-700 dark:border-sky-400/25 dark:text-slate-200"
          >
            <div className="flex items-center gap-2.5">
              <Gift className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
              <p>
                {isRo
                  ? 'Ai dormit liniștit cu Sleep Timer? Recomandă EZ2Stay următoarei cazări și câștigă 10% comision recurent pentru bugetul tău de călătorie.'
                  : 'Slept well with the Sleep Timer? Recommend EZ2Stay to your next host and earn 10% recurring commission for your Travel Fund.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReferralModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
              >
                <span>{isRo ? 'Arată Gazdei (10%)' : 'Show the Host (10%)'}</span>
              </button>
              <button
                type="button"
                onClick={dismissSleepSessionCompleted}
                aria-label={isRo ? 'Ascunde notificarea' : 'Dismiss sleep recap'}
                className="rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : null}

        {activeSection === 'genres' && !isLobbySafeLocked ? (
          <div className="space-y-5">
            {/* Refined 1-Line Apple Radio Header */}
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
                  {dict.player.radioHeading}
                </h1>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
                  {dict.player.radioSubtitle}
                </p>
              </div>

              {isOffline ? (
                <div
                  role="status"
                  className="apple-glass-pill inline-flex flex-wrap items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2563eb] dark:text-sky-400"
                >
                  <WifiOff className="h-3.5 w-3.5" />
                  <span>{dict.player.offlineBadge}</span>
                  <button
                    type="button"
                    onClick={() => setTravelDrawerOpen(true)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6] px-2.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
                  >
                    <Plane className="h-3 w-3" />
                    <span>{offlineCopy.offlineBannerCta}</span>
                  </button>
                </div>
              ) : null}
            </div>

            {/* Unified Spotlight Search + Teleport Row */}
            <div className="flex flex-col gap-2.5 px-1 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder={dict.player.searchPlaceholder}
                  aria-label={dict.player.searchAria}
                  className="apple-glass-pill h-11 w-full rounded-full pl-10 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100 dark:placeholder:text-slate-400 sm:text-sm"
                />
              </div>

              <section
                aria-label={dict.teleport.regionAria}
                data-testid="teleport-controls"
                className="flex shrink-0 flex-nowrap items-center gap-2"
              >
                <button
                  type="button"
                  data-testid="teleport-button"
                  aria-label={formatTemplate(dict.teleport.buttonAria, {
                    mood: dict.teleport.moods[teleportMood],
                  })}
                  onClick={() => {
                    void teleportStation(undefined, stations);
                  }}
                  className="inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#3b6df6] via-indigo-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_-4px_rgba(59,109,246,0.55)] transition motion-reduce:transition-none hover:brightness-110 active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] sm:text-sm"
                >
                  <Shuffle className="h-4 w-4 shrink-0" />
                  <span>{dict.teleport.buttonLabel}</span>
                </button>

                <div className="apple-glass-pill inline-flex min-h-[44px] min-w-0 flex-1 items-center gap-1.5 rounded-full px-3 py-1.5 sm:flex-none">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <select
                    data-testid="teleport-mood-select"
                    aria-label={dict.teleport.moodSelectAria}
                    value={teleportMood}
                    onChange={(event) => {
                      setTeleportMood(event.target.value as TeleportMood);
                    }}
                    className="w-full min-w-0 cursor-pointer bg-transparent pr-1 text-xs font-semibold text-slate-800 focus:outline-none dark:text-slate-100"
                  >
                    {TELEPORT_MOODS.map((moodId) => (
                      <option
                        key={moodId}
                        value={moodId}
                        className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                      >
                        {dict.teleport.moods[moodId]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  data-testid="teleport-tuner-toggle"
                  aria-pressed={teleportTunerSoundEnabled}
                  aria-label={
                    teleportTunerSoundEnabled
                      ? dict.teleport.tunerSoundOnAria
                      : dict.teleport.tunerSoundOffAria
                  }
                  title={
                    teleportTunerSoundEnabled
                      ? dict.teleport.tunerSoundOnAria
                      : dict.teleport.tunerSoundOffAria
                  }
                  onClick={() => setTeleportTunerSoundEnabled(!teleportTunerSoundEnabled)}
                  className={`apple-glass-pill inline-flex h-11 min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-0 py-1.5 text-xs font-medium transition motion-reduce:transition-none sm:w-auto sm:px-3 ${
                    teleportTunerSoundEnabled
                      ? 'border-[#3b6df6]/35 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                      : 'text-slate-500 opacity-80 hover:bg-white hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-slate-200'
                  }`}
                >
                  <Radio className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden sm:inline">{dict.teleport.tunerSoundLabel}</span>
                </button>
              </section>
            </div>

            <StationBrowser
              stations={stations}
              loading={loadingStations}
              remoteStations={remoteStations}
              loadingRemote={loadingRemote}
              artistMatch={artistMatch}
              previewingKey={previewingKey}
              onPlayPreviewTrack={(track) => {
                void playPreviewTrack(track);
              }}
              onStopPreviewTrack={stopPreviewTrack}
              onSearchQueryChange={setSearchQuery}
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={handleSelectCategory}
              searchQuery={searchQuery}
              isOffline={isOffline}
              activeStationId={activeStation?.id ?? null}
              isPlaying={isPlaying}
              pinnedStationIds={pinnedStationIds}
              favoriteStations={favoriteStations}
              onPlayStation={handlePlayStation}
              onTogglePlayPause={() => {
                void togglePlayPause();
              }}
              onTogglePin={togglePinStation}
              onShareStation={(station) => {
                setShareModalStationOverride(station);
                setShareModalOpen(true);
              }}
              localCountryCode={activeCountryCode}
              detectedCountryCode={detectedCountryCode}
              isManualCountry={preferredCountryCode !== null}
              localCountryStations={visibleLocalStations}
              loadingLocalCountry={loadingLocalCountry}
              onSelectCountry={(code) => setPreferredCountryCode(code)}
              customStations={isLobbySafeLocked ? [] : customStations}
              onAddCustomStations={isLobbySafeLocked ? undefined : addCustomStations}
              onRemoveCustomStation={isLobbySafeLocked ? undefined : removeCustomStation}
              stationFeedback={stationFeedback}
              locallyHiddenStationIds={locallyHiddenStationIds}
              onVoteStation={(id, vote, reason) => {
                void voteStation(id, vote, reason);
              }}
              onReportBroken={(station, reason) => {
                void reportStationBroken(station, reason);
              }}
              excludeCategoryIds={GENRE_SECTION_EXCLUDED_CATEGORIES}
              hideCountryPicker
            />

            {/* Discreet cross-link bar to the other two sections */}
            <div className="apple-glass-pill flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
              <span>{shellCopy.genresCrossLinkText}</span>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveSection('passport')}
                  className="font-semibold text-[#2563eb] underline underline-offset-2 transition hover:text-[#3b6df6] dark:text-sky-300"
                >
                  {shellCopy.openPassportFolkCta} →
                </button>
                <button
                  type="button"
                  onClick={() => setActiveSection('studio')}
                  className="font-semibold text-violet-600 underline underline-offset-2 transition hover:text-violet-500 dark:text-violet-300"
                >
                  {shellCopy.openStudioCta} →
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {activeSection === 'passport' && !isLobbySafeLocked ? (
          <ListeningPassportSection
            stats={listeningPassport}
            onResetStats={resetListeningPassport}
            onPlayStation={handlePlayStation}
            incomingChallenge={incomingChallenge}
            incomingChallengeVerified={incomingChallengeVerified}
            onClearIncomingChallenge={() => {
              setIncomingChallenge(null);
              setIncomingChallengeVerified(false);
            }}
            competitionOptIn={passportCompetition.optedIn}
            competitionNickname={passportCompetition.nickname}
            competitionCountryCode={passportCompetition.countryCode}
            onCompetitionStateChange={(patch) => setPassportCompetition(patch)}
            activeCountryCode={activeCountryCode}
            detectedCountryCode={detectedCountryCode}
            isManualCountry={preferredCountryCode !== null}
            localCountryStations={visibleLocalStations}
            activeStationId={activeStation?.id ?? null}
            isPlaying={isPlaying}
            isOffline={isOffline}
            onSelectCountry={(code) => setPreferredCountryCode(code)}
            onOpenWorldMap={() => setWorldMapOpen(true)}
            onOpenStudio={() => setActiveSection('studio')}
          />
        ) : null}

        {activeSection === 'studio' || isLobbySafeLocked ? (
          <div className="space-y-4">
            {isOffline ? (
              <div
                role="status"
                className="apple-glass-pill inline-flex flex-wrap items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#2563eb] dark:text-sky-400"
              >
                <WifiOff className="h-3.5 w-3.5" />
                <span>{dict.player.offlineBadge}</span>
                <button
                  type="button"
                  onClick={() => setTravelDrawerOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6] px-2.5 py-0.5 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
                >
                  <Plane className="h-3 w-3" />
                  <span>{offlineCopy.offlineBannerCta}</span>
                </button>
              </div>
            ) : null}
            <GeneratedSoundStudioSection
              stations={stations}
              activeStation={activeStation}
              isPlaying={isPlaying}
              activeMixLayers={activeMixLayers}
              activeMixName={activeMixName}
              overlayLayers={overlayLayers}
              lobbySafeLocked={isLobbySafeLocked}
              sleepTimerMinutes={sleepTimerMinutes}
              sleepDurations={SLEEP_TIMER_DURATIONS}
              sleepCountdownNode={<SleepTimerCountdownBadge sleepEndsAtMs={sleepEndsAtMs} />}
              onSetSleepTimer={setSleepTimer}
              onPlayStation={handlePlayStation}
              onTogglePlayPause={() => {
                void togglePlayPause();
              }}
              onPlayMix={async (layers, name) => {
                if (overlayLayers.length > 0) {
                  clearOverlay();
                }
                await playSoundscapeMix(layers, name);
              }}
              onPlayRecipeWithStation={async (station, layers) => {
                await setOverlayLayers(layers);
                await playStation(station);
              }}
              onUpdateOverlayLayers={setOverlayLayers}
              onUpdateLayerVolumes={updateMixLayerVolumes}
              onStopMix={stopSoundscapeMix}
              onOpenShareModal={() => setShareModalOpen(true)}
            />
          </div>
        ) : null}
      </main>

      {beforeFooter}

      {/* Whisper-Minimal Apple Brand & Open-Source Footer */}
      <SiteBrandFooter
        onOpenHostReferral={isLobbySafeLocked ? undefined : () => setReferralModalOpen(true)}
      />

      {/* Floating Apple Liquid-Glass Capsule Player Dock */}
      <footer
        aria-label={dict.player.dockAria}
        className="pointer-events-none fixed inset-x-2 bottom-[calc(4.35rem+env(safe-area-inset-bottom,0px))] z-40 sm:inset-x-6 sm:bottom-[calc(0.75rem+env(safe-area-inset-bottom,0px))]"
      >
        {activeOfflinePackId ? (
          <div className="apple-glass-dock pointer-events-auto mx-auto flex max-w-4xl flex-col gap-2 rounded-3xl px-3 py-2 sm:px-4 sm:py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 md:flex-nowrap md:gap-2">
              <button
                type="button"
                onClick={() => setDockExpanded((prev) => !prev)}
                aria-expanded={dockExpanded}
                aria-controls={dockPanelId}
                aria-label={
                  dockExpanded ? shellCopy.hidePlayerControlsAria : shellCopy.showPlayerControlsAria
                }
                className="order-1 flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:gap-3"
              >
                <div
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}
                >
                  {activeOfflineTrack?.artworkUrl || activeOfflinePack?.artworkUrl ? (
                    <img
                      src={activeOfflineTrack?.artworkUrl ?? activeOfflinePack?.artworkUrl}
                      alt={activeOfflineTrack?.title ?? activeOfflinePack?.title ?? ''}
                      className="h-11 w-11 rounded-2xl object-cover"
                    />
                  ) : (
                    <Plane className="h-5 w-5" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {activeOfflineTrack?.title ?? activeOfflinePack?.title ?? ''}
                    </p>
                    <span className="shrink-0 rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3b6df6] dark:text-sky-300">
                      {offlineCopy.offlinePill}
                    </span>
                  </div>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {activeOfflineTrack?.artist
                      ? `${activeOfflineTrack.artist} · ${activeOfflinePack?.title ?? ''}`
                      : activeOfflinePack?.subtitle ?? ''}
                  </p>
                </div>
              </button>

              <div className="order-2 flex shrink-0 items-center gap-0.5 sm:gap-1">
                <button
                  type="button"
                  onClick={() => {
                    void playAdjacentOfflineTrack(-1);
                  }}
                  aria-label={offlineCopy.prevTrackAria}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <SkipBack className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void togglePlayPause();
                  }}
                  aria-label={isPlaying ? dict.common.pause : dict.common.play}
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3b6df6] text-white shadow-sm transition hover:bg-[#2b5ce6] md:h-11 md:w-11"
                >
                  {isPlaying ? (
                    <Pause className="h-4.5 w-4.5" />
                  ) : (
                    <Play className="h-4.5 w-4.5 translate-x-0.5 fill-current" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    void playAdjacentOfflineTrack(1);
                  }}
                  aria-label={offlineCopy.nextTrackAria}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <SkipForward className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setDockExpanded((prev) => !prev)}
                  aria-expanded={dockExpanded}
                  aria-controls={dockPanelId}
                  aria-label={
                    dockExpanded ? shellCopy.collapseControlsAria : shellCopy.expandControlsAria
                  }
                  title={
                    dockExpanded ? shellCopy.collapseControlsAria : shellCopy.expandControlsAria
                  }
                  data-testid="dock-expand-toggle"
                  className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 md:hidden dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {dockExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div
                id={dockPanelId}
                className={`${
                  dockExpanded ? 'flex' : 'hidden'
                } order-last w-full flex-wrap items-center justify-between gap-1.5 border-t border-slate-900/8 pt-2 md:order-3 md:flex md:w-auto md:flex-nowrap md:border-t-0 md:pt-0 dark:border-white/10`}
              >
                <button
                  type="button"
                  onClick={toggleOfflineShuffle}
                  aria-label={
                    offlineShuffle ? offlineCopy.shuffleOnAria : offlineCopy.shuffleOffAria
                  }
                  aria-pressed={offlineShuffle}
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition md:h-10 md:w-10 ${
                    offlineShuffle
                      ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                      : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Shuffle className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={cycleOfflineRepeatMode}
                  aria-label={
                    offlineRepeatMode === 'one'
                      ? offlineCopy.repeatOneAria
                      : offlineRepeatMode === 'all'
                        ? offlineCopy.repeatAllAria
                        : offlineCopy.repeatOffAria
                  }
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition md:h-10 md:w-10 ${
                    offlineRepeatMode !== 'off'
                      ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                      : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  {offlineRepeatMode === 'one' ? (
                    <Repeat1 className="h-4 w-4" />
                  ) : (
                    <Repeat className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setEqDrawerOpen(true)}
                  aria-label={offlineCopy.openEqAria}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-[#3b6df6] md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-400"
                >
                  <Sliders className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setVisualizerOpen(true)}
                  aria-label={dict.player.openVisualizerAria}
                  title={dict.player.openVisualizerAria}
                  data-testid="open-visualizer-button"
                  className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] md:min-h-[40px] md:min-w-[40px] ${
                    isPlaying
                      ? 'bg-gradient-to-r from-[#3b6df6] via-violet-500 to-fuchsia-500 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)] hover:brightness-110'
                      : 'border border-[#3b6df6]/25 bg-gradient-to-r from-[#3b6df6]/10 via-violet-500/10 to-fuchsia-500/10 text-[#3b6df6] hover:from-[#3b6df6]/20 hover:via-violet-500/20 hover:to-fuchsia-500/20 dark:border-violet-400/30 dark:text-sky-300'
                  }`}
                >
                  <Sparkles className={`h-3.5 w-3.5 shrink-0 ${isPlaying ? 'animate-pulse' : ''}`} />
                  <span className="hidden sm:inline">{dict.player.openVisualizerLabel}</span>
                  <Maximize2 className="hidden h-3 w-3 opacity-80 sm:inline" />
                </button>

                <CosmicGameLaunchButton onClick={openCosmicGame} />

                <div className="flex min-w-[130px] flex-1 items-center gap-1.5 pl-0.5 md:min-w-0 md:flex-none md:pl-1">
                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={muted ? dict.common.unmute : dict.common.mute}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    {muted || volume === 0 ? (
                      <VolumeX className="h-4 w-4" />
                    ) : (
                      <Volume2 className="h-4 w-4" />
                    )}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={muted ? 0 : volume}
                    onChange={(event) => setVolume(Number(event.target.value))}
                    aria-label={dict.player.volumeAria}
                    className="h-2 w-full cursor-pointer accent-[#3b6df6] md:h-1.5 md:w-20"
                  />
                </div>
              </div>
            </div>

            <OfflineProgressBar seekAria={offlineCopy.seekAria} onSeek={seekOfflineTrack} />
          </div>
        ) : (
          <div className="pointer-events-auto mx-auto flex max-w-4xl flex-col gap-2">
            {streamErrorPrompt ? (
              <div
                role="status"
                className="apple-glass flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs text-amber-950 shadow-md dark:border-amber-400/30 dark:bg-slate-900/95 dark:text-amber-200"
              >
                <span className="font-medium">
                  {formatTemplate(dict.feedback.streamErrorPrompt, {
                    station: streamErrorPrompt.stationName,
                  })}
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const target =
                        stations.find((s) => s.id === streamErrorPrompt.stationId) ??
                        activeStation;
                      if (target) {
                        void reportStationBroken(target, 'no_audio');
                      } else {
                        dismissStreamErrorPrompt();
                      }
                    }}
                    className="inline-flex min-h-9 items-center rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-rose-500"
                  >
                    {dict.feedback.markBrokenAction}
                  </button>
                  <button
                    type="button"
                    onClick={dismissStreamErrorPrompt}
                    className="inline-flex min-h-9 items-center rounded-lg px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10"
                  >
                    {dict.feedback.dismiss}
                  </button>
                </div>
              </div>
            ) : null}

            {brokenUndoToast ? (
              <div
                role="status"
                className="apple-glass flex items-center justify-between gap-2 rounded-2xl border border-slate-300/60 bg-white/95 px-3.5 py-2 text-xs text-slate-800 shadow-md dark:border-slate-700/60 dark:bg-slate-900/95 dark:text-slate-100"
              >
                <span>
                  {formatTemplate(dict.feedback.reportedBrokenToast, {
                    station: brokenUndoToast.stationName,
                  })}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      void undoReportStationBroken(brokenUndoToast.stationId);
                    }}
                    className="inline-flex min-h-9 items-center rounded-lg bg-[#3b6df6] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#2b5ce6]"
                  >
                    {dict.feedback.undo}
                  </button>
                  <button
                    type="button"
                    onClick={dismissBrokenUndoToast}
                    aria-label={dict.feedback.dismiss}
                    className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : null}

            {feedbackErrorToast === 'daily_cap' ? (
              <div
                role="status"
                className="apple-glass flex items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-800 shadow-md dark:bg-slate-900/95 dark:text-rose-200"
              >
                <span>{dict.feedback.dailyCapReached}</span>
                <button
                  type="button"
                  onClick={dismissFeedbackErrorToast}
                  aria-label={dict.feedback.dismiss}
                  className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg p-1 text-rose-500 hover:text-rose-700"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : null}

            <div className="apple-glass-dock flex flex-col gap-2 rounded-3xl px-3 py-2 sm:px-4 sm:py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5 md:flex-nowrap md:gap-2">
                <button
                  type="button"
                  onClick={() => setDockExpanded((prev) => !prev)}
                  aria-expanded={dockExpanded}
                  aria-controls={dockPanelId}
                  aria-label={
                    dockExpanded ? shellCopy.hidePlayerControlsAria : shellCopy.showPlayerControlsAria
                  }
                  className="order-1 flex min-w-0 flex-1 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:gap-3"
                >
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{
                      background: activeStation
                        ? `linear-gradient(135deg, ${activeStation.accentPrimary ?? '#60A5FA'}, ${activeStation.accentSecondary ?? '#818CF8'})`
                        : 'linear-gradient(135deg, #93C5FD, #A5B4FC)',
                    }}
                  >
                    {nowPlaying?.artworkUrl ? (
                      <img
                        src={nowPlaying.artworkUrl}
                        alt={nowPlaying.title}
                        className="h-11 w-11 rounded-2xl object-cover"
                      />
                    ) : (
                      <Radio className="h-5 w-5" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {nowPlaying?.title ?? activeStationDisplayName ?? dict.player.chooseCategoryPrompt}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {nowPlaying?.artist
                        ? `${nowPlaying.artist} · ${activeStationDisplayName ?? ''}`
                        : activeStation
                          ? isBuffering
                            ? dict.player.connecting
                            : activeStation.brandName ?? activeStation.providerId
                          : dict.player.dockIdleSubtitle}
                    </p>
                  </div>
                </button>

                <div className="order-2 flex shrink-0 items-center gap-0.5 sm:gap-1">
                  <button
                    type="button"
                    disabled={!activeStation}
                    onClick={() => toggleLikeSong()}
                    aria-label={dict.player.likeCurrentTrack}
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 md:h-10 md:w-10 ${
                      isCurrentTrackLiked
                        ? 'bg-rose-500/12 text-rose-500'
                        : 'text-slate-500 hover:bg-slate-900/5 hover:text-rose-500 dark:text-slate-300 dark:hover:bg-white/10'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isCurrentTrackLiked ? 'fill-current' : ''}`} />
                  </button>

                  <button
                    type="button"
                    disabled={!activeStation}
                    onClick={() => {
                      void togglePlayPause();
                    }}
                    aria-label={isPlaying ? dict.common.pause : dict.common.play}
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#3b6df6] text-white shadow-sm transition hover:bg-[#2b5ce6] disabled:cursor-not-allowed disabled:opacity-40 md:h-11 md:w-11"
                  >
                    {isPlaying ? (
                      <Pause className="h-4.5 w-4.5" />
                    ) : (
                      <Play className="h-4.5 w-4.5 translate-x-0.5 fill-current" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={!activeStation}
                    onClick={() => {
                      void playAdjacentStation(1);
                    }}
                    aria-label={dict.player.nextStation}
                    title={dict.player.nextStation}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <SkipForward className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    data-testid="dock-share-button"
                    disabled={!activeStation}
                    onClick={() => {
                      setShareModalStationOverride(null);
                      setShareModalOpen(true);
                    }}
                    aria-label={listenTogetherCopy.shareStationAria}
                    title={listenTogetherCopy.shareStationAria}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-[#3b6df6] disabled:cursor-not-allowed disabled:opacity-40 sm:h-11 sm:w-11 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-400"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDockExpanded((prev) => !prev)}
                  aria-expanded={dockExpanded}
                  aria-controls={dockPanelId}
                  aria-label={
                    dockExpanded ? shellCopy.collapseControlsAria : shellCopy.expandControlsAria
                  }
                  title={
                    dockExpanded ? shellCopy.collapseControlsAria : shellCopy.expandControlsAria
                  }
                  data-testid="dock-expand-toggle"
                  className={`order-3 inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition md:order-last md:h-10 md:min-w-10 md:px-3 ${
                    dockExpanded || overlayLayers.length > 0
                      ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  {dockExpanded ? (
                    <ChevronDown className="h-4 w-4 md:hidden" />
                  ) : (
                    <ChevronUp className="h-4 w-4 md:hidden" />
                  )}
                  <Waves className="hidden h-4 w-4 shrink-0 md:inline-block" />
                  <span className="hidden md:inline">{shellCopy.ambienceButtonLabel}</span>
                  {overlayLayers.length > 0 ? (
                    <span className="hidden rounded-full bg-[#3b6df6] px-1.5 py-0.5 text-[10px] font-bold text-white md:inline-flex dark:bg-sky-500 dark:text-slate-950">
                      {overlayLayers.length}
                    </span>
                  ) : null}
                </button>

                <div
                  className={`${
                    dockExpanded ? 'flex' : 'hidden'
                  } order-last w-full flex-wrap items-center justify-between gap-1.5 border-t border-slate-900/8 pt-2 md:order-3 md:flex md:w-auto md:flex-nowrap md:border-t-0 md:pt-0 dark:border-white/10`}
                >
                  <button
                    type="button"
                    disabled={!activeStation}
                    onClick={() => {
                      if (activeStation) togglePinStation(activeStation);
                    }}
                    aria-label={
                      isActiveStationPinned
                        ? dict.player.removeStationFromFavorites
                        : dict.player.saveStationToFavorites
                    }
                    title={
                      isActiveStationPinned
                        ? dict.player.removeStationFromFavorites
                        : dict.player.saveStationToFavorites
                    }
                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-40 md:h-10 md:w-10 ${
                      isActiveStationPinned
                        ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                        : 'text-slate-500 hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-400'
                    }`}
                  >
                    <Pin className={`h-4 w-4 ${isActiveStationPinned ? 'fill-current' : ''}`} />
                  </button>

                  {pomodoroIsActive ? (
                    <button
                      type="button"
                      onClick={() => setPomodoroPanelOpen(true)}
                      aria-label={dict.pomodoro.activePillAria}
                      title={dict.pomodoro.activePillAria}
                      data-testid="pomodoro-countdown-pill"
                      className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border border-[#3b6df6]/30 bg-[#3b6df6]/12 px-3 py-1.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-[#3b6df6]/20 md:min-h-[40px] dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300"
                    >
                      <Timer className="h-3.5 w-3.5 shrink-0" />
                      <span className="hidden sm:inline">
                        {pomodoroPhase === 'focus'
                          ? dict.pomodoro.phaseFocus
                          : pomodoroPhase === 'short_break'
                            ? dict.pomodoro.phaseShortBreak
                            : dict.pomodoro.phaseLongBreak}
                      </span>
                      <span className="font-mono text-xs font-bold">
                        <PomodoroCountdownText />
                      </span>
                    </button>
                  ) : null}

                  <SleepTimerDockChip
                    sleepEndsAtMs={sleepEndsAtMs}
                    ariaLabel={shellCopy.sleepChipAria}
                    onClick={() => setToolsOpen(true)}
                  />

                  <button
                    type="button"
                    onClick={() => setVisualizerOpen(true)}
                    aria-label={dict.player.openVisualizerAria}
                    title={dict.player.openVisualizerAria}
                    data-testid="open-visualizer-button"
                    className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] md:min-h-[40px] md:min-w-[40px] ${
                      isPlaying
                        ? 'bg-gradient-to-r from-[#3b6df6] via-violet-500 to-fuchsia-500 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)] hover:brightness-110'
                        : 'border border-[#3b6df6]/25 bg-gradient-to-r from-[#3b6df6]/10 via-violet-500/10 to-fuchsia-500/10 text-[#3b6df6] hover:from-[#3b6df6]/20 hover:via-violet-500/20 hover:to-fuchsia-500/20 dark:border-violet-400/30 dark:text-sky-300'
                    }`}
                  >
                    <Sparkles className={`h-3.5 w-3.5 shrink-0 ${isPlaying ? 'animate-pulse' : ''}`} />
                    <span className="hidden sm:inline">{dict.player.openVisualizerLabel}</span>
                    {isPlaying ? (
                      <span aria-hidden="true" className="hidden h-3 items-end gap-0.5 sm:inline-flex">
                        <span className="ez-eq-bar h-full w-0.5 rounded-full bg-white/90" />
                        <span className="ez-eq-bar ez-eq-bar-2 h-full w-0.5 rounded-full bg-white/90" />
                        <span className="ez-eq-bar ez-eq-bar-3 h-full w-0.5 rounded-full bg-white/90" />
                      </span>
                    ) : (
                      <Maximize2 className="hidden h-3 w-3 opacity-80 sm:inline" />
                    )}
                  </button>

                  <CosmicGameLaunchButton onClick={openCosmicGame} />

                  <div className="flex min-w-[130px] flex-1 items-center gap-1.5 pl-0.5 md:min-w-0 md:flex-none md:pl-1">
                    <button
                      type="button"
                      onClick={toggleMute}
                      aria-label={muted ? dict.common.unmute : dict.common.mute}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 md:h-10 md:w-10 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                      {muted || volume === 0 ? (
                        <VolumeX className="h-4 w-4" />
                      ) : (
                        <Volume2 className="h-4 w-4" />
                      )}
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={muted ? 0 : volume}
                      onChange={(event) => setVolume(Number(event.target.value))}
                      aria-label={dict.player.volumeAria}
                      className="h-2 w-full cursor-pointer accent-[#3b6df6] md:h-1.5 md:w-20"
                    />
                  </div>
                </div>
              </div>

              {/* Expanded Panel (below the row, all breakpoints): StationFeedbackBar + Ambience Overlay */}
              <div
                id={dockPanelId}
                className={`${
                  dockExpanded ? 'flex' : 'hidden'
                } max-h-[45dvh] flex-col gap-2 overflow-y-auto md:max-h-none md:overflow-visible ${
                  activeStation ? 'border-t border-slate-900/8 pt-2 dark:border-white/10' : ''
                }`}
              >
                {activeStation ? (
                  <div className="flex items-center justify-between">
                    <StationFeedbackBar
                      station={activeStation}
                      summary={stationFeedback[activeStation.id]}
                      onVote={(id, vote, reason) => {
                        void voteStation(id, vote, reason);
                      }}
                      onReportBroken={(station, reason) => {
                        void reportStationBroken(station, reason);
                      }}
                      compact
                    />
                  </div>
                ) : null}

                {/* Compact Radio + Ambience Overlay Quick Pills */}
                {activeStation && activeStation.providerId !== 'soundscape' ? (
                  <div
                    aria-label="Ambience Overlay"
                    data-testid="ambience-overlay-bar"
                    className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/8 pt-2 dark:border-white/10"
                  >
                    <div className="flex max-w-full flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        data-testid="weather-sync-toggle"
                        aria-pressed={weatherAmbienceEnabled}
                        aria-label={
                          weatherAmbienceEnabled && weatherAmbienceInfo
                            ? formatTemplate(dict.weather.syncActiveAria, {
                                condition: dict.weather.categories[weatherAmbienceInfo.category],
                                temp: Math.round(weatherAmbienceInfo.temperatureC),
                              })
                            : dict.weather.syncToggleAria
                        }
                        title={dict.weather.privacyHint}
                        onClick={() => {
                          void toggleWeatherAmbienceSync(activeCountryCode);
                        }}
                        className={`apple-glass-pill inline-flex min-h-[44px] min-w-[44px] max-w-full flex-wrap items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold transition ${
                          weatherAmbienceEnabled
                            ? weatherAmbienceStatus === 'offline' ||
                              weatherAmbienceStatus === 'error' ||
                              (isOffline && !weatherAmbienceInfo)
                              ? 'border-amber-500/40 bg-amber-500/12 text-amber-800 hover:bg-amber-500/20 dark:border-amber-400/40 dark:bg-amber-400/15 dark:text-amber-200'
                              : 'border-[#3b6df6]/40 bg-[#3b6df6]/14 text-[#3b6df6] shadow-xs hover:bg-[#3b6df6]/22 dark:border-sky-400/45 dark:bg-sky-400/18 dark:text-sky-200'
                            : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                        }`}
                      >
                        {weatherAmbienceEnabled && weatherAmbienceInfo ? (
                          <>
                            <span aria-hidden="true" className="text-sm leading-none">
                              {getWeatherCategoryEmoji(weatherAmbienceInfo.category)}
                            </span>
                            <span className="font-mono font-bold">
                              {Math.round(weatherAmbienceInfo.temperatureC)}°C
                            </span>
                            {weatherAmbienceInfo.layers[0] ? (
                              <span
                                data-testid="weather-soundscape-badge"
                                className="max-w-[130px] truncate rounded-full bg-[#3b6df6] px-2 py-0.5 text-[10px] font-bold text-white sm:max-w-[180px] dark:bg-sky-500 dark:text-slate-950"
                              >
                                {dict.categories.soundscapes[weatherAmbienceInfo.layers[0].id]?.name ??
                                  weatherAmbienceInfo.layers[0].id}
                              </span>
                            ) : null}
                          </>
                        ) : weatherAmbienceEnabled &&
                          !weatherAmbienceLoading &&
                          (isOffline ||
                            weatherAmbienceStatus === 'offline' ||
                            weatherAmbienceStatus === 'error') ? (
                          <>
                            <CloudSun className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
                            <span data-testid="weather-sync-fallback-status">
                              {isOffline || weatherAmbienceStatus === 'offline'
                                ? `${dict.weather.syncLabel} · Offline`
                                : `${dict.weather.syncLabel} · Unavailable`}
                            </span>
                          </>
                        ) : (
                          <>
                            <CloudSun
                              className={`h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400 ${
                                weatherAmbienceLoading ? 'animate-pulse motion-reduce:animate-none' : ''
                              }`}
                            />
                            <span>
                              {weatherAmbienceLoading
                                ? dict.weather.syncingStatus
                                : dict.weather.syncLabel}
                            </span>
                          </>
                        )}
                      </button>

                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        Ambience:
                      </span>
                      {AMBIENCE_OVERLAY_QUICK_PILLS.map((pill) => {
                        const isOverlayActive = overlayLayers.some((l) => l.id === pill.id);
                        return (
                          <button
                            key={pill.id}
                            type="button"
                            aria-pressed={isOverlayActive}
                            onClick={() => {
                              void toggleOverlayLayer(pill.id, pill.defaultGain);
                            }}
                            className={`inline-flex min-h-9 items-center rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                              isOverlayActive
                                ? 'bg-[#3b6df6] text-white shadow-xs'
                                : 'bg-slate-900/5 text-slate-700 hover:bg-slate-900/10 dark:bg-white/10 dark:text-slate-200 dark:hover:bg-white/15'
                            }`}
                          >
                            {pill.label}
                          </button>
                        );
                      })}
                      {overlayLayers.length > 0 ? (
                        <button
                          type="button"
                          onClick={clearOverlay}
                          aria-label="Clear ambience overlay"
                          className="inline-flex min-h-9 items-center rounded-full px-3 py-1 text-[11px] font-medium text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                        >
                          Off
                        </button>
                      ) : null}
                    </div>

                    {overlayLayers.length > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <Volume2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.01}
                          value={overlayVolume}
                          onChange={(event) => setOverlayVolume(Number(event.target.value))}
                          aria-label="Ambience overlay volume"
                          className="h-2 w-24 cursor-pointer accent-[#3b6df6] sm:h-1.5 sm:w-20"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </footer>

      <ShellToolsSheet
        open={toolsOpen}
        onClose={() => setToolsOpen(false)}
        triggerRef={toolsTriggerRef}
        sleepTimerMinutes={sleepTimerMinutes}
        sleepDurations={SLEEP_TIMER_DURATIONS}
        sleepCountdownNode={<SleepTimerCountdownBadge sleepEndsAtMs={sleepEndsAtMs} />}
        onSetSleepTimer={setSleepTimer}
        activeMixCount={activeMixLayers.length}
        dspActive={dspActive}
        downloadedPacksCount={downloadedPacks.length}
        onOpenMix={() => setMixModalOpen(true)}
        onOpenEq={() => setEqDrawerOpen(true)}
        onOpenTravelPacks={() => setTravelDrawerOpen(true)}
        pomodoroIsActive={pomodoroIsActive}
        pomodoroCountdownNode={<PomodoroCountdownText />}
        onOpenPomodoro={() => setPomodoroPanelOpen(true)}
        wakeAlarmTimeHHMM={wakeAlarm.timeHHMM}
        wakeAlarmEnabledOrSnoozed={wakeAlarm.enabled || alarmSnoozedUntilMs !== null}
        wakeAlarmRinging={alarmRinging}
        onOpenAlarm={() => setAlarmModalOpen(true)}
        circadianEnabled={circadianEnabled}
        activeCircadianSlotLabel={activeCircadianSlotLabel}
        onOpenCircadian={() => setCircadianModalOpen(true)}
        onOpenBedside={() => setBedsideOpen(true)}
        recentlyPlayedCount={recentlyPlayed.length}
        onOpenRecentlyPlayed={() => setRecentDrawerOpen(true)}
        activeHeaderShieldId={activeHeaderShieldId}
        activeHeaderShieldTitle={activeHeaderShieldTitle}
        passportLevel={passportCompetitionProfile.level.level}
        onOpenPassport={() => setPassportModalOpen(true)}
        pipActive={pipActive}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        onTogglePip={() => {
          void handleToggleDocumentPip();
        }}
        onOpenWorldMap={() => setWorldMapOpen(true)}
      />

      {/* 10-Band EQ Drawer — Luminous Frosted Apple Glass */}
      {eqDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-end bg-slate-900/20 backdrop-blur-sm sm:items-stretch dark:bg-slate-950/60"
          role="dialog"
          aria-modal="true"
          aria-label={dict.player.eqTitle}
        >
          <div className="apple-glass flex max-h-[92dvh] w-full max-w-md flex-col overflow-y-auto overflow-x-hidden rounded-t-2xl p-4 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:h-full sm:max-h-none sm:rounded-none sm:p-6 sm:pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
            <div className="flex items-center justify-between border-b border-slate-900/10 pb-4 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Sliders className="h-5 w-5 text-[#3b6df6] dark:text-sky-400" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900 dark:text-white">{dict.player.eqTitle}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {dspActive ? dict.player.eqDspActive : dict.player.eqDspSupported}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEqDrawerOpen(false)}
                aria-label={dict.player.eqCloseAria}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <label htmlFor="eq-preset-select" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                {dict.player.eqPresetLabel}
              </label>
              <select
                id="eq-preset-select"
                value={activeEqPresetId}
                onChange={(event) => setEqPreset(event.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-slate-900/10 bg-white/80 px-3 py-2 text-sm text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900/80 dark:text-slate-100"
              >
                {BUILTIN_EQ_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
                    {dict.player.eqPresets[preset.id as BuiltinEqPresetId] ?? preset.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 min-h-[220px] flex-1 space-y-3 overflow-y-auto pr-1">
              {eqBands.map((band: EqBandGain) => (
                <div key={band.frequencyHz} className="flex items-center gap-3">
                  <span className="w-11 text-right font-mono text-xs text-slate-500 dark:text-slate-400">
                    {formatFreq(band.frequencyHz)}Hz
                  </span>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.5}
                    value={band.gainDb}
                    onChange={(event) => setEqBandGain(band.frequencyHz, Number(event.target.value))}
                    aria-label={formatTemplate(dict.player.eqBandGainAria, {
                      hz: band.frequencyHz,
                    })}
                    className="h-1.5 flex-1 cursor-pointer accent-[#3b6df6]"
                  />
                  <span className="w-12 text-right font-mono text-xs font-medium text-[#3b6df6] dark:text-sky-400">
                    {band.gainDb > 0 ? `+${band.gainDb}` : band.gainDb} dB
                  </span>
                </div>
              ))}
            </div>

            {/* Per-Station Volume Trim & Smooth Crossfade */}
            <div className="mt-4 space-y-3 border-t border-slate-900/10 pt-4 dark:border-white/10">
              <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3 dark:border-white/10 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="web-station-gain-slider"
                    className="text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    {dict.player.stationGainLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#3b6df6]/10 px-2 py-0.5 font-mono text-xs font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                      {(() => {
                        const activeGain = activeStation
                          ? (stationVolumeOffsets[activeStation.id] ?? 0)
                          : 0;
                        return `${activeGain > 0 ? `+${activeGain.toFixed(1)}` : activeGain.toFixed(1)} dB`;
                      })()}
                    </span>
                    <button
                      type="button"
                      disabled={!activeStation || (stationVolumeOffsets[activeStation.id] ?? 0) === 0}
                      onClick={() => {
                        if (activeStation) {
                          resetStationVolumeOffset(activeStation.id);
                        }
                      }}
                      className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-900/10 bg-white/80 px-3 text-xs font-medium text-slate-700 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {dict.player.stationGainReset}
                    </button>
                  </div>
                </div>
                {activeStation ? (
                  <input
                    id="web-station-gain-slider"
                    type="range"
                    min={-12}
                    max={6}
                    step={0.5}
                    value={stationVolumeOffsets[activeStation.id] ?? 0}
                    aria-label={dict.player.stationGainAria}
                    onChange={(event) =>
                      setStationVolumeOffset(activeStation.id, Number(event.target.value))
                    }
                    className="mt-2 h-2 min-h-[44px] w-full cursor-pointer accent-[#3b6df6]"
                  />
                ) : (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    {dict.player.stationGainNoStation}
                  </p>
                )}
              </div>

              <div className="rounded-2xl border border-slate-900/10 bg-white/60 p-3 dark:border-white/10 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                    {dict.player.crossfadeLabel}
                  </span>
                  <div
                    className="grid w-full grid-cols-2 gap-1.5 sm:w-auto sm:grid-cols-4"
                    role="group"
                    aria-label={dict.player.crossfadeLabel}
                  >
                    {(
                      [
                        { ms: 0, label: dict.player.crossfadeOff },
                        { ms: 1500, label: '1.5s' },
                        { ms: 3000, label: '3s' },
                        { ms: 5000, label: '5s' },
                      ] as const
                    ).map((option) => {
                      const selected = crossfadeMs === option.ms;
                      return (
                        <button
                          key={option.ms}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => setCrossfadeMs(option.ms)}
                          className={`min-h-[44px] min-w-[44px] rounded-xl px-3 text-xs font-medium transition ${
                            selected
                              ? 'bg-[#3b6df6] text-white shadow-sm shadow-[#3b6df6]/30'
                              : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Audiophile Headphone Crossfeed & Analog Warmth DSP */}
              <AudiophileDspControls
                locale={locale}
                dspActive={dspActive}
                crossfeedPreset={crossfeedPreset}
                warmthMode={warmthMode}
                onSelectCrossfeedPreset={setCrossfeedPreset}
                onSelectWarmthMode={setWarmthMode}
              />
            </div>
          </div>
        </div>
      ) : null}

      <LikedSongsDrawer
        open={likedDrawerOpen}
        onClose={() => setLikedDrawerOpen(false)}
        likedSongs={likedSongs}
        recentlyPlayed={recentlyPlayed}
        previewingKey={previewingKey}
        onPlayPreview={(song) => {
          void playPreviewTrack(song);
        }}
        onStopPreview={stopPreviewTrack}
        onRemoveSong={(song) => toggleLikeSong(song)}
        onToggleLikeTrack={(track) => toggleLikeSong(track)}
        onClearRecentlyPlayed={clearRecentlyPlayed}
      />

      <RecentlyPlayedDrawer
        open={recentDrawerOpen}
        onClose={() => setRecentDrawerOpen(false)}
        recentlyPlayed={recentlyPlayed}
        likedSongs={likedSongs}
        onToggleLikeTrack={(track) => toggleLikeSong(track)}
        onReplayStation={handleReplayStationFromHistory}
        onClearRecentlyPlayed={clearRecentlyPlayed}
      />

      <ConnectedTravelPacksDrawer
        open={travelDrawerOpen}
        onClose={() => setTravelDrawerOpen(false)}
        isOffline={isOffline}
        downloadedPacks={downloadedPacks}
        activeOfflinePackId={activeOfflinePackId}
        activeOfflineTrackIndex={activeOfflineTrackIndex}
        isPlaying={isPlaying}
        offlineStorageBytes={offlineStorageBytes}
        onDownloadPack={(packOrId) => {
          void downloadOfflinePack(packOrId);
        }}
        onCancelDownload={(packId) => {
          cancelOfflineDownload(packId);
        }}
        onDeletePack={(packId) => {
          void deleteOfflinePack(packId);
        }}
        onPlayPackTrack={(packId, trackIndex) => {
          void playOfflinePackTrack(packId, trackIndex);
        }}
        onTogglePlayPause={() => {
          void togglePlayPause();
        }}
      />

      <WebShareModal
        open={shareModalOpen}
        onClose={() => {
          setShareModalOpen(false);
          setShareModalStationOverride(null);
        }}
        track={
          shareModalStationOverride && shareModalStationOverride.id !== activeStation?.id
            ? null
            : nowPlaying
        }
        station={shareModalStationOverride ?? activeStation}
        activeMixLayers={shareModalStationOverride ? [] : activeMixLayers}
        overlayLayers={shareModalStationOverride ? [] : overlayLayers}
        blockedAdsCount={blockedAdsCount}
        ambassadorCode={ambassadorCode}
        lobbySafeLocked={isLobbySafeLocked}
      />

      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        canNativeInstall={canNativeInstall}
        isIos={isIos}
        installedJustNow={installedJustNow}
        onTriggerNativeInstall={triggerNativeInstall}
        stayName={stayName}
      />

      <MixBuilderModal
        open={mixModalOpen}
        onClose={() => setMixModalOpen(false)}
        activeMixLayers={activeMixLayers}
        activeMixName={activeMixName}
        isPlayingMix={activeStation?.id === 'soundscape:mix' && isPlaying}
        lobbySafeLocked={isLobbySafeLocked}
        activeStation={activeStation}
        overlayLayers={overlayLayers}
        stations={isOffline ? [] : stations}
        onPlayMix={async (layers, name) => {
          if (overlayLayers.length > 0) {
            clearOverlay();
          }
          await playSoundscapeMix(layers, name);
        }}
        onPlayRecipeWithStation={async (station, layers) => {
          await setOverlayLayers(layers);
          await playStation(station);
        }}
        onUpdateOverlayLayers={setOverlayLayers}
        onUpdateLayerVolumes={updateMixLayerVolumes}
        onStopMix={stopSoundscapeMix}
        onOpenShareModal={() => setShareModalOpen(true)}
      />

      <HostReferralModal
        open={referralModalOpen}
        onClose={() => setReferralModalOpen(false)}
        ambassadorCode={ambassadorCode}
        onSaveAmbassadorCode={setAmbassadorCode}
        stayName={stayName}
        activeStationId={activeStation?.id ?? null}
        isPlaying={isPlaying}
        onPlayDemoSoundscape={playStation}
        onTogglePlayPause={togglePlayPause}
      />

      <AccountSyncModal
        open={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        configured={googleConfigured}
        loadingSession={loadingSession}
        user={syncUser}
        syncStatus={syncStatus}
        lastSyncedAtIso={lastSyncedAtIso}
        syncError={syncError}
        authError={authError}
        pinnedCount={pinnedStationIds.length}
        likedCount={likedSongs.length}
        onSignIn={signIn}
        onSignOut={signOut}
        onSyncNow={syncNow}
        onExportBackup={exportBackupJson}
        onImportBackup={importBackupJson}
        onDismissAuthError={clearAuthError}
      />

      <ListeningPassportModal
        open={passportModalOpen}
        onClose={() => setPassportModalOpen(false)}
        stats={listeningPassport}
        onResetStats={resetListeningPassport}
        onPlayStation={(station) => {
          void playStation(station);
          setPassportModalOpen(false);
        }}
        incomingChallenge={incomingChallenge}
        incomingChallengeVerified={incomingChallengeVerified}
        onClearIncomingChallenge={() => {
          setIncomingChallenge(null);
          setIncomingChallengeVerified(false);
        }}
        competitionOptIn={passportCompetition.optedIn}
        competitionNickname={passportCompetition.nickname}
        competitionCountryCode={passportCompetition.countryCode}
        onCompetitionStateChange={(patch) => setPassportCompetition(patch)}
      />

      <WakeUpAlarmRingingBanner
        open={alarmRinging}
        wakeAlarm={wakeAlarm}
        activeStation={activeStation}
        fallbackActive={alarmFallbackActive}
        onSnooze={() => snoozeWakeAlarm()}
        onDismiss={() => dismissWakeAlarm()}
      />

      <WakeUpAlarmModal
        open={alarmModalOpen}
        onClose={() => setAlarmModalOpen(false)}
        wakeAlarm={wakeAlarm}
        stations={stations}
        alarmSnoozedUntilMs={alarmSnoozedUntilMs}
        lobbySafeLocked={isLobbySafeLocked}
        onUpdateWakeAlarm={updateWakeAlarm}
        onTestFade={() => {
          void triggerWakeAlarmNow();
        }}
      />

      <CircadianScheduleModal
        open={circadianModalOpen}
        onClose={() => setCircadianModalOpen(false)}
        circadianEnabled={circadianEnabled}
        circadianSlots={circadianSlots}
        circadianPausedSlotId={circadianPausedSlotId}
        stations={stations}
        lobbySafeLocked={isLobbySafeLocked}
        onToggleEnabled={setCircadianEnabled}
        onUpdateSlot={updateCircadianSlot}
        onApplySlotNow={(slotId) => {
          void applyCircadianSlotNow(slotId);
        }}
        onResetDefaults={resetCircadianDefaults}
      />

      <WorldRadioMapModal
        open={worldMapOpen}
        onClose={() => setWorldMapOpen(false)}
        stations={stations}
        activeStationId={activeStation?.id ?? null}
        isPlaying={isPlaying}
        initialHubId={worldMapHubId}
        lobbySafeLocked={isLobbySafeLocked}
        onPlayStation={(station) => {
          void playStation(station);
        }}
        onFilterCountry={(countryCode) => {
          setPreferredCountryCode(countryCode);
          setActiveSection('passport');
        }}
      />

      <ConnectedPomodoroPanel
        open={pomodoroPanelOpen}
        onClose={() => setPomodoroPanelOpen(false)}
        autoFocusAmbience={pomodoroAutoFocusAmbience}
        chimeEnabled={pomodoroChimeEnabled}
        lobbySafeLocked={isLobbySafeLocked}
        onStart={() => startPomodoro()}
        onPause={() => pausePomodoro()}
        onResume={() => resumePomodoro()}
        onReset={() => resetPomodoro()}
        onSkipPhase={() => skipPomodoroPhase()}
        onSelectPreset={(presetId, customMinutes) => setPomodoroPreset(presetId, customMinutes)}
        onToggleAutoFocusAmbience={setPomodoroAutoFocusAmbience}
        onToggleChimeEnabled={setPomodoroChimeEnabled}
      />

      <MusicVisualizerOverlay
        open={visualizerOpen}
        gameLaunchNonce={cosmicGameLaunchNonce}
        onClose={() => setVisualizerOpen(false)}
        activeStation={activeStation}
        nowPlaying={nowPlaying}
        offlineTrackTitle={activeOfflineTrack?.title ?? activeOfflinePack?.title ?? null}
        offlineTrackSubtitle={
          activeOfflinePackId
            ? activeOfflineTrack?.artist
              ? `${activeOfflineTrack.artist} · ${activeOfflinePack?.title ?? ''}`
              : activeOfflinePack?.subtitle ?? null
            : null
        }
        offlineArtworkUrl={activeOfflineTrack?.artworkUrl ?? activeOfflinePack?.artworkUrl ?? null}
        isPlaying={isPlaying}
        dspActive={dspActive}
        volume={volume}
        muted={muted}
        isCurrentTrackLiked={isCurrentTrackLiked}
        canLikeTrack={Boolean(nowPlaying && !activeOfflinePackId)}
        onTogglePlayPause={() => {
          void togglePlayPause();
        }}
        onPrevious={() => {
          if (activeOfflinePackId) {
            void playAdjacentOfflineTrack(-1);
          } else {
            void playAdjacentStation(-1);
          }
        }}
        onNext={() => {
          if (activeOfflinePackId) {
            void playAdjacentOfflineTrack(1);
          } else {
            void playAdjacentStation(1);
          }
        }}
        onToggleLike={() => toggleLikeSong()}
        onSetVolume={setVolume}
        onToggleMute={toggleMute}
      />

      <BedsideClockOverlay
        open={bedsideOpen}
        onClose={() => setBedsideOpen(false)}
        activeStation={activeStation}
        nowPlaying={nowPlaying}
        offlineTrackTitle={activeOfflineTrack?.title ?? activeOfflinePack?.title ?? null}
        offlineTrackSubtitle={
          activeOfflinePackId
            ? activeOfflineTrack?.artist
              ? `${activeOfflineTrack.artist} · ${activeOfflinePack?.title ?? ''}`
              : activeOfflinePack?.subtitle ?? null
            : null
        }
        activeMixName={activeMixName}
        overlayLayers={overlayLayers}
        isPlaying={isPlaying}
        sleepEndsAtMs={sleepEndsAtMs}
        wakeAlarm={wakeAlarm}
        alarmSnoozedUntilMs={alarmSnoozedUntilMs}
        onTogglePlayPause={() => {
          void togglePlayPause();
        }}
        onAddSleepMinutes={(minutesToAdd) => {
          setSleepTimer(
            computeNextSleepExtensionMinutes(sleepEndsAtMs, minutesToAdd, Date.now()),
          );
        }}
      />

      {pipNotice ? (
        <div
          role="status"
          aria-live="polite"
          data-testid="pip-unsupported-notice"
          className="fixed bottom-24 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-2.5 rounded-2xl border border-[#3b6df6]/25 bg-white/95 px-4 py-3 text-xs text-slate-800 shadow-xl backdrop-blur-xl dark:border-sky-400/30 dark:bg-slate-900/95 dark:text-slate-100"
        >
          <PictureInPicture2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
          <p className="min-w-0 flex-1 leading-relaxed">{pipNotice}</p>
          <button
            type="button"
            onClick={() => setPipNotice(null)}
            aria-label={commandPaletteCopy.closeAria}
            className="inline-flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      <WebCommandPalette
        open={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        stations={stations}
        locale={locale}
        onExecuteCommand={handleExecuteCommandPaletteAction}
        onSelectStation={(station) => {
          void playStation(station);
        }}
        onSelectSoundscape={(station) => {
          void playStation(station);
        }}
        onSelectRecipe={handleSelectRecipeFromPalette}
        onSelectCountry={(countryCode) => {
          setPreferredCountryCode(countryCode);
          setActiveSection('passport');
        }}
        onSelectCategory={(categoryId) => {
          setActiveSection('genres');
          setSelectedCategoryId(categoryId);
          setSearchQuery('');
        }}
      />

      {/* Mobile Bottom 3-Tab Navigation Bar */}
      <nav
        role="tablist"
        aria-label={shellCopy.sectionsNavAria}
        data-testid="mobile-section-tabs"
        className="ez-safe-bottom fixed inset-x-0 bottom-0 z-40 flex items-center gap-1 border-t border-white/70 bg-white/85 px-2 py-1.5 backdrop-blur-2xl sm:hidden dark:border-white/10 dark:bg-[#0d1426]/90"
      >
        {(
          [
            {
              id: 'genres' as const,
              label: shellCopy.sectionGenresShort,
              icon: <Radio className="h-4 w-4 shrink-0" />,
              disabled: isLobbySafeLocked,
            },
            {
              id: 'passport' as const,
              label: shellCopy.sectionPassportShort,
              icon: <Globe className="h-4 w-4 shrink-0" />,
              disabled: isLobbySafeLocked,
            },
            {
              id: 'studio' as const,
              label: shellCopy.sectionStudioShort,
              icon: <Sparkles className="h-4 w-4 shrink-0" />,
              disabled: false,
            },
          ] as const
        ).map((tab) => {
          const isSelected = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              disabled={tab.disabled}
              data-testid={`mobile-section-tab-${tab.id}`}
              onClick={() => setActiveSection(tab.id)}
              className={`flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                isSelected
                  ? 'bg-[#3b6df6]/12 text-[#2563eb] dark:bg-sky-400/18 dark:text-sky-300'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab.icon}
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
