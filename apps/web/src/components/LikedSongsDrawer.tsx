'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type {
  HistoryTrackEntry,
  LikedSong,
  NowPlayingTrack,
} from '@ez2listen/core';
import {
  buildExternalTrackLinks,
  exportLikedSongs,
  exportTracksToCsv,
  exportTracksToM3u8,
} from '@ez2listen/core';
import {
  ChevronDown,
  Clock,
  Download,
  ExternalLink,
  Heart,
  Music2,
  Play,
  Radio,
  Search,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { LOCALE_META, formatTemplate } from '../lib/i18n/locales';
import { useWebPlayerStore } from '../lib/web-store';

export type LikedDrawerTab = 'liked' | 'recent';

export interface LikedSongsDrawerProps {
  open: boolean;
  onClose: () => void;
  likedSongs: LikedSong[];
  recentlyPlayed?: HistoryTrackEntry[];
  initialTab?: LikedDrawerTab;
  previewingKey: string | null;
  onPlayPreview: (song: LikedSong) => void;
  onStopPreview: () => void;
  onRemoveSong: (song: LikedSong) => void;
  onToggleLikeTrack?: (track: NowPlayingTrack | HistoryTrackEntry) => void;
  onClearRecentlyPlayed?: () => void;
}

function triggerBlobDownload(content: string, mimeType: string, fileName: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function formatPlayedTimestamp(
  playedAtIso: string,
  intlTag: string,
  labels: {
    justNow: string;
    minutesAgo: string;
    hoursAgo: string;
  },
): string {
  const ms = Date.parse(playedAtIso);
  if (!Number.isFinite(ms)) {
    return playedAtIso;
  }

  const date = new Date(ms);
  let clock = '';
  try {
    clock = new Intl.DateTimeFormat(intlTag, {
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    clock = date.toISOString().slice(11, 16);
  }

  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) {
    return `${labels.justNow} · ${clock}`;
  }
  if (diffSec < 3600) {
    const minutes = Math.floor(diffSec / 60);
    return `${formatTemplate(labels.minutesAgo, { minutes })} · ${clock}`;
  }
  if (diffSec < 86400) {
    const hours = Math.floor(diffSec / 3600);
    return `${formatTemplate(labels.hoursAgo, { hours })} · ${clock}`;
  }

  try {
    const dayStr = new Intl.DateTimeFormat(intlTag, {
      month: 'short',
      day: 'numeric',
    }).format(date);
    return `${dayStr} · ${clock}`;
  } catch {
    return `${date.toISOString().slice(0, 10)} · ${clock}`;
  }
}

export function LikedSongsDrawer({
  open,
  onClose,
  likedSongs,
  recentlyPlayed,
  initialTab = 'liked',
  previewingKey,
  onPlayPreview,
  onStopPreview,
  onRemoveSong,
  onToggleLikeTrack,
  onClearRecentlyPlayed,
}: LikedSongsDrawerProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
  const storeRecentlyPlayed = useWebPlayerStore((s) => s.recentlyPlayed);
  const storeToggleLikeSong = useWebPlayerStore((s) => s.toggleLikeSong);
  const storeClearRecentlyPlayed = useWebPlayerStore((s) => s.clearRecentlyPlayed);

  const effectiveRecentlyPlayed = recentlyPlayed ?? storeRecentlyPlayed;
  const handleToggleLikeTrack = onToggleLikeTrack ?? storeToggleLikeSong;
  const handleClearRecentlyPlayed = onClearRecentlyPlayed ?? storeClearRecentlyPlayed;

  const [activeTab, setActiveTab] = useState<LikedDrawerTab>(initialTab);
  const [search, setSearch] = useState('');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [openLinksRowKey, setOpenLinksRowKey] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmingClear(false);
      setOpenLinksRowKey(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const likedKeySet = useMemo(() => {
    const keys = new Set<string>();
    for (const song of likedSongs) {
      keys.add(song.canonicalKey.trim().toLowerCase());
    }
    return keys;
  }, [likedSongs]);

  const filteredSongs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return likedSongs;
    return likedSongs.filter((song) => {
      const text = `${song.title} ${song.artist} ${song.stationName} ${song.album ?? ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [likedSongs, search]);

  const filteredRecent = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return effectiveRecentlyPlayed;
    return effectiveRecentlyPlayed.filter((entry) => {
      const text = `${entry.title} ${entry.artist} ${entry.stationName} ${entry.album ?? ''}`.toLowerCase();
      return text.includes(q);
    });
  }, [effectiveRecentlyPlayed, search]);

  if (!open) return null;

  const intlTag = LOCALE_META[locale]?.intlTag ?? 'en-US';
  const activeExportTracks = activeTab === 'liked' ? filteredSongs : filteredRecent;
  const exportFileBase =
    activeTab === 'liked' ? 'ez2listen-liked-songs' : 'ez2listen-recently-played';

  const handleDownloadCsv = (): void => {
    if (activeExportTracks.length === 0) return;
    const content = exportTracksToCsv(activeExportTracks);
    triggerBlobDownload(content, 'text/csv;charset=utf-8', `${exportFileBase}.csv`);
  };

  const handleDownloadM3u8 = (): void => {
    if (activeExportTracks.length === 0) return;
    const content = exportTracksToM3u8(activeExportTracks);
    triggerBlobDownload(content, 'audio/x-mpegurl;charset=utf-8', `${exportFileBase}.m3u8`);
  };

  const handleLegacyExport = (format: 'json' | 'txt'): void => {
    if (filteredSongs.length === 0) return;
    const { content, mimeType, extension } = exportLikedSongs(filteredSongs, format);
    triggerBlobDownload(content, mimeType, `ez2listen-liked-songs.${extension}`);
  };

  const renderExternalLinksRow = (
    rowKey: string,
    track: { artist?: string; title: string; appleMusicUrl?: string },
  ): React.ReactElement | null => {
    if (openLinksRowKey !== rowKey) return null;
    const links = buildExternalTrackLinks(track);
    return (
      <div
        role="group"
        aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
          title: track.title,
        })}
        className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-900/10 pt-2.5 dark:border-white/10"
      >
        {links.map((link) => (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={formatTemplate(dict.likedDrawer.openOnPlatformAria, {
              title: track.title,
              platform: link.label,
            })}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/85 px-3 text-xs font-semibold text-[#3b6df6] transition hover:border-[#3b6df6]/35 hover:bg-white motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/85 dark:text-sky-300 dark:hover:border-sky-400/40 dark:hover:bg-slate-800"
          >
            <span>{link.label}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
          </a>
        ))}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-slate-900/20 backdrop-blur-sm sm:items-stretch dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={activeTab === 'liked' ? dict.likedDrawer.title : dict.likedDrawer.tabRecent}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="apple-glass flex max-h-[90dvh] w-full flex-col overflow-x-hidden rounded-t-2xl pb-[env(safe-area-inset-bottom)] motion-reduce:transition-none sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:pb-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-900/10 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            {activeTab === 'liked' ? (
              <Heart className="h-5 w-5 shrink-0 text-rose-500" />
            ) : (
              <Clock className="h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
            )}
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                {activeTab === 'liked' ? dict.likedDrawer.title : dict.likedDrawer.tabRecent}
              </h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {activeTab === 'liked'
                  ? formatTemplate(dict.likedDrawer.savedLocally, {
                      count: likedSongs.length,
                      trackWord:
                        likedSongs.length === 1
                          ? dict.common.trackSingular
                          : dict.common.trackPlural,
                    })
                  : formatTemplate(dict.likedDrawer.recentSubtitle, {
                      count: effectiveRecentlyPlayed.length,
                      trackWord:
                        effectiveRecentlyPlayed.length === 1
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
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 motion-reduce:transition-none dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mobile-First Segmented Tab Bar + Search + Export & Context Actions */}
        <div className="space-y-3 border-b border-slate-900/10 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div
            role="tablist"
            aria-label={`${dict.likedDrawer.tabLiked} / ${dict.likedDrawer.tabRecent}`}
            className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-900/10 bg-slate-900/5 p-1 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'liked'}
              onClick={() => {
                setActiveTab('liked');
                setConfirmingClear(false);
                setOpenLinksRowKey(null);
              }}
              className={`inline-flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition motion-reduce:transition-none ${
                activeTab === 'liked'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Heart
                className={`h-3.5 w-3.5 shrink-0 ${
                  activeTab === 'liked' ? 'text-rose-500' : 'text-slate-400'
                }`}
              />
              <span className="truncate">{dict.likedDrawer.tabLiked}</span>
              <span
                className={`inline-flex shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  activeTab === 'liked'
                    ? 'bg-rose-500/12 text-rose-600 dark:bg-rose-400/20 dark:text-rose-300'
                    : 'bg-slate-900/8 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                }`}
              >
                {likedSongs.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'recent'}
              onClick={() => {
                setActiveTab('recent');
                setConfirmingClear(false);
                setOpenLinksRowKey(null);
              }}
              className={`inline-flex min-h-[44px] min-w-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition motion-reduce:transition-none ${
                activeTab === 'recent'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Clock
                className={`h-3.5 w-3.5 shrink-0 ${
                  activeTab === 'recent'
                    ? 'text-[#3b6df6] dark:text-sky-400'
                    : 'text-slate-400'
                }`}
              />
              <span className="truncate">{dict.likedDrawer.tabRecent}</span>
              <span
                className={`inline-flex shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                  activeTab === 'recent'
                    ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                    : 'bg-slate-900/8 text-slate-600 dark:bg-white/10 dark:text-slate-300'
                }`}
              >
                {effectiveRecentlyPlayed.length}
              </span>
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                activeTab === 'liked'
                  ? dict.likedDrawer.searchPlaceholder
                  : dict.likedDrawer.recentSearchPlaceholder
              }
              aria-label={
                activeTab === 'liked'
                  ? dict.likedDrawer.searchPlaceholder
                  : dict.likedDrawer.recentSearchPlaceholder
              }
              className="min-h-[44px] w-full rounded-full border border-slate-900/10 bg-white/80 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900/75 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Download className="h-3.5 w-3.5" />
                {dict.likedDrawer.exportLabel}
              </span>
              <button
                type="button"
                disabled={activeExportTracks.length === 0}
                onClick={handleDownloadCsv}
                aria-label={dict.likedDrawer.exportCsvAria}
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                .csv
              </button>
              <button
                type="button"
                disabled={activeExportTracks.length === 0}
                onClick={handleDownloadM3u8}
                aria-label={dict.likedDrawer.exportM3u8Aria}
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                .m3u8
              </button>
              {activeTab === 'liked' &&
                (['json', 'txt'] as const).map((format) => (
                  <button
                    key={format}
                    type="button"
                    disabled={filteredSongs.length === 0}
                    onClick={() => handleLegacyExport(format)}
                    className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
                  >
                    .{format}
                  </button>
                ))}
            </div>

            {activeTab === 'recent' && effectiveRecentlyPlayed.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {confirmingClear ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleClearRecentlyPlayed();
                        setConfirmingClear(false);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-rose-500 px-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-600 motion-reduce:transition-none"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>{dict.likedDrawer.confirmClear}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingClear(false)}
                      className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-white motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {dict.likedDrawer.cancelClear}
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingClear(true)}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/80 px-3.5 text-xs font-semibold text-slate-600 transition hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-600 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{dict.likedDrawer.clearHistory}</span>
                  </button>
                )}
              </div>
            ) : null}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {activeTab === 'liked' ? (
            filteredSongs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Heart className="h-8 w-8 text-slate-300 dark:text-slate-600" />
                <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {likedSongs.length === 0
                    ? dict.likedDrawer.emptyTitle
                    : dict.likedDrawer.noMatchesTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {dict.likedDrawer.emptyHint}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {filteredSongs.map((song) => {
                  const isPreviewing = previewingKey === song.canonicalKey;
                  const rowKey = `liked:${song.canonicalKey}`;
                  const isLinksOpen = openLinksRowKey === rowKey;
                  return (
                    <li
                      key={song.canonicalKey}
                      className="rounded-2xl border border-slate-900/10 bg-white/70 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="flex min-w-0 flex-1 items-start gap-3">
                          {song.artworkUrl ? (
                            <img
                              src={song.artworkUrl}
                              alt={song.title}
                              loading="lazy"
                              className="h-11 w-11 shrink-0 rounded-xl object-cover"
                            />
                          ) : null}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {song.title}
                            </p>
                            <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                              {song.artist}
                            </p>
                            <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {song.stationName}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveSong(song)}
                          aria-label={formatTemplate(dict.likedDrawer.removeSongAria, {
                            title: song.title,
                          })}
                          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-900/5 hover:text-rose-500 motion-reduce:transition-none dark:hover:bg-white/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-2">
                        {song.previewUrl ? (
                          <button
                            type="button"
                            onClick={() =>
                              isPreviewing ? onStopPreview() : onPlayPreview(song)
                            }
                            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition motion-reduce:transition-none ${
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
                        ) : null}

                        <button
                          type="button"
                          aria-expanded={isLinksOpen}
                          aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
                            title: song.title,
                          })}
                          onClick={() =>
                            setOpenLinksRowKey((prev) => (prev === rowKey ? null : rowKey))
                          }
                          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition motion-reduce:transition-none ${
                            isLinksOpen
                              ? 'border-[#3b6df6]/35 bg-[#3b6df6]/12 text-[#3b6df6] dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                              : 'border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white hover:text-[#3b6df6] dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300'
                          }`}
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          <span>{dict.likedDrawer.openInLabel}</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 shrink-0 transition-transform motion-reduce:transition-none ${
                              isLinksOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                      </div>

                      {renderExternalLinksRow(rowKey, song)}
                    </li>
                  );
                })}
              </ul>
            )
          ) : filteredRecent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                {effectiveRecentlyPlayed.length === 0
                  ? dict.likedDrawer.recentEmptyTitle
                  : dict.likedDrawer.noMatchesTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {dict.likedDrawer.recentEmptyHint}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredRecent.map((entry, index) => {
                const isLiked = likedKeySet.has(entry.canonicalKey.trim().toLowerCase());
                const formattedTime = formatPlayedTimestamp(entry.playedAtIso, intlTag, {
                  justNow: dict.likedDrawer.justNow,
                  minutesAgo: dict.likedDrawer.minutesAgo,
                  hoursAgo: dict.likedDrawer.hoursAgo,
                });
                const rowKey = `recent:${entry.canonicalKey}:${entry.playedAtIso}:${index}`;
                const isLinksOpen = openLinksRowKey === rowKey;

                return (
                  <li
                    key={`${entry.canonicalKey}-${entry.playedAtIso}-${index}`}
                    className="rounded-2xl border border-slate-900/10 bg-white/70 p-3.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60"
                  >
                    <div className="flex items-center justify-between gap-2.5">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-900/10 bg-slate-900/5 dark:border-white/10 dark:bg-white/5">
                          {entry.artworkUrl ? (
                            <img
                              src={entry.artworkUrl}
                              alt={entry.title}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Music2 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {entry.title}
                          </p>
                          <p className="truncate text-xs text-slate-600 dark:text-slate-300">
                            {entry.artist}
                            {entry.album ? ` · ${entry.album}` : ''}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex max-w-[175px] items-center gap-1 truncate rounded-full border border-slate-900/10 bg-slate-900/5 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                              <Radio className="h-2.5 w-2.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                              <span className="truncate">{entry.stationName}</span>
                            </span>
                            <time
                              dateTime={entry.playedAtIso}
                              className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
                            >
                              {formattedTime}
                            </time>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-pressed={isLiked}
                        aria-label={formatTemplate(
                          isLiked
                            ? dict.likedDrawer.unlikeSongAria
                            : dict.likedDrawer.likeSongAria,
                          { title: entry.title },
                        )}
                        onClick={() => handleToggleLikeTrack(entry)}
                        className={`inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full border transition motion-reduce:transition-none ${
                          isLiked
                            ? 'border-rose-500/30 bg-rose-500/12 text-rose-500 hover:bg-rose-500/20 dark:border-rose-400/30 dark:bg-rose-500/20 dark:text-rose-400'
                            : 'border-slate-900/10 bg-white/80 text-slate-400 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:text-rose-400'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                      </button>
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        aria-expanded={isLinksOpen}
                        aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
                          title: entry.title,
                        })}
                        onClick={() =>
                          setOpenLinksRowKey((prev) => (prev === rowKey ? null : rowKey))
                        }
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                          isLinksOpen
                            ? 'border-[#3b6df6]/35 bg-[#3b6df6]/12 text-[#3b6df6] dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                            : 'border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white hover:text-[#3b6df6] dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300'
                        }`}
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{dict.likedDrawer.openInLabel}</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                            isLinksOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {renderExternalLinksRow(rowKey, entry)}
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
