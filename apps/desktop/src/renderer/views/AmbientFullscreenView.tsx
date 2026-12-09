import { Heart, Minimize2, Pause, Play, Radio, ShieldAlert } from 'lucide-react';
import { usePlayerStore } from '../store/use-player-store';
import { SpectrumVisualizer } from '../components/player/SpectrumVisualizer';

export function AmbientFullscreenView() {
  const activeStation = usePlayerStore((s) => s.activeStation);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const toggleFullscreen = usePlayerStore((s) => s.toggleFullscreen);

  const artworkUrl = nowPlaying?.artworkUrl || activeStation?.artworkUrl;
  const title = nowPlaying?.title || activeStation?.name || 'EZ2Listen Ambient Mode';
  const artist = nowPlaying?.artist || activeStation?.brandName || 'Zero-Ad Radio & Soundscapes';
  const lyricsText = nowPlaying?.syncedLyrics || nowPlaying?.plainLyrics;

  const currentKey = nowPlaying?.canonicalKey ?? (activeStation ? `${activeStation.id}::live` : '');
  const isLiked = currentKey
    ? likedSongs.some((s) => s.canonicalKey === currentKey)
    : false;

  return (
    <div className="relative flex h-screen w-screen flex-col items-center justify-between overflow-hidden bg-slate-950 p-10 text-slate-100">
      {/* Blurred Artwork Ambient Backdrop */}
      {artworkUrl && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-25 blur-3xl"
          style={{ backgroundImage: `url(${artworkUrl})` }}
        />
      )}
      <div
        aria-hidden="true"
        className="mica-backdrop pointer-events-none absolute inset-0 opacity-85"
      />

      {/* Top Bar */}
      <div className="relative z-10 flex w-full items-center justify-between">
        <span className="rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-200">
          {activeStation?.name ?? 'EZ2Listen Ambient'}
        </span>
        <button
          type="button"
          onClick={() => void toggleFullscreen(false)}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs text-slate-200 transition hover:border-blue-400/50 hover:text-white"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          Exit Fullscreen (F11 / Esc)
        </button>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col items-center text-center">
          <div className="mb-6 flex h-64 w-64 items-center justify-center overflow-hidden rounded-3xl border border-blue-400/30 bg-slate-900/80 shadow-2xl shadow-blue-950/60">
            {artworkUrl ? (
              <img src={artworkUrl} alt={title} className="h-full w-full object-cover" />
            ) : (
              <Radio className="h-16 w-16 text-blue-400" />
            )}
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white">{title}</h1>
          <p className="mt-2 text-base text-blue-200/85">{artist}</p>

          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => void toggleLikeCurrent()}
              aria-label="Like track"
              className={`rounded-full p-3 transition ${
                isLiked
                  ? 'bg-rose-500/25 text-rose-300'
                  : 'border border-slate-700 bg-slate-900/70 text-slate-200 hover:border-rose-400/50'
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => void togglePlayPause()}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-500 text-white shadow-xl shadow-blue-500/40 transition hover:bg-blue-400"
            >
              {isPlaying ? (
                <Pause className="h-6 w-6 fill-current" />
              ) : (
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              )}
            </button>

            <button
              type="button"
              onClick={() => void triggerManualAdSkip()}
              aria-label="Skip Ad"
              className="rounded-full border border-slate-700 bg-slate-900/70 p-3 text-slate-200 transition hover:border-blue-400/50 hover:text-blue-200"
            >
              <ShieldAlert className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Lyrics Panel */}
        <div className="mica-panel flex h-80 flex-col rounded-3xl p-6">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
            Lyrics &amp; Live Context
          </p>
          <div className="flex-1 overflow-y-auto pr-2 text-sm leading-relaxed text-slate-200 whitespace-pre-line">
            {lyricsText ||
              'Instrumental stream or lyrics not yet available for this track.\n\nEnjoy uninterrupted zero-ad radio with real-time 60fps spectrum visualization.'}
          </div>
        </div>
      </div>

      {/* Bottom Full-Width Visualizer */}
      <div className="relative z-10 w-full max-w-4xl">
        <SpectrumVisualizer
          isPlaying={isPlaying}
          width={860}
          height={72}
          barCount={48}
          className="w-full"
        />
      </div>
    </div>
  );
}
