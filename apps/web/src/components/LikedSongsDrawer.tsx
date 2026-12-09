'use client';

import React, { useMemo, useState } from 'react';
import type { ExportFormat, LikedSong } from '@ez2listen/core';
import { exportLikedSongs } from '@ez2listen/core';
import { Download, Heart, Play, Search, Square, Trash2, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate } from '../lib/i18n/locales';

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
  const { dict } = useI18n();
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
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/20 backdrop-blur-sm dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={dict.likedDrawer.title}
    >
      <div className="apple-glass flex h-full w-full max-w-md flex-col">
        <div className="flex items-center justify-between border-b border-slate-900/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 text-rose-500" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">{dict.likedDrawer.title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {formatTemplate(dict.likedDrawer.savedLocally, {
                  count: likedSongs.length,
                  trackWord:
                    likedSongs.length === 1
                      ? dict.common.trackSingular
                      : dict.common.trackPlural,
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.likedDrawer.closeAria}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3 border-b border-slate-900/10 px-5 py-3.5 dark:border-white/10">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={dict.likedDrawer.searchPlaceholder}
              className="w-full rounded-full border border-slate-900/10 bg-white/80 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <Download className="h-3.5 w-3.5" />
              {dict.likedDrawer.exportLabel}
            </span>
            {(['csv', 'json', 'txt'] as const).map((format) => (
              <button
                key={format}
                type="button"
                disabled={filteredSongs.length === 0}
                onClick={() => handleExport(format)}
                className="rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-1 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                .{format}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {filteredSongs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Heart className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                {likedSongs.length === 0 ? dict.likedDrawer.emptyTitle : dict.likedDrawer.noMatchesTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {dict.likedDrawer.emptyHint}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredSongs.map((song) => {
                const isPreviewing = previewingKey === song.canonicalKey;
                return (
                  <li
                    key={song.canonicalKey}
                    className="rounded-2xl border border-slate-900/10 bg-white/70 p-3.5 dark:border-white/10 dark:bg-slate-900/60"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{song.title}</p>
                        <p className="truncate text-xs text-slate-600 dark:text-slate-300">{song.artist}</p>
                        <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {song.stationName}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveSong(song)}
                        aria-label={formatTemplate(dict.likedDrawer.removeSongAria, { title: song.title })}
                        className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-900/5 hover:text-rose-500 dark:hover:bg-white/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    {song.previewUrl ? (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => (isPreviewing ? onStopPreview() : onPlayPreview(song))}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                            isPreviewing
                              ? 'bg-[#3b6df6] text-white'
                              : 'bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20'
                          }`}
                        >
                          {isPreviewing ? (
                            <>
                              <Square className="h-3 w-3" />
                              <span>{dict.likedDrawer.stopPreview}</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" />
                              <span>{dict.likedDrawer.preview30s}</span>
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
