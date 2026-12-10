'use client';

import React, { useEffect, useMemo, useState } from 'react';
import type { LikedSong, RecentlyPlayedEntry } from '@ez2listen/core';
import {
  MAX_RECENTLY_PLAYED_ENTRIES,
  buildExternalTrackLinks,
  exportTracksToCsv,
  exportTracksToM3u8,
  filterRecentlyPlayedEntries,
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
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { LOCALE_META, formatTemplate, type Locale } from '../lib/i18n/locales';

export interface RecentlyPlayedDrawerProps {
  open: boolean;
  onClose: () => void;
  recentlyPlayed: RecentlyPlayedEntry[];
  likedSongs: LikedSong[];
  onToggleLikeTrack: (track: RecentlyPlayedEntry) => void;
  onReplayStation: (stationId: string) => void;
  onClearRecentlyPlayed: () => void;
}

const REPLAY_STATION_LABELS: Partial<Record<Locale, string>> = {
  en: 'Replay Station',
  ro: 'Redă postul',
  es: 'Repetir emisora',
  de: 'Sender abspielen',
  fr: 'Rejouer la station',
  it: 'Riproduci stazione',
  pt: 'Tocar estação',
  pl: 'Odtwórz stację',
  el: 'Αναπαραγωγή σταθμού',
  cs: 'Přehrát stanici',
  hr: 'Reproduciraj postaju',
  nl: 'Station afspelen',
  hu: 'Állomás lejátszása',
  bg: 'Пусни станцията',
  ru: 'Включить станцию',
  tr: 'İstasyonu çal',
  uk: 'Відтворити станцію',
  sv: 'Spela station',
  da: 'Afspil station',
  fi: 'Toista asema',
};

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

export function RecentlyPlayedDrawer({
  open,
  onClose,
  recentlyPlayed,
  likedSongs,
  onToggleLikeTrack,
  onReplayStation,
  onClearRecentlyPlayed,
}: RecentlyPlayedDrawerProps): React.ReactElement | null {
  const { locale, dict } = useI18n();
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

  const boundedEntries = useMemo(
    () => recentlyPlayed.slice(0, MAX_RECENTLY_PLAYED_ENTRIES),
    [recentlyPlayed],
  );

  const likedKeySet = useMemo(() => {
    const keys = new Set<string>();
    for (const song of likedSongs) {
      keys.add(song.canonicalKey.trim().toLowerCase());
    }
    return keys;
  }, [likedSongs]);

  const filteredEntries = useMemo(
    () => filterRecentlyPlayedEntries(boundedEntries, search),
    [boundedEntries, search],
  );

  if (!open) return null;

  const intlTag = LOCALE_META[locale]?.intlTag ?? 'en-US';
  const replayLabel = REPLAY_STATION_LABELS[locale] ?? REPLAY_STATION_LABELS.en ?? 'Replay Station';

  const handleDownloadCsv = (): void => {
    if (filteredEntries.length === 0) return;
    const content = exportTracksToCsv(filteredEntries);
    triggerBlobDownload(content, 'text/csv;charset=utf-8', 'ez2listen-recently-played.csv');
  };

  const handleDownloadM3u8 = (): void => {
    if (filteredEntries.length === 0) return;
    const content = exportTracksToM3u8(filteredEntries);
    triggerBlobDownload(content, 'audio/x-mpegurl;charset=utf-8', 'ez2listen-recently-played.m3u8');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-end bg-slate-900/20 backdrop-blur-sm sm:items-stretch dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={dict.likedDrawer.tabRecent}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="apple-glass flex max-h-[90dvh] w-full flex-col overflow-x-hidden rounded-t-2xl pb-[env(safe-area-inset-bottom)] motion-reduce:transition-none sm:h-full sm:max-h-none sm:max-w-md sm:rounded-none sm:pb-0">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-900/10 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div className="flex min-w-0 items-center gap-2.5">
            <Clock className="h-5 w-5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
            <div className="min-w-0">
              <h2 className="truncate text-base font-semibold text-slate-900 dark:text-slate-100">
                {dict.likedDrawer.tabRecent}
              </h2>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {formatTemplate(dict.likedDrawer.recentSubtitle, {
                  count: boundedEntries.length,
                  trackWord:
                    boundedEntries.length === 1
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

        {/* Search + Export + Clear History */}
        <div className="space-y-3 border-b border-slate-900/10 px-4 py-3.5 sm:px-5 dark:border-white/10">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              role="searchbox"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={dict.likedDrawer.recentSearchPlaceholder}
              aria-label={dict.likedDrawer.recentSearchPlaceholder}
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
                disabled={filteredEntries.length === 0}
                onClick={handleDownloadCsv}
                aria-label={dict.likedDrawer.exportCsvAria}
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                .csv
              </button>
              <button
                type="button"
                disabled={filteredEntries.length === 0}
                onClick={handleDownloadM3u8}
                aria-label={dict.likedDrawer.exportM3u8Aria}
                className="inline-flex min-h-[44px] items-center rounded-full border border-slate-900/10 bg-white/80 px-3 text-xs font-semibold uppercase text-[#3b6df6] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/80 dark:text-sky-400 dark:hover:bg-slate-800"
              >
                .m3u8
              </button>
            </div>

            {boundedEntries.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1.5">
                {confirmingClear ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onClearRecentlyPlayed();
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

        {/* Timeline List */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {filteredEntries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Clock className="h-8 w-8 text-slate-300 dark:text-slate-600" />
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-200">
                {boundedEntries.length === 0
                  ? dict.likedDrawer.recentEmptyTitle
                  : dict.likedDrawer.noMatchesTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {dict.likedDrawer.recentEmptyHint}
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {filteredEntries.map((entry, index) => {
                const isLiked = likedKeySet.has(entry.canonicalKey.trim().toLowerCase());
                const formattedTime = formatPlayedTimestamp(entry.playedAtIso, intlTag, {
                  justNow: dict.likedDrawer.justNow,
                  minutesAgo: dict.likedDrawer.minutesAgo,
                  hoursAgo: dict.likedDrawer.hoursAgo,
                });
                const rowKey = `timeline:${entry.canonicalKey}:${entry.playedAtIso}:${index}`;
                const isLinksOpen = openLinksRowKey === rowKey;
                const externalLinks = isLinksOpen ? buildExternalTrackLinks(entry) : [];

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
                        onClick={() => onToggleLikeTrack(entry)}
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
                        onClick={() => onReplayStation(entry.stationId)}
                        aria-label={`${replayLabel}: ${entry.stationName}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-3 text-xs font-semibold text-[#3b6df6] transition hover:bg-[#3b6df6]/20 motion-reduce:transition-none dark:bg-sky-400/15 dark:text-sky-300 dark:hover:bg-sky-400/25"
                      >
                        <Play className="h-3.5 w-3.5 shrink-0" />
                        <span>{replayLabel}</span>
                      </button>

                      <button
                        type="button"
                        aria-expanded={isLinksOpen}
                        aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
                          title: entry.title,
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

                    {isLinksOpen ? (
                      <div
                        role="group"
                        aria-label={formatTemplate(dict.likedDrawer.openInTrackAria, {
                          title: entry.title,
                        })}
                        className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-slate-900/10 pt-2.5 dark:border-white/10"
                      >
                        {externalLinks.map((link) => (
                          <a
                            key={link.platform}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={formatTemplate(dict.likedDrawer.openOnPlatformAria, {
                              title: entry.title,
                              platform: link.label,
                            })}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-slate-900/10 bg-white/85 px-3 text-xs font-semibold text-[#3b6df6] transition hover:border-[#3b6df6]/35 hover:bg-white motion-reduce:transition-none dark:border-white/10 dark:bg-slate-800/85 dark:text-sky-300 dark:hover:border-sky-400/40 dark:hover:bg-slate-800"
                          >
                            <span>{link.label}</span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
                          </a>
                        ))}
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
