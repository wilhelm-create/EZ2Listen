import { Heart, Maximize2, Pause, Play, ShieldAlert } from 'lucide-react';
import { usePlayerStore } from '../store/use-player-store';
import { BrandLogo } from '../components/BrandLogo';

/**
 * Compact 380×136 Windows 11 Mica always-on-top Mini-Player.
 */
export function MiniPlayerView() {
  const activeStation = usePlayerStore((s) => s.activeStation);
  const nowPlaying = usePlayerStore((s) => s.nowPlaying);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);
  const toggleLikeCurrent = usePlayerStore((s) => s.toggleLikeCurrent);
  const triggerManualAdSkip = usePlayerStore((s) => s.triggerManualAdSkip);
  const closeMiniPlayer = usePlayerStore((s) => s.closeMiniPlayer);

  const currentKey = nowPlaying?.canonicalKey ?? (activeStation ? `${activeStation.id}::live` : '');
  const isLiked = currentKey
    ? likedSongs.some((s) => s.canonicalKey === currentKey)
    : false;

  const title = nowPlaying?.title || activeStation?.name || 'EZ2Listen Mini';
  const subtitle = nowPlaying?.artist || activeStation?.brandName || 'Zero-Ad Radio';

  return (
    <div className="mica-backdrop flex h-[136px] w-[380px] flex-col justify-between overflow-hidden rounded-2xl border border-white/80 p-3 shadow-lg dark:border-white/15">
      {/* Draggable mini header */}
      <div className="titlebar-drag flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <BrandLogo size="xs" showWordmark={false} />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-600 dark:text-sky-300">
            EZ2Listen Mini
          </span>
        </div>
        <button
          type="button"
          onClick={() => void closeMiniPlayer()}
          aria-label="Expand to full player"
          className="titlebar-no-drag rounded-md p-1 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Main content */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/80 bg-white/60 shadow-sm dark:border-white/15 dark:bg-slate-900/70">
            {nowPlaying?.artworkUrl || activeStation?.artworkUrl ? (
              <img
                src={nowPlaying?.artworkUrl || activeStation?.artworkUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
            ) : (
              <BrandLogo size="md" showWordmark={false} />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">{title}</p>
            <p className="truncate text-[11px] text-slate-600 dark:text-slate-400">{subtitle}</p>
          </div>
        </div>

        <div className="titlebar-no-drag flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => void toggleLikeCurrent()}
            aria-label="Like track"
            className={`rounded-lg p-1.5 transition ${
              isLiked
                ? 'bg-rose-500/15 text-rose-500 dark:bg-rose-500/20 dark:text-rose-400'
                : 'text-slate-600 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/10'
            }`}
          >
            <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => void triggerManualAdSkip()}
            aria-label="Skip Ad"
            className="rounded-lg p-1.5 text-slate-600 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300"
          >
            <ShieldAlert className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => void togglePlayPause()}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#3b6df6] text-white shadow-md shadow-blue-500/30 transition hover:bg-blue-500 dark:bg-blue-500 dark:hover:bg-blue-400"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
