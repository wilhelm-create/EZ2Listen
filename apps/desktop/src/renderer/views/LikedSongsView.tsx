import React, { useMemo, useState } from 'react';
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
  Share2,
  Square,
  Trash2,
} from 'lucide-react';
import {
  buildExternalTrackLinks,
  exportTracksToCsv,
  exportTracksToM3u8,
  historyEntryToNowPlayingTrack,
  isSafeExternalUrl,
  type ExportFormat,
} from '@ez2listen/core';
import { usePlayerStore } from '../store/use-player-store';

type CollectionTab = 'liked' | 'recent';

function formatDesktopPlayedAt(playedAtIso: string): string {
  const ms = Date.parse(playedAtIso);
  if (!Number.isFinite(ms)) return playedAtIso;
  const date = new Date(ms);
  const clock = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 60) return `Just now · ${clock}`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago · ${clock}`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago · ${clock}`;
  const day = date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return `${day} · ${clock}`;
}

function triggerDesktopBlobDownload(content: string, mimeType: string, fileName: string): void {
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

export function LikedSongsView() {
  const likedSongs = usePlayerStore((s) => s.likedSongs);
  const recentlyPlayed = usePlayerStore((s) => s.recentlyPlayed);
  const previewingUrl = usePlayerStore((s) => s.previewingUrl);
  const playPreview = usePlayerStore((s) => s.playPreview);
  const stopPreview = usePlayerStore((s) => s.stopPreview);
  const toggleLikeTrack = usePlayerStore((s) => s.toggleLikeTrack);
  const clearRecentlyPlayed = usePlayerStore((s) => s.clearRecentlyPlayed);
  const openShareModal = usePlayerStore((s) => s.openShareModal);
  const exportLikedSongs = usePlayerStore((s) => s.exportLikedSongs);
  const showToast = usePlayerStore((s) => s.showToast);

  const [activeTab, setActiveTab] = useState<CollectionTab>('liked');
  const [query, setQuery] = useState('');
  const [confirmingClear, setConfirmingClear] = useState(false);
  const [openLinksRowKey, setOpenLinksRowKey] = useState<string | null>(null);

  const likedKeySet = useMemo(() => {
    const keys = new Set<string>();
    for (const song of likedSongs) {
      keys.add(song.canonicalKey.trim().toLowerCase());
    }
    return keys;
  }, [likedSongs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return likedSongs;
    return likedSongs.filter(
      (song) =>
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.stationName.toLowerCase().includes(q) ||
        (song.album?.toLowerCase().includes(q) ?? false),
    );
  }, [likedSongs, query]);

  const filteredRecent = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return recentlyPlayed;
    return recentlyPlayed.filter(
      (entry) =>
        entry.title.toLowerCase().includes(q) ||
        entry.artist.toLowerCase().includes(q) ||
        entry.stationName.toLowerCase().includes(q) ||
        (entry.album?.toLowerCase().includes(q) ?? false),
    );
  }, [recentlyPlayed, query]);

  const activeExportTracks = activeTab === 'liked' ? filtered : filteredRecent;
  const exportFileBase =
    activeTab === 'liked' ? 'ez2listen-liked-songs' : 'ez2listen-recently-played';

  const handleDownloadCsv = (): void => {
    if (activeExportTracks.length === 0) return;
    const content = exportTracksToCsv(activeExportTracks);
    triggerDesktopBlobDownload(content, 'text/csv;charset=utf-8', `${exportFileBase}.csv`);
    showToast(`Exported ${activeTab === 'liked' ? 'Liked Songs' : 'Recently Played'} (.CSV)`);
  };

  const handleDownloadM3u8 = (): void => {
    if (activeExportTracks.length === 0) return;
    const content = exportTracksToM3u8(activeExportTracks);
    triggerDesktopBlobDownload(
      content,
      'audio/x-mpegurl;charset=utf-8',
      `${exportFileBase}.m3u8`,
    );
    showToast(`Exported ${activeTab === 'liked' ? 'Liked Songs' : 'Recently Played'} (.M3U8)`);
  };

  const handleLegacyExport = (format: ExportFormat): void => {
    void exportLikedSongs(format);
  };

  const handleOpenExternalLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    url: string,
  ): void => {
    if (!isSafeExternalUrl(url)) {
      event.preventDefault();
      return;
    }
    if (typeof window !== 'undefined' && window.ez2listen?.openExternalUrl) {
      event.preventDefault();
      void window.ez2listen.openExternalUrl(url);
    }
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
        aria-label={`Open ${track.title} in streaming services`}
        className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-900/10 pt-3 dark:border-white/10"
      >
        {links.map((link) => (
          <a
            key={link.platform}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(event) => handleOpenExternalLink(event, link.url)}
            aria-label={`Open ${track.title} on ${link.label}`}
            className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800"
          >
            <span>{link.label}</span>
            <ExternalLink className="h-3 w-3 shrink-0 opacity-75" />
          </a>
        ))}
      </div>
    );
  };

  return (
    <section className="flex h-full flex-col gap-5 overflow-y-auto p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {activeTab === 'liked'
              ? `Liked Songs (${likedSongs.length})`
              : `Recently Played (${recentlyPlayed.length})`}
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {activeTab === 'liked'
              ? '100% local privacy-first collection with 30s track previews, streaming links, and one-click CSV, M3U8, JSON, or TXT export.'
              : 'Automatic local song journal (last 100 live tracks) — rescue any song or export CSV & M3U8 playlists.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                activeTab === 'liked'
                  ? 'Filter liked songs...'
                  : 'Filter recently played...'
              }
              aria-label={
                activeTab === 'liked'
                  ? 'Filter liked songs'
                  : 'Filter recently played'
              }
              className="apple-glass-pill min-h-[44px] rounded-full py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100"
            />
          </div>

          <button
            type="button"
            disabled={activeExportTracks.length === 0}
            onClick={handleDownloadCsv}
            aria-label="Download CSV"
            className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            .CSV
          </button>

          <button
            type="button"
            disabled={activeExportTracks.length === 0}
            onClick={handleDownloadM3u8}
            aria-label="Download M3U8 playlist"
            className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Download className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            .M3U8
          </button>

          {activeTab === 'liked' ? (
            (['json', 'txt'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => handleLegacyExport(fmt)}
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1 rounded-full px-3 text-xs font-medium text-slate-700 transition hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Download className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                .{fmt.toUpperCase()}
              </button>
            ))
          ) : recentlyPlayed.length > 0 ? (
            confirmingClear ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearRecentlyPlayed();
                    setConfirmingClear(false);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-rose-500 px-3.5 text-xs font-semibold text-white transition hover:bg-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingClear(false)}
                  className="apple-glass-pill inline-flex min-h-[44px] items-center rounded-full px-3.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingClear(true)}
                className="apple-glass-pill inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-slate-700 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-200 dark:hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear History
              </button>
            )
          ) : null}
        </div>
      </header>

      {/* Segmented Tab Bar */}
      <div
        role="tablist"
        aria-label="Liked Songs and Recently Played"
        className="apple-glass-card inline-grid w-full max-w-md grid-cols-2 gap-1.5 rounded-2xl p-1"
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
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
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
          <span>Liked Songs</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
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
          className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold transition ${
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
          <span>Recently Played</span>
          <span
            className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
              activeTab === 'recent'
                ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                : 'bg-slate-900/8 text-slate-600 dark:bg-white/10 dark:text-slate-300'
            }`}
          >
            {recentlyPlayed.length}
          </span>
        </button>
      </div>

      {activeTab === 'liked' ? (
        filtered.length === 0 ? (
          <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl p-12 text-center">
            <Heart className="mb-3 h-8 w-8 text-[#3b6df6]/70 dark:text-sky-400/70" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {likedSongs.length === 0
                ? 'No liked songs saved yet'
                : `No songs match "${query}"`}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Tap the heart icon in the player bar or press Ctrl+Alt+L anywhere on Windows to save a track.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map((song) => {
              const isPreviewing = Boolean(
                song.previewUrl && previewingUrl === song.previewUrl,
              );
              const rowKey = `liked:${song.canonicalKey}`;
              const isLinksOpen = openLinksRowKey === rowKey;
              return (
                <div
                  key={song.canonicalKey}
                  className="apple-glass-card rounded-2xl px-4 py-3 transition hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-900/5 dark:bg-slate-900">
                        {song.artworkUrl ? (
                          <img
                            src={song.artworkUrl}
                            alt={song.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Heart className="h-4 w-4 text-rose-500 dark:text-rose-400" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {song.title}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {song.artist}
                          {song.album ? ` · ${song.album}` : ''} · {song.stationName}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap shrink-0 items-center gap-2">
                      {song.previewUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            isPreviewing
                              ? stopPreview()
                              : void playPreview(song.previewUrl ?? '')
                          }
                          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${
                            isPreviewing
                              ? 'bg-[#3b6df6] text-white'
                              : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800'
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
                        aria-expanded={isLinksOpen}
                        aria-label={`Open ${song.title} in streaming services`}
                        onClick={() =>
                          setOpenLinksRowKey((prev) => (prev === rowKey ? null : rowKey))
                        }
                        className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                          isLinksOpen
                            ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                            : 'apple-glass-pill text-slate-700 hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300'
                        }`}
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>Open in...</span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                            isLinksOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => openShareModal({ track: song, station: null })}
                        aria-label={`Share ${song.title}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300"
                      >
                        <Share2 className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => void toggleLikeTrack(song)}
                        aria-label={`Remove ${song.title}`}
                        className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {renderExternalLinksRow(rowKey, song)}
                </div>
              );
            })}
          </div>
        )
      ) : filteredRecent.length === 0 ? (
        <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl p-12 text-center">
          <Clock className="mb-3 h-8 w-8 text-[#3b6df6]/70 dark:text-sky-400/70" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {recentlyPlayed.length === 0
              ? 'No recently played songs yet'
              : `No songs match "${query}"`}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Live radio tracks are logged here automatically so you can rescue any song with one click.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredRecent.map((entry, index) => {
            const isLiked = likedKeySet.has(entry.canonicalKey.trim().toLowerCase());
            const rowKey = `recent:${entry.canonicalKey}:${entry.playedAtIso}:${index}`;
            const isLinksOpen = openLinksRowKey === rowKey;
            return (
              <div
                key={`${entry.canonicalKey}-${entry.playedAtIso}-${index}`}
                className="apple-glass-card rounded-2xl px-4 py-3 transition hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-900/5 dark:bg-slate-900">
                      {entry.artworkUrl ? (
                        <img
                          src={entry.artworkUrl}
                          alt={entry.title}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <Music2 className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.title}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {entry.artist}
                        {entry.album ? ` · ${entry.album}` : ''}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-slate-900/5 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/10 dark:bg-white/10 dark:text-slate-300">
                          <Radio className="h-2.5 w-2.5 text-[#3b6df6] dark:text-sky-400" />
                          {entry.stationName}
                        </span>
                        <time
                          dateTime={entry.playedAtIso}
                          className="text-[11px] font-medium text-slate-500 dark:text-slate-400"
                        >
                          {formatDesktopPlayedAt(entry.playedAtIso)}
                        </time>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    <button
                      type="button"
                      aria-expanded={isLinksOpen}
                      aria-label={`Open ${entry.title} in streaming services`}
                      onClick={() =>
                        setOpenLinksRowKey((prev) => (prev === rowKey ? null : rowKey))
                      }
                      className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                        isLinksOpen
                          ? 'bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/20 dark:text-sky-300'
                          : 'apple-glass-pill text-slate-700 hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300'
                      }`}
                    >
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                      <span>Open in...</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 transition-transform ${
                          isLinksOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openShareModal({
                          track: historyEntryToNowPlayingTrack(entry),
                          station: null,
                        })
                      }
                      aria-label={`Share ${entry.title}`}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-900/5 hover:text-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-sky-300"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      aria-pressed={isLiked}
                      aria-label={isLiked ? `Unlike ${entry.title}` : `Like ${entry.title}`}
                      onClick={() => void toggleLikeTrack(entry)}
                      className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition ${
                        isLiked
                          ? 'border-rose-500/30 bg-rose-500/15 text-rose-500 hover:bg-rose-500/25 dark:border-rose-400/30 dark:bg-rose-500/20 dark:text-rose-400'
                          : 'border-slate-900/10 bg-white/70 text-slate-500 hover:border-rose-500/30 hover:bg-rose-500/10 hover:text-rose-500 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:text-rose-400'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                {renderExternalLinksRow(rowKey, entry)}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
