import { useMemo, useState } from 'react';
import { Download, Heart, Play, Search, Share2, Square, Trash2 } from 'lucide-react';
import type { ExportFormat } from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';

export function LikedSongsView() {
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const previewingUrl = usePlayerStore((s) => s.previewingUrl);
  const playPreview = usePlayerStore((s) => s.playPreview);
  const stopPreview = usePlayerStore((s) => s.stopPreview);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const openShareModal = usePlayerStore((s) => s.openShareModal);
  const exportLikedSongs = usePlayerStore((s) => s.exportLikedSongs);

  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return likedSongs;
    return likedSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.stationName.toLowerCase().includes(q) ||
        (song.album?.toLowerCase().includes(q) ?? false)
    );
  }, [likedSongs, query]);

  const handleExport = (format: ExportFormat) => {
    void exportLikedSongs(format);
  };

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Liked Songs ({likedSongs.length})
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            100% local privacy-first collection with 30s track previews and one-click CSV, JSON, or TXT export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter liked songs..."
              aria-label="Filter liked songs"
              className="rounded-xl border border-slate-800 bg-slate-900/80 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-400 outline-none focus:border-blue-500"
            />
          </div>

          {(['csv', 'json', 'txt'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => handleExport(fmt)}
              className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-blue-400/50 hover:text-white"
            >
              <Download className="h-3.5 w-3.5 text-blue-400" />
              .{fmt.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      {filtered.length === 0 ? (
        <div className="mica-panel flex flex-col items-center justify-center rounded-2xl p-12 text-center">
          <Heart className="mb-3 h-8 w-8 text-blue-400/60" />
          <p className="text-sm font-semibold text-slate-200">
            {likedSongs.length === 0
              ? 'No liked songs saved yet'
              : `No songs match "${query}"`}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Tap the heart icon in the player bar or press Ctrl+Alt+L anywhere on Windows to save a track.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((song) => {
            const isPreviewing = Boolean(
              song.previewUrl && previewingUrl === song.previewUrl
            );
            return (
              <div
                key={song.canonicalKey}
                className="mica-panel flex items-center justify-between gap-4 rounded-2xl px-4 py-3 transition hover:border-blue-400/35"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-900">
                    {song.artworkUrl ? (
                      <img
                        src={song.artworkUrl}
                        alt={song.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Heart className="h-4 w-4 text-rose-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-100">
                      {song.title}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {song.artist}
                      {song.album ? ` · ${song.album}` : ''} · {song.stationName}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {song.previewUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        isPreviewing
                          ? stopPreview()
                          : void playPreview(song.previewUrl ?? '')
                      }
                      className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                        isPreviewing
                          ? 'bg-blue-500 text-white'
                          : 'border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-blue-400/50'
                      }`}
                    >
                      {isPreviewing ? (
                        <>
                          <Square className="h-3 w-3 fill-current" />
                          Stop Preview
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3 fill-current" />
                          30s Preview
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => openShareModal({ track: song, station: null })}
                    aria-label={`Share ${song.title}`}
                    className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-blue-300"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleLikeTrack(song)}
                    aria-label={`Remove ${song.title}`}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
