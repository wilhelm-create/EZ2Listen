import {
  Disc3,
  Heart,
  Moon,
  Pause,
  Plane,
  Play,
  Radio,
  Repeat,
  Repeat1,
  Share2,
  ShieldAlert,
  Shuffle,
  SkipBack,
  SkipForward,
  Sliders,
  Sparkles,
  Volume2,
  VolumeX,
  Waves,
} from 'lucide-react';
import { useState } from 'react';
import { formatOfflineDuration, type SoundscapeId } from '@ez2listen/core';
import { usePlayerStore } from '../../store/use-player-store';
import { SpectrumVisualizer } from './SpectrumVisualizer';
import { StationFeedbackBar } from '../StationFeedbackBar';

const SLEEP_OPTIONS = [0, 15, 30, 45, 60] as const;

const OVERLAY_PRESETS: ReadonlyArray<{ id: SoundscapeId; label: string }> = [
  { id: 'soft-rain', label: '+ Rain' },
  { id: 'vinyl-crackle', label: '+ Vinyl' },
  { id: 'cozy-bistro', label: '+ Café' },
  { id: 'binaural-40hz', label: '+ 40Hz' },
  { id: 'gen-eno-ambient', label: '+ Eno Pad' },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function PlayerBar() {
  const activeStation = usePlayerStore((s) => s.activeStation);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const telemetry = usePlayerStore((s) => s.telemetry);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const isBuffering = usePlayerStore((s) => s.isBuffering);
  const isRecording = usePlayerStore((s) => s.isRecording);
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const sleepTimerRemainingSec = usePlayerStore((s) => s.sleepTimerRemainingSec);
  const eqPanelOpen = usePlayerStore((s) => s.eqPanelOpen);
  const overlayLayers = usePlayerStore((s) => s.overlayLayers);
  const overlayVolume = usePlayerStore((s) => s.overlayVolume);

  const activeOfflinePackId = usePlayerStore((s) => s.activeOfflinePackId);
  const downloadedPacks = usePlayerStore((s) => s.downloadedPacks);
  const offlineCurrentTimeSec = usePlayerStore((s) => s.offlineCurrentTimeSec);
  const offlineDurationSec = usePlayerStore((s) => s.offlineDurationSec);
  const offlineShuffle = usePlayerStore((s) => s.offlineShuffle);
  const offlineRepeatMode = usePlayerStore((s) => s.offlineRepeatMode);

  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const restoreFromAdBridge = usePlayerStore((s) => s.restoreFromAdBridge);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);
  const toggleRecording = usePlayerStore((s) => s.toggleRecording);
  const openShareModal = usePlayerStore((s) => s.openShareModal);
  const toggleEqPanel = usePlayerStore((s) => s.toggleEqPanel);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const toggleOverlayLayer = usePlayerStore((s) => s.toggleOverlayLayer);
  const setOverlayVolume = usePlayerStore((s) => s.setOverlayVolume);
  const clearOverlay = usePlayerStore((s) => s.clearOverlay);
  const setSleepTimer = usePlayerStore((s) => s.setSleepTimer);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);
  const playAdjacentOfflineTrack = usePlayerStore((s) => s.playAdjacentOfflineTrack);
  const seekOfflineTrack = usePlayerStore((s) => s.seekOfflineTrack);
  const toggleOfflineShuffle = usePlayerStore((s) => s.toggleOfflineShuffle);
  const cycleOfflineRepeatMode = usePlayerStore((s) => s.cycleOfflineRepeatMode);
  const stationFeedback = usePlayerStore((s) => s.stationFeedback);
  const voteStation = usePlayerStore((s) => s.voteStation);
  const reportStationBroken = usePlayerStore((s) => s.reportStationBroken);

  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);
  const [overlayMenuOpen, setOverlayMenuOpen] = useState(false);

  const activeOfflinePack = activeOfflinePackId
    ? downloadedPacks.find((p) => p.packId === activeOfflinePackId) ?? null
    : null;
  const isOfflineActive = Boolean(activeOfflinePackId);

  const currentKey =
    nowPlaying?.canonicalKey ??
    (activeStation ? `${activeStation.id}::live` : '');
  const isCurrentLiked = currentKey
    ? likedSongs.some((song) => song.canonicalKey === currentKey)
    : false;

  const trackTitle =
    nowPlaying?.title ||
    activeStation?.name ||
    activeOfflinePack?.title ||
    'Select a station to listen';
  const trackSubtitle =
    nowPlaying?.artist ||
    activeStation?.brandName ||
    activeStation?.description ||
    activeOfflinePack?.subtitle ||
    'Zero-Ad Radio & Procedural Soundscapes';
  const artworkUrl = nowPlaying?.artworkUrl || activeStation?.artworkUrl || activeOfflinePack?.artworkUrl;

  const safeSeekMax = Math.max(1, offlineDurationSec > 0 ? offlineDurationSec : 1);
  const safeSeekValue = Math.max(0, Math.min(safeSeekMax, offlineCurrentTimeSec));

  return (
    <footer className="shrink-0 border-t border-white/70 bg-white/80 px-4 py-2.5 backdrop-blur-2xl dark:border-white/10 dark:bg-[#0d1426]/85">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
        {/* Left: Artwork & Track Info */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-white shadow-sm"
            style={{
              background: activeStation
                ? `linear-gradient(135deg, ${activeStation.accentPrimary ?? '#60A5FA'}, ${activeStation.accentSecondary ?? '#818CF8'})`
                : 'linear-gradient(135deg, #60A5FA, #818CF8)',
            }}
          >
            {artworkUrl ? (
              <img
                src={artworkUrl}
                alt={trackTitle}
                className="h-full w-full object-cover"
              />
            ) : isOfflineActive ? (
              <Plane className="h-5 w-5" />
            ) : (
              <Radio className="h-5 w-5" />
            )}
            {telemetry.adShieldActive && (
              <span
                title="Stream Continuity Bridge Active"
                className="absolute inset-0 flex items-center justify-center bg-blue-950/85 text-[10px] font-bold text-blue-200"
              >
                BRIDGE
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-1.5">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                {trackTitle}
              </p>
              {isOfflineActive && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#3b6df6]/25 bg-[#3b6df6]/12 px-1.5 py-0.5 text-[10px] font-semibold text-[#3b6df6] dark:border-sky-400/30 dark:bg-sky-400/20 dark:text-sky-300">
                  <Plane className="h-2.5 w-2.5" />
                  Offline
                </span>
              )}
              {telemetry.codec && (
                <span className="shrink-0 rounded-full border border-[#3b6df6]/25 bg-[#3b6df6]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#3b6df6] dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-300">
                  {telemetry.codec}
                  {telemetry.bitrateKbps ? ` ${telemetry.bitrateKbps}k` : ''}
                </span>
              )}
            </div>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{trackSubtitle}</p>
            {activeStation && !isOfflineActive ? (
              <div className="mt-1">
                <StationFeedbackBar
                  station={activeStation}
                  summary={stationFeedback[activeStation.id]}
                  onVote={(id, vote, reason) => {
                    void voteStation(id, vote, reason);
                  }}
                  onReportBroken={(s, reason) => {
                    void reportStationBroken(s, reason);
                  }}
                  compact
                />
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={() => void toggleLikeCurrent()}
            disabled={!activeStation && !isOfflineActive}
            aria-label={isCurrentLiked ? 'Unlike current track' : 'Like current track'}
            title={isCurrentLiked ? 'Unlike current track' : 'Like current track'}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition disabled:opacity-40 ${
              isCurrentLiked
                ? 'bg-rose-500/15 text-rose-500 hover:bg-rose-500/25'
                : 'text-slate-500 hover:bg-slate-900/5 hover:text-rose-500 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-rose-300'
            }`}
          >
            <Heart className={`h-4 w-4 ${isCurrentLiked ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Center: Playback, Offline Seek/Controls or Ad-Free Bridge, Spectrum */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            {isOfflineActive && (
              <>
                <button
                  type="button"
                  onClick={toggleOfflineShuffle}
                  aria-label="Toggle shuffle"
                  title={offlineShuffle ? 'Shuffle On' : 'Shuffle Off'}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    offlineShuffle
                      ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                      : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  <Shuffle className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => void playAdjacentOfflineTrack(-1)}
                  aria-label="Previous offline track"
                  title="Previous track"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-sky-300"
                >
                  <SkipBack className="h-4 w-4 fill-current" />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => void togglePlayPause()}
              aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#3b6df6] text-white shadow-lg shadow-blue-500/25 transition hover:bg-[#2b5ce6] active:scale-95"
            >
              {isBuffering ? (
                <Disc3 className="h-5 w-5 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-5 w-5 fill-current" />
              ) : (
                <Play className="ml-0.5 h-5 w-5 fill-current" />
              )}
            </button>

            {isOfflineActive ? (
              <>
                <button
                  type="button"
                  onClick={() => void playAdjacentOfflineTrack(1)}
                  aria-label="Next offline track"
                  title="Next track"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-sky-300"
                >
                  <SkipForward className="h-4 w-4 fill-current" />
                </button>
                <button
                  type="button"
                  onClick={cycleOfflineRepeatMode}
                  aria-label={`Repeat mode: ${offlineRepeatMode}`}
                  title={`Repeat: ${offlineRepeatMode}`}
                  className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                    offlineRepeatMode !== 'off'
                      ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                      : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
                  }`}
                >
                  {offlineRepeatMode === 'one' ? (
                    <Repeat1 className="h-4 w-4" />
                  ) : (
                    <Repeat className="h-4 w-4" />
                  )}
                </button>
              </>
            ) : telemetry.adShieldActive ? (
              <button
                type="button"
                onClick={restoreFromAdBridge}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#3b6df6]/40 bg-[#3b6df6]/15 px-3 text-xs font-medium text-[#2563eb] transition hover:bg-[#3b6df6]/25 dark:border-sky-400/50 dark:bg-sky-500/25 dark:text-sky-200"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>Return to Stream</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void triggerManualAdSkip()}
                disabled={!activeStation}
                title="Crossfade to Stream Continuity Bridge (Soundscape)"
                className="apple-glass-pill inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-[#3b6df6] disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
              >
                <ShieldAlert className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                <span>Break Bridge</span>
              </button>
            )}

            <div className="hidden lg:block">
              <SpectrumVisualizer isPlaying={isPlaying} width={88} height={32} barCount={14} />
            </div>
          </div>

          {isOfflineActive && (
            <div className="flex w-56 items-center gap-2 sm:w-64 lg:w-72">
              <span className="w-10 text-right font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {formatOfflineDuration(offlineCurrentTimeSec)}
              </span>
              <input
                type="range"
                min={0}
                max={safeSeekMax}
                step={0.5}
                value={safeSeekValue}
                aria-label="Seek offline playback"
                onChange={(e) => seekOfflineTrack(Number(e.target.value))}
                className="h-5 flex-1 cursor-pointer accent-[#3b6df6]"
              />
              <span className="w-10 font-mono text-[10px] text-slate-500 dark:text-slate-400">
                {formatOfflineDuration(offlineDurationSec)}
              </span>
            </div>
          )}
        </div>

        {/* Right: Record, Share, Ambience, EQ, Sleep, Visuals, Volume */}
        <div className="flex items-center justify-end gap-1">
          {!isOfflineActive && (
            <button
              type="button"
              onClick={() => void toggleRecording()}
              disabled={!activeStation}
              aria-label={isRecording ? 'Stop recording' : 'Record live clip'}
              title="Record live clip with 30s pre-roll buffer"
              className={`inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium transition disabled:opacity-40 xl:px-3 ${
                isRecording
                  ? 'border border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  isRecording ? 'animate-pulse bg-rose-500' : 'bg-slate-400 dark:bg-slate-500'
                }`}
              />
              <span className="hidden xl:inline">{isRecording ? 'Stop Rec' : 'Record'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => openShareModal()}
            aria-label="Share current track"
            title="Share current track"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300"
          >
            <Share2 className="h-4 w-4" />
          </button>

          {/* Radio + Ambience Overlay Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setOverlayMenuOpen((prev) => !prev);
                setSleepMenuOpen(false);
              }}
              aria-label="Radio + Ambience Overlay"
              title="Layer procedural Rain, Vinyl, Café, 40Hz, or Eno Pad over Radio"
              className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full text-xs transition ${
                overlayLayers.length > 0 ? 'px-2.5' : 'w-9'
              } ${
                overlayLayers.length > 0 || overlayMenuOpen
                  ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-500/25 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300'
              }`}
            >
              <Waves className="h-4 w-4" />
              {overlayLayers.length > 0 && (
                <span className="font-mono text-[10px] font-semibold">+{overlayLayers.length}</span>
              )}
            </button>

            {overlayMenuOpen && (
              <div className="apple-glass-dock absolute bottom-full right-0 z-40 mb-2 w-64 rounded-2xl !bg-white/95 p-3 shadow-2xl dark:!bg-[#111930]/95">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Radio + Ambience Overlay
                  </p>
                  {overlayLayers.length > 0 && (
                    <button
                      type="button"
                      onClick={clearOverlay}
                      className="text-[10px] font-semibold text-rose-500 hover:text-rose-600 dark:text-rose-300"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {OVERLAY_PRESETS.map((preset) => {
                    const active = overlayLayers.some((l) => l.id === preset.id);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => toggleOverlayLayer(preset.id)}
                        aria-pressed={active}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-[#3b6df6] text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                    Level
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={overlayVolume}
                    aria-label="Ambience Overlay Volume"
                    onChange={(e) => setOverlayVolume(Number(e.target.value))}
                    className="h-1 flex-1 cursor-pointer accent-[#3b6df6]"
                  />
                  <span className="w-8 text-right font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    {Math.round(overlayVolume * 100)}%
                  </span>
                </div>

                <p className="mt-2 text-[10px] text-slate-400 dark:text-slate-500">
                  Post-EQ &amp; station-persistent · fades with Sleep Timer
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleEqPanel}
            aria-label="Toggle Equalizer"
            title="10-Band Equalizer"
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
              eqPanelOpen
                ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-500/25 dark:text-sky-300'
                : 'text-slate-600 hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300'
            }`}
          >
            <Sliders className="h-4 w-4" />
          </button>

          {/* Sleep Timer Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setSleepMenuOpen((prev) => !prev);
                setOverlayMenuOpen(false);
              }}
              aria-label="Sleep Timer"
              title="Sleep Crossfade Timer"
              className={`inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full text-xs transition ${
                sleepTimerRemainingSec > 0 ? 'px-2.5' : 'w-9'
              } ${
                sleepTimerRemainingSec > 0 || sleepMenuOpen
                  ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-500/25 dark:text-sky-300'
                  : 'text-slate-600 hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300'
              }`}
            >
              <Moon className="h-4 w-4" />
              {sleepTimerRemainingSec > 0 && (
                <span className="font-mono">{formatTimer(sleepTimerRemainingSec)}</span>
              )}
            </button>

            {sleepMenuOpen && (
              <div className="apple-glass-dock absolute bottom-full right-0 z-40 mb-2 w-36 rounded-2xl !bg-white/95 p-1.5 shadow-2xl dark:!bg-[#111930]/95">
                <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Sleep Crossfade
                </p>
                {SLEEP_OPTIONS.map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setSleepTimer(mins);
                      setSleepMenuOpen(false);
                    }}
                    className="w-full rounded-xl px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-[#3b6df6]/12 hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-sky-500/20 dark:hover:text-white"
                  >
                    {mins === 0 ? 'Off' : `${mins} minutes`}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => void toggleFullscreen()}
            aria-label="Fullscreen Music Visualizer — Ambient Fullscreen (F11)"
            title="Fullscreen Music Visualizer (F11)"
            className={`inline-flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold transition xl:px-3 ${
              isPlaying
                ? 'border-[#3b6df6]/35 bg-gradient-to-r from-[#3b6df6]/15 via-indigo-500/15 to-fuchsia-500/15 text-[#2563eb] shadow-sm hover:from-[#3b6df6]/25 hover:to-fuchsia-500/25 dark:border-sky-400/40 dark:from-indigo-500/25 dark:via-sky-500/20 dark:to-fuchsia-500/25 dark:text-sky-200 dark:hover:text-white'
                : 'border-slate-900/10 bg-white/70 text-slate-700 hover:border-[#3b6df6]/40 hover:bg-white hover:text-[#3b6df6] dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:border-sky-400/40 dark:hover:bg-white/10 dark:hover:text-sky-300'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#3b6df6] dark:text-sky-300" />
            <span className="hidden xl:inline">Visuals</span>
          </button>

          <div
            aria-hidden="true"
            className="mx-1 h-5 w-px shrink-0 bg-slate-900/10 dark:bg-white/10"
          />

          {/* Volume */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute' : 'Mute'}
              title={muted ? 'Unmute' : 'Mute'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {muted || volume === 0 ? (
                <VolumeX className="h-4 w-4 text-slate-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
              )}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={muted ? 0 : volume}
              aria-label="Master Volume"
              onChange={(e) => setVolume(Number(e.target.value))}
              className="h-5 w-20 cursor-pointer lg:w-24"
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
