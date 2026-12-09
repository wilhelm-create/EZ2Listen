'use client';

import React, { useMemo, useState } from 'react';
import type { ExportFormat, LikedSong } from '@ez2listen/core';
import { exportLikedSongs } from '@ez2listen/core';
import { Download, Heart, Play, Search, Square, Trash2, X } from 'lucide-react';

export interface LikedSongsDrawerProps {
  open: boolean;
  onClose: () => void;
  likedSongs: LikedSong[];
  previewingKey: string | null;
  onPlayPreview: (song: LikedSong) => void;
  onStopPreview: () => void;
  onRemoveSong: (song: LikedSong) => void;
}

export function LikedSongsDrawer({
  open,
  onClose,
  likedSongs,
  previewingKey,
  onPlayPreview,
  onStopPreview,
  onRemoveSong,
}: LikedSongsDrawerProps): React.ReactElement | null {
  const [search, setSearch] = useState('');

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return likedSongs;
    return likedSongs.filter((song) => {
      const text = `${song.title} ${song.artist} ${song.stationName} ${song.album ?? ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [likedSongs, search]);

  if (!open) return null;

  const handleExport = (format: ExportFormat): void => {
    const { content, mimeType, extension } = exportLikedSongs(filteredSongs, format);
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `ez2listen-liked-songs.${extension}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Liked Songs"
    >
      <div className="ez-glass flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-950/95">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-rose-400" />
            <div>
              <h2 className="text-base font-semibold text-white">Liked Songs</h2>
              <p className="text-xs text-slate-400">
                {likedSongs.length} {likedSongs.length === 1 ? 'track' : 'tracks'} saved locally
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close liked songs drawer"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 border-b border-slate-800/80 px-5 py-3.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search liked songs..."
              className="w-full rounded-xl border border-slate-800 bg-slate-900/90 py-2 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
              <Download className="h-3.5 w-3.5" />
              Export:
            </span>
            {(['csv', 'json', 'txt'] as const).map((format) => (
              <button
                key={format}
                type="button"
                disabled={filteredSongs.length === 0}
                onClick={() => handleExport(format)}
                className="rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs font-semibold uppercase text-sky-300 transition hover:border-blue-500/60 hover:bg-blue-500/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                .{format}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {filteredSongs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Heart className="h-8 w-8 text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-300">
                {likedSongs.length === 0 ? 'No liked songs yet' : 'No matching songs'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Tap the heart button in the player bar to save tracks as you listen.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredSongs.map((song) => {
                const isPreviewing = previewingKey === song.canonicalKey;
                return (
                  <li
                    key={song.canonicalKey}
                    className="rounded-xl border border-slate-800/80 bg-slate-900/70 p-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-white">{song.title}</p>
                        <p className="truncate text-xs text-slate-300">{song.artist}</p>
                        <p className="mt-1 truncate text-[11px] text-slate-500">
                          {song.stationName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSong(song)}
                        aria-label={`Remove ${song.title}`}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {song.previewUrl ? (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => (isPreviewing ? onStopPreview() : onPlayPreview(song))}
                          className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                            isPreviewing
                              ? 'bg-blue-600 text-white'
                              : 'border border-blue-500/30 bg-blue-500/15 text-blue-300 hover:bg-blue-500/25'
                          }`}
                        >
                          {isPreviewing ? (
                            <>
                              <Square className="h-3 w-3" />
                              <span>Stop Preview</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" />
                              <span>30s Preview</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
