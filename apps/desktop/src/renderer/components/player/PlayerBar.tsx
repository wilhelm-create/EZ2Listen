import {
  Disc3,
  Heart,
  Maximize2,
  Moon,
  Pause,
  Play,
  Radio,
  Share2,
  ShieldAlert,
  Sliders,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useState } from 'react';
import { usePlayerStore } from '../../store/use-player-store';
import { SpectrumVisualizer } from './SpectrumVisualizer';

const SLEEP_OPTIONS = [0, 15, 30, 45, 60] as const;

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

  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const restoreFromAdBridge = usePlayerStore((s) => s.restoreFromAdBridge);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);
  const toggleRecording = usePlayerStore((s) => s.toggleRecording);
  const openShareModal = usePlayerStore((s) => s.openShareModal);
  const toggleEqPanel = usePlayerStore((s) => s.toggleEqPanel);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);
  const setSleepTimer = usePlayerStore((s) => s.setSleepTimer);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);

  const [sleepMenuOpen, setSleepMenuOpen] = useState(false);

  const currentKey = nowPlaying?.canonicalKey ?? (activeStation ? `${activeStation.id}::live` : '');
  const isCurrentLiked = currentKey
    ? likedSongs.some((song) => song.canonicalKey === currentKey)
    : false;

  const trackTitle = nowPlaying?.title || activeStation?.name || 'Select a station to listen';
  const trackSubtitle =
    nowPlaying?.artist ||
    activeStation?.brandName ||
    activeStation?.description ||
    'Zero-Ad Radio & Procedural Soundscapes';

  return (
    <footer className="mica-panel relative z-30 flex h-20 items-center justify-between gap-4 border-t border-slate-800/80 px-5">
      {/* Left: Artwork & Track Info */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-blue-400/25 bg-slate-900/90">
          {nowPlaying?.artworkUrl || activeStation?.artworkUrl ? (
            <img
              src={nowPlaying?.artworkUrl || activeStation?.artworkUrl}
              alt={trackTitle}
              className="h-full w-full object-cover"
            />
          ) : (
            <Radio className="h-5 w-5 text-blue-400" />
          )}
          {telemetry.adShieldActive && (
            <span
              title="Stream Continuity Bridge Active"
              className="absolute inset-0 flex items-center justify-center bg-blue-950/80 text-[10px] font-bold text-blue-200"
            >
              BRIDGE
            </span>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-100">{trackTitle}</p>
            {telemetry.codec && (
              <span className="shrink-0 rounded-full border border-blue-400/30 bg-blue-500/15 px-1.5 py-0.5 text-[10px] font-medium text-blue-300">
                {telemetry.codec}
                {telemetry.bitrateKbps ? ` ${telemetry.bitrateKbps}k` : ''}
              </span>
            )}
          </div>
          <p className="truncate text-xs text-slate-400">{trackSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => void toggleLikeCurrent()}
          disabled={!activeStation}
          aria-label={isCurrentLiked ? 'Unlike current track' : 'Like current track'}
          className={`ml-1 rounded-lg p-2 transition disabled:opacity-40 ${
            isCurrentLiked
              ? 'bg-rose-500/20 text-rose-400 hover:bg-rose-500/30'
              : 'text-slate-400 hover:bg-slate-800/70 hover:text-rose-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isCurrentLiked ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Center: Playback, Ad-Free Bridge, Spectrum */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => void togglePlayPause()}
          aria-label={isPlaying ? 'Pause playback' : 'Play playback'}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-400 active:scale-95"
        >
          {isBuffering ? (
            <Disc3 className="h-5 w-5 animate-spin" />
          ) : isPlaying ? (
            <Pause className="h-5 w-5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-5 w-5 fill-current" />
          )}
        </button>

        {telemetry.adShieldActive ? (
          <button
            type="button"
            onClick={restoreFromAdBridge}
            className="flex items-center gap-1.5 rounded-full border border-blue-400/50 bg-blue-500/25 px-3 py-1.5 text-xs font-medium text-blue-200 transition hover:bg-blue-500/35"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Return to Stream
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void triggerManualAdSkip()}
            disabled={!activeStation}
            title="Crossfade to Stream Continuity Bridge (Soundscape)"
            className="flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-blue-200 disabled:opacity-40"
          >
            <ShieldAlert className="h-3.5 w-3.5 text-blue-400" />
            Break Bridge
          </button>
        )}

        <div className="hidden lg:block">
          <SpectrumVisualizer isPlaying={isPlaying} width={144} height={34} barCount={20} />
        </div>
      </div>

      {/* Right: Record, Share, EQ, Sleep, Fullscreen, Volume */}
      <div className="flex flex-1 items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => void toggleRecording()}
          disabled={!activeStation}
          title="Record live clip with 30s pre-roll buffer"
          className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
            isRecording
              ? 'border border-rose-500/50 bg-rose-500/20 text-rose-300'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              isRecording ? 'animate-pulse bg-rose-500' : 'bg-slate-500'
            }`}
          />
          {isRecording ? 'Stop Rec' : 'Record'}
        </button>

        <button
          type="button"
          onClick={() => openShareModal()}
          aria-label="Share current track"
          className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800/70 hover:text-blue-300"
        >
          <Share2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={toggleEqPanel}
          aria-label="Toggle Equalizer"
          className={`rounded-lg p-2 transition ${
            eqPanelOpen
              ? 'bg-blue-500/25 text-blue-300'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-blue-300'
          }`}
        >
          <Sliders className="h-4 w-4" />
        </button>

        {/* Sleep Timer Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setSleepMenuOpen((prev) => !prev)}
            aria-label="Sleep Timer"
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs transition ${
              sleepTimerRemainingSec > 0
                ? 'bg-blue-500/25 text-blue-300'
                : 'text-slate-300 hover:bg-slate-800/70 hover:text-blue-300'
            }`}
          >
            <Moon className="h-4 w-4" />
            {sleepTimerRemainingSec > 0 && (
              <span className="font-mono">{formatTimer(sleepTimerRemainingSec)}</span>
            )}
          </button>

          {sleepMenuOpen && (
            <div className="mica-panel-elevated absolute bottom-12 right-0 w-36 rounded-xl p-1.5">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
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
                  className="w-full rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-200 transition hover:bg-blue-500/20 hover:text-white"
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
          aria-label="Ambient Fullscreen (F11)"
          className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800/70 hover:text-blue-300"
        >
          <Maximize2 className="h-4 w-4" />
        </button>

        {/* Volume */}
        <div className="ml-1 flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute' : 'Mute'}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800/70 hover:text-white"
          >
            {muted || volume === 0 ? (
              <VolumeX className="h-4 w-4 text-slate-400" />
            ) : (
              <Volume2 className="h-4 w-4 text-blue-400" />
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
            className="w-20 cursor-pointer"
          />
        </div>
      </div>
    </footer>
  );
}
