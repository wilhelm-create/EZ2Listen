'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import type { EqBandGain, Station } from '@ez2listen/core';
import { BUILTIN_EQ_PRESETS } from '@ez2listen/core';
import {
  Clock,
  Download,
  Heart,
  Pause,
  Play,
  Radio,
  Search,
  Share2,
  ShieldCheck,
  SkipForward,
  Sliders,
  Smartphone,
  Sparkles,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { useWebPlayerStore } from '../lib/web-store';
import {
  parseWelcomePreset,
  sanitizeStayName,
  type WelcomePreset,
} from '../lib/stay-params';
import {
  StationBrowser,
  type ProviderTabId,
  type QuickModeId,
} from './StationBrowser';
import { LikedSongsDrawer } from './LikedSongsDrawer';
import { WebShareModal } from './WebShareModal';
import { InstallAppModal, useInstallPwa } from './InstallAppModal';
import { SiteBrandFooter } from './SiteBrandFooter';

export interface WebPlayerShellProps {
  initialStations: Station[];
  initialStayName?: string | null;
  initialPreset?: WelcomePreset | null;
}

const SLEEP_TIMER_OPTIONS: readonly { label: string; minutes: number | null }[] = [
  { label: 'Sleep: Off', minutes: null },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '45 min', minutes: 45 },
  { label: '60 min', minutes: 60 },
  { label: '90 min', minutes: 90 },
];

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

function presetToInitialFilters(preset: WelcomePreset | null | undefined): {
  quickMode: QuickModeId | null;
  searchQuery: string;
} {
  switch (preset) {
    case 'sleep':
      return { quickMode: 'sleep-shield', searchQuery: '' };
    case 'chill':
      return { quickMode: 'focus-nomad', searchQuery: '' };
    case 'jazz':
      return { quickMode: null, searchQuery: 'jazz' };
    case 'classical':
      return { quickMode: null, searchQuery: 'classical' };
    default:
      return { quickMode: null, searchQuery: '' };
  }
}

export function WebPlayerShell({
  initialStations,
  initialStayName = null,
  initialPreset = null,
}: WebPlayerShellProps): React.ReactElement {
  const {
    stations: storeStations,
    loadingStations,
    activeStation,
    nowPlaying,
    isPlaying,
    isBuffering,
    dspActive,
    adShieldActive,
    adShieldReason,
    blockedAdsCount,
    likedSongs,
    pinnedStationIds,
    volume,
    muted,
    strictAdFreeOnly,
    activeEqPresetId,
    eqBands,
    sleepTimerMinutes,
    sleepEndsAtMs,
    previewingKey,
    loadStations,
    playStation,
    togglePlayPause,
    triggerManualAdSkip,
    toggleLikeSong,
    togglePinStation,
    setVolume,
    toggleMute,
    setStrictAdFreeOnly,
    setEqPreset,
    setEqBandGain,
    setSleepTimer,
    playPreviewTrack,
    stopPreviewTrack,
    refreshNowPlaying,
  } = useWebPlayerStore();

  const initialFilterState = presetToInitialFilters(initialPreset);
  const [quickMode, setQuickMode] = useState<QuickModeId | null>(initialFilterState.quickMode);
  const [activeTab, setActiveTab] = useState<ProviderTabId>('all-zero-ad');
  const [searchQuery, setSearchQuery] = useState(initialFilterState.searchQuery);
  const [stayName, setStayName] = useState<string | null>(sanitizeStayName(initialStayName));
  const [likedDrawerOpen, setLikedDrawerOpen] = useState(false);
  const [eqDrawerOpen, setEqDrawerOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const {
    canNativeInstall,
    isStandalone,
    isIos,
    installedJustNow,
    triggerNativeInstall,
  } = useInstallPwa();

  const stations = useMemo(
    () => (storeStations.length > initialStations.length ? storeStations : initialStations.length > 0 ? initialStations : storeStations),
    [storeStations, initialStations],
  );

  // Sync `?stay=` and `?preset=` from browser URL on mount (supports client/offline navigation too)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const stayFromUrl = sanitizeStayName(params.get('stay'));
    if (stayFromUrl) {
      setStayName(stayFromUrl);
    }
    const presetFromUrl = parseWelcomePreset(params.get('preset'));
    if (presetFromUrl && !initialPreset) {
      const mapped = presetToInitialFilters(presetFromUrl);
      setQuickMode(mapped.quickMode);
      if (mapped.searchQuery) {
        setSearchQuery(mapped.searchQuery);
      }
    }
  }, [initialPreset]);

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
    void loadStations();
  }, [loadStations]);

  useEffect(() => {
    if (!activeStation || !isPlaying) return;
    const intervalId = window.setInterval(() => {
      void refreshNowPlaying();
    }, 15000);
    return () => window.clearInterval(intervalId);
  }, [activeStation, isPlaying, refreshNowPlaying]);

  useEffect(() => {
    if (!sleepEndsAtMs) return;
    setNowMs(Date.now());
    const tick = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(tick);
  }, [sleepEndsAtMs]);

  const sleepCountdown = useMemo(
    () => formatRemainingSleep(sleepEndsAtMs, nowMs),
    [sleepEndsAtMs, nowMs],
  );

  const isCurrentTrackLiked = useMemo(() => {
    if (!nowPlaying) return false;
    return likedSongs.some((song) => song.canonicalKey === nowPlaying.canonicalKey);
  }, [likedSongs, nowPlaying]);

  const handlePlayStation = (station: Station): void => {
    void playStation(station);
  };

  return (
    <div className="ez-mesh-bg flex min-h-screen flex-col pb-28 text-slate-100">
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-600/30">
                <Radio className="h-5 w-5" />
              </div>
              <div>
                <span className="block text-sm font-bold tracking-tight text-white">EZ2Listen</span>
                <span className="block text-[11px] text-sky-300">Zero-Ad Radio · Travel Soundscapes</span>
              </div>
            </Link>

            <nav className="hidden items-center gap-4 text-sm text-slate-300 md:flex">
              <Link href="/" className="font-medium text-white">
                Player
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center gap-1 transition hover:text-blue-400"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download</span>
              </Link>
              <Link href="/broadcasters" className="transition hover:text-blue-400">
                Broadcasters
              </Link>
              <Link href="/privacy" className="transition hover:text-blue-400">
                Privacy
              </Link>
            </nav>
          </div>

          <div className="flex flex-1 flex-wrap items-center justify-end gap-2 sm:flex-initial">
            <div className="relative w-full max-w-xs sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search stations, genres..."
                aria-label="Search stations"
                className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-9 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none sm:text-sm"
              />
            </div>

            {!isStandalone ? (
              <button
                type="button"
                onClick={() => setInstallModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-blue-500/50 bg-blue-600/20 px-3 py-2 text-xs font-semibold text-sky-200 transition hover:bg-blue-600/35 hover:text-white"
              >
                <Smartphone className="h-3.5 w-3.5 text-sky-300" />
                <span>Install App</span>
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => setStrictAdFreeOnly(!strictAdFreeOnly)}
              aria-pressed={strictAdFreeOnly}
              title="Show only verified zero-ad and royalty-free stations"
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                strictAdFreeOnly
                  ? 'border-blue-500/60 bg-blue-600/20 text-blue-200'
                  : 'border-slate-800 bg-slate-900/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-blue-400" />
              <span className="hidden sm:inline">0% Ads</span>
            </button>

            {/* Sleep Timer — visible on Mobile (< 1024px) AND Desktop */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-300">
              <Clock className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <select
                aria-label="Sleep Timer"
                value={sleepTimerMinutes ?? ''}
                onChange={(event) => {
                  const raw = event.target.value;
                  setSleepTimer(raw ? Number(raw) : null);
                }}
                className="bg-transparent text-xs font-medium text-slate-200 focus:outline-none"
              >
                {SLEEP_TIMER_OPTIONS.map((opt) => (
                  <option
                    key={opt.label}
                    value={opt.minutes ?? ''}
                    className="bg-slate-950 text-slate-100"
                  >
                    {opt.label}
                  </option>
                ))}
              </select>
              {sleepCountdown ? (
                <span
                  aria-live="polite"
                  className="rounded-md bg-blue-500/20 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-sky-300"
                >
                  {sleepCountdown}
                </span>
              ) : null}
            </div>

            <button
              type="button"
              onClick={() => setEqDrawerOpen(true)}
              aria-label="Open 10-band Equalizer"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white"
            >
              <Sliders className="h-4 w-4 text-sky-400" />
              <span className="hidden xl:inline">EQ</span>
            </button>

            <button
              type="button"
              onClick={() => setLikedDrawerOpen(true)}
              aria-label="Open Liked Songs"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-blue-500/50 hover:text-white"
            >
              <Heart className="h-4 w-4 text-rose-400" />
              <span>{likedSongs.length}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {/* Hero Positioning */}
        <section className="mb-6 rounded-3xl border border-blue-500/20 bg-slate-950/55 px-5 py-5 backdrop-blur-md sm:px-7 sm:py-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-3xl">
              <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                Zero-Ad World Radio &amp; Travel Soundscapes — Free for Everyone
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                Lossless FLAC world radio at your desk, focus on the move, and offline sleep soundscapes in any bed or
                flight. 100% free, open-source &amp; ad-free.
              </p>
            </div>

            {isOffline ? (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-2xl border border-sky-400/40 bg-sky-950/55 px-3.5 py-2 text-xs font-semibold text-sky-200"
              >
                <WifiOff className="h-4 w-4 shrink-0 text-sky-300" />
                <span>Offline / Airplane Mode — Procedural Travel &amp; Sleep Soundscapes Active</span>
              </div>
            ) : null}
          </div>
        </section>

        {/* Warm ?stay=<property> Guest Welcome Banner */}
        {stayName ? (
          <div
            role="status"
            className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/35 bg-gradient-to-r from-blue-950/60 via-indigo-950/50 to-slate-950/60 px-4 py-3.5 text-xs text-sky-100 sm:text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-sky-300" />
              <p>
                Welcome, guest of <strong className="font-semibold text-white">{stayName}</strong> — Enjoy free,
                ad-free travel &amp; sleep audio during your stay and on every trip.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStayName(null)}
              aria-label="Dismiss welcome message"
              className="rounded-lg p-1 text-sky-300/80 transition hover:bg-slate-800/70 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {adShieldActive ? (
          <div className="mb-6 flex items-center justify-between gap-3 rounded-2xl border border-indigo-500/40 bg-indigo-950/40 px-4 py-3 text-xs text-indigo-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-300" />
              <span>
                <strong>Ad-Shield Bridge Active:</strong>{' '}
                {adShieldReason ?? 'Break masked with calm soundscape.'}
                {blockedAdsCount > 0 ? ` (${blockedAdsCount} shielded)` : ''}
              </span>
            </div>
          </div>
        ) : null}

        <StationBrowser
          stations={stations}
          loading={loadingStations}
          quickMode={quickMode}
          onQuickModeChange={setQuickMode}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          searchQuery={searchQuery}
          strictAdFreeOnly={strictAdFreeOnly}
          isOffline={isOffline}
          activeStationId={activeStation?.id ?? null}
          isPlaying={isPlaying}
          pinnedStationIds={pinnedStationIds}
          onPlayStation={handlePlayStation}
          onTogglePin={togglePinStation}
        />
      </main>

      {/* Brand & Open-Source Footer (above fixed player bar) */}
      <SiteBrandFooter />

      {/* Bottom Persistent Player Bar */}
      <footer
        aria-label="Audio Player Controls"
        className="ez-glass fixed inset-x-0 bottom-0 z-40 border-t border-slate-800/90 bg-slate-950/92"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-inner"
              style={{
                background: activeStation
                  ? `linear-gradient(135deg, ${activeStation.accentPrimary ?? '#3B82F6'}, ${activeStation.accentSecondary ?? '#1E3A8A'})`
                  : 'linear-gradient(135deg, #1E293B, #0F172A)',
              }}
            >
              {nowPlaying?.artworkUrl ? (
                <img
                  src={nowPlaying.artworkUrl}
                  alt={nowPlaying.title}
                  className="h-11 w-11 rounded-xl object-cover"
                />
              ) : (
                <Radio className="h-5 w-5" />
              )}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {nowPlaying?.title ?? activeStation?.name ?? 'Select a station to listen'}
              </p>
              <p className="truncate text-xs text-slate-400">
                {nowPlaying?.artist
                  ? `${nowPlaying.artist} · ${activeStation?.name ?? ''}`
                  : activeStation
                    ? isBuffering
                      ? 'Connecting to direct origin stream...'
                      : activeStation.description ?? activeStation.providerId
                    : 'Direct HTTPS streaming · Zero ads · Offline travel & sleep soundscapes'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!activeStation}
              onClick={() => {
                void togglePlayPause();
              }}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-0.5" />}
            </button>

            <button
              type="button"
              disabled={!activeStation}
              onClick={triggerManualAdSkip}
              title="Manually bridge over an ad break with calm soundscape"
              className="hidden items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-blue-500/60 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-40 sm:inline-flex"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Skip Ad</span>
            </button>

            <button
              type="button"
              disabled={!activeStation}
              onClick={() => toggleLikeSong()}
              aria-label="Like current track"
              className={`rounded-xl border p-2 transition disabled:cursor-not-allowed disabled:opacity-40 ${
                isCurrentTrackLiked
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-400'
                  : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-rose-500/40 hover:text-rose-300'
              }`}
            >
              <Heart className={`h-4 w-4 ${isCurrentTrackLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              disabled={!activeStation}
              onClick={() => setShareModalOpen(true)}
              aria-label="Share current track"
              className="rounded-xl border border-slate-800 bg-slate-900/90 p-2 text-slate-300 transition hover:border-blue-500/50 hover:text-blue-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Share2 className="h-4 w-4" />
            </button>

            <div className="hidden items-center gap-2 pl-2 md:flex">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                {muted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={muted ? 0 : volume}
                onChange={(event) => setVolume(Number(event.target.value))}
                aria-label="Volume"
                className="h-1.5 w-24 cursor-pointer accent-blue-500"
              />
            </div>
          </div>
        </div>
      </footer>

      {/* 10-Band EQ Drawer */}
      {eqDrawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="10-Band Equalizer"
        >
          <div className="ez-glass flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-950/95 p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-blue-400" />
                <div>
                  <h2 className="text-base font-semibold text-white">10-Band Equalizer</h2>
                  <p className="text-xs text-slate-400">
                    {dspActive
                      ? '10-band DSP active on current stream'
                      : '10-band DSP active on Soundscapes & CORS streams'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEqDrawerOpen(false)}
                aria-label="Close equalizer"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-blue-500/25 bg-blue-950/25 p-3 text-xs text-slate-300">
              <span className="font-semibold text-sky-300">DSP Status:</span>{' '}
              {dspActive
                ? 'Active (Web Audio 10-band BiquadFilter chain engaged).'
                : 'Active on procedural Soundscapes & CORS-enabled streams. For universal EQ on all Icecast/HLS streams, use EZ2Listen for Windows 11.'}
            </div>

            <div className="mt-4">
              <label htmlFor="eq-preset-select" className="block text-xs font-medium text-slate-400">
                Studio Preset
              </label>
              <select
                id="eq-preset-select"
                value={activeEqPresetId}
                onChange={(event) => setEqPreset(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white focus:border-blue-500 focus:outline-none"
              >
                {BUILTIN_EQ_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-slate-950">
                    {preset.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
              {eqBands.map((band: EqBandGain) => (
                <div key={band.frequencyHz} className="flex items-center gap-3">
                  <span className="w-11 text-right font-mono text-xs text-slate-400">
                    {formatFreq(band.frequencyHz)}Hz
                  </span>
                  <input
                    type="range"
                    min={-12}
                    max={12}
                    step={0.5}
                    value={band.gainDb}
                    onChange={(event) => setEqBandGain(band.frequencyHz, Number(event.target.value))}
                    aria-label={`${band.frequencyHz} Hz gain`}
                    className="h-1.5 flex-1 cursor-pointer accent-blue-500"
                  />
                  <span className="w-12 text-right font-mono text-xs text-sky-300">
                    {band.gainDb > 0 ? `+${band.gainDb}` : band.gainDb} dB
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      <LikedSongsDrawer
        open={likedDrawerOpen}
        onClose={() => setLikedDrawerOpen(false)}
        likedSongs={likedSongs}
        previewingKey={previewingKey}
        onPlayPreview={(song) => {
          void playPreviewTrack(song);
        }}
        onStopPreview={stopPreviewTrack}
        onRemoveSong={(song) => toggleLikeSong(song)}
      />

      <WebShareModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        track={nowPlaying}
        station={activeStation}
      />

      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
        canNativeInstall={canNativeInstall}
        isIos={isIos}
        installedJustNow={installedJustNow}
        onTriggerNativeInstall={triggerNativeInstall}
      />
    </div>
  );
}
