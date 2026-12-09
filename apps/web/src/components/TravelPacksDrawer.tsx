'use client';

import React, { useMemo, useState } from 'react';
import {
  formatOfflineDuration,
  formatStorageBytes,
  getOfflinePackCatalog,
  searchArchiveCcPacks,
  type DownloadedOfflinePack,
  type OfflineDownloadProgress,
  type OfflinePackCatalogItem,
} from '@ez2listen/core';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  HardDrive,
  Loader2,
  Pause,
  Plane,
  Play,
  Search,
  ShieldCheck,
  Trash2,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useOfflinePacksCopy } from '../lib/offline-packs-copy';

export interface TravelPacksDrawerProps {
  open: boolean;
  onClose: () => void;
  isOffline: boolean;
  downloadedPacks: DownloadedOfflinePack[];
  downloadProgressByPackId: Record<string, OfflineDownloadProgress>;
  activeOfflinePackId: string | null;
  activeOfflineTrackIndex: number;
  isPlaying: boolean;
  offlineStorageBytes: number;
  onDownloadPack: (packOrId: string | OfflinePackCatalogItem) => void;
  onCancelDownload: (packId: string) => void;
  onDeletePack: (packId: string) => void;
  onPlayPackTrack: (packId: string, trackIndex?: number) => void;
  onTogglePlayPause: () => void;
}

export function TravelPacksDrawer({
  open,
  onClose,
  isOffline,
  downloadedPacks,
  downloadProgressByPackId,
  activeOfflinePackId,
  activeOfflineTrackIndex,
  isPlaying,
  offlineStorageBytes,
  onDownloadPack,
  onCancelDownload,
  onDeletePack,
  onPlayPackTrack,
  onTogglePlayPause,
}: TravelPacksDrawerProps): React.ReactElement | null {
  const copy = useOfflinePacksCopy();
  const [expandedPackIds, setExpandedPackIds] = useState<Record<string, boolean>>({});
  const [archiveQuery, setArchiveQuery] = useState('');
  const [commercialOnlySearch, setCommercialOnlySearch] = useState(true);
  const [archiveResults, setArchiveResults] = useState<OfflinePackCatalogItem[]>([]);
  const [searchingArchive, setSearchingArchive] = useState(false);
  const [archiveSearchError, setArchiveSearchError] = useState<string | null>(null);
  const [hasSearchedArchive, setHasSearchedArchive] = useState(false);

  const catalogPacks = useMemo(
    () => getOfflinePackCatalog({ includeDesktopOnly: false }),
    [],
  );

  const downloadedIds = useMemo(
    () => new Set(downloadedPacks.map((p) => p.packId)),
    [downloadedPacks],
  );

  if (!open) return null;

  const toggleExpanded = (packId: string): void => {
    setExpandedPackIds((prev) => ({ ...prev, [packId]: !prev[packId] }));
  };

  const handleArchiveSearch = async (event: React.FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const q = archiveQuery.trim();
    if (!q || isOffline) return;
    setSearchingArchive(true);
    setArchiveSearchError(null);
    setHasSearchedArchive(true);
    try {
      const results = await searchArchiveCcPacks(q, {
        commercialOnly: commercialOnlySearch,
        limit: 12,
      });
      setArchiveResults(results);
    } catch (err: unknown) {
      setArchiveResults([]);
      setArchiveSearchError(
        err instanceof Error ? err.message : 'Unable to search Archive.org right now.',
      );
    } finally {
      setSearchingArchive(false);
    }
  };

  const renderLicenseSafetyBadge = (commercialSafe?: boolean): React.ReactElement => {
    if (commercialSafe === true) {
      return (
        <span
          data-testid="commercial-safe-badge"
          className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300"
        >
          <ShieldCheck className="h-3 w-3" />
          <span>Commercial / Lobby Safe</span>
        </span>
      );
    }
    return (
      <span
        data-testid="personal-only-badge"
        className="inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-400/15 dark:text-amber-300"
      >
        <User className="h-3 w-3" />
        <span>Personal Only (NC)</span>
      </span>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/20 backdrop-blur-sm dark:bg-slate-950/60"
      role="dialog"
      aria-modal="true"
      aria-label={copy.drawerTitle}
    >
      <div className="apple-glass flex h-full w-full max-w-lg flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-900/10 px-5 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
              <Plane className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {copy.drawerTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{copy.drawerSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Storage + Airplane Mode status strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/10 px-5 py-3 text-xs dark:border-white/10">
          <div className="inline-flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-200">
            <HardDrive className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            <span>{copy.storageUsedLabel}:</span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatStorageBytes(offlineStorageBytes)}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${
              isOffline
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
            }`}
          >
            {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            <span>{isOffline ? copy.airplaneModeReady : copy.onlineReadyToDownload}</span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4">
          {/* Downloaded & Ready Offline */}
          <section aria-label={copy.downloadedSectionTitle}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {copy.downloadedSectionTitle} ({downloadedPacks.length})
              </h3>
            </div>

            {downloadedPacks.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-900/15 bg-white/40 px-4 py-6 text-center dark:border-white/15 dark:bg-slate-900/40">
                <Plane className="mx-auto h-7 w-7 text-slate-300 dark:text-slate-600" />
                <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                  {copy.downloadedEmptyTitle}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {copy.downloadedEmptyHint}
                </p>
              </div>
            ) : (
              <ul className="space-y-3">
                {downloadedPacks.map((pack) => {
                  const isActivePack = activeOfflinePackId === pack.packId;
                  const isExpanded = Boolean(expandedPackIds[pack.packId]);
                  return (
                    <li
                      key={pack.packId}
                      className={`rounded-2xl border p-3.5 transition ${
                        isActivePack
                          ? 'border-[#3b6df6]/40 bg-[#3b6df6]/8 dark:border-sky-400/40 dark:bg-sky-500/10'
                          : 'border-slate-900/10 bg-white/75 dark:border-white/10 dark:bg-slate-900/60'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {pack.artworkUrl ? (
                          <img
                            src={pack.artworkUrl}
                            alt={pack.title}
                            loading="lazy"
                            className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-xs"
                          />
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#3b6df6]/15 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400">
                            <Plane className="h-5 w-5" />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                              {pack.title}
                            </p>
                          </div>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {pack.tracks.length} {copy.tracksLabel} ·{' '}
                            {formatOfflineDuration(pack.totalDurationSeconds)} ·{' '}
                            {formatStorageBytes(pack.totalBytes)}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-block rounded-full bg-slate-900/5 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              {pack.moodTag}
                            </span>
                            {renderLicenseSafetyBadge(pack.commercialSafe)}
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (isActivePack) {
                                onTogglePlayPause();
                              } else {
                                onPlayPackTrack(pack.packId, 0);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6]"
                          >
                            {isActivePack && isPlaying ? (
                              <>
                                <Pause className="h-3.5 w-3.5" />
                                <span>{copy.pausePack}</span>
                              </>
                            ) : (
                              <>
                                <Play className="h-3.5 w-3.5 fill-current" />
                                <span>{copy.playPack}</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => toggleExpanded(pack.packId)}
                            className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white/80 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-3.5 w-3.5" />
                                <span>{copy.collapseTracks}</span>
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3.5 w-3.5" />
                                <span>{copy.expandTracks}</span>
                              </>
                            )}
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onDeletePack(pack.packId)}
                          aria-label={`${copy.deletePackAria}: ${pack.title}`}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{copy.deletePack}</span>
                        </button>
                      </div>

                      {isExpanded ? (
                        <ul className="mt-3 space-y-1 border-t border-slate-900/10 pt-2.5 dark:border-white/10">
                          {pack.tracks.map((track, idx) => {
                            const isActiveTrack =
                              isActivePack && activeOfflineTrackIndex === idx;
                            return (
                              <li key={track.id}>
                                <button
                                  type="button"
                                  onClick={() => onPlayPackTrack(pack.packId, idx)}
                                  aria-label={`${copy.playTrackAria}: ${track.title}`}
                                  className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs transition ${
                                    isActiveTrack
                                      ? 'bg-[#3b6df6]/15 font-semibold text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                                      : 'text-slate-700 hover:bg-slate-900/5 dark:text-slate-300 dark:hover:bg-white/5'
                                  }`}
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    <span className="w-4 shrink-0 font-mono text-[11px] text-slate-400">
                                      {idx + 1}.
                                    </span>
                                    <span className="truncate">{track.title}</span>
                                  </span>
                                  <span className="shrink-0 font-mono text-[11px] text-slate-400">
                                    {track.durationSeconds
                                      ? formatOfflineDuration(track.durationSeconds)
                                      : '—'}
                                  </span>
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Live Search Archive.org CC Music */}
          <section aria-label="Search Archive.org CC Music">
            <div className="mb-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Search Archive.org CC Music
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                Discover &amp; download thousands of free CC0 / CC-BY albums for offline playback.
              </p>
            </div>

            <form
              onSubmit={(event) => {
                void handleArchiveSearch(event);
              }}
              className="space-y-2 rounded-2xl border border-slate-900/10 bg-white/75 p-3 dark:border-white/10 dark:bg-slate-900/60"
            >
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={archiveQuery}
                    onChange={(event) => setArchiveQuery(event.target.value)}
                    disabled={isOffline}
                    placeholder="e.g. ambient piano, bach, jazz, lofi..."
                    aria-label="Search Archive.org Creative Commons music"
                    className="w-full rounded-full border border-slate-900/10 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none disabled:opacity-50 dark:border-white/10 dark:bg-slate-950/70 dark:text-slate-100"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isOffline || searchingArchive || archiveQuery.trim().length === 0}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  {searchingArchive ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                  <span>Search</span>
                </button>
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={commercialOnlySearch}
                  onChange={(event) => setCommercialOnlySearch(event.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#3b6df6]"
                />
                <span>Commercial / Lobby Safe only (CC0 / CC-BY)</span>
              </label>
            </form>

            {archiveSearchError ? (
              <p className="mt-2 text-xs text-rose-600 dark:text-rose-400">
                {archiveSearchError}
              </p>
            ) : null}

            {archiveResults.length > 0 ? (
              <ul className="mt-3 space-y-2.5">
                {archiveResults.map((pack) => {
                  const isDownloaded = downloadedIds.has(pack.id);
                  const progress = downloadProgressByPackId[pack.id];
                  const isBusy =
                    progress?.status === 'resolving' || progress?.status === 'downloading';

                  return (
                    <li
                      key={pack.id}
                      className="rounded-2xl border border-slate-900/10 bg-white/75 p-3 dark:border-white/10 dark:bg-slate-900/60"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={pack.artworkUrl}
                          alt={pack.title}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 rounded-xl object-cover shadow-xs"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <h4 className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                              {pack.title}
                            </h4>
                            {renderLicenseSafetyBadge(pack.commercialSafe)}
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-300">
                            {pack.description}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                            <span>
                              {copy.mbEstimatePrefix}
                              {pack.estimatedSizeMb} MB
                            </span>
                            <a
                              href={pack.licenseUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#3b6df6] hover:underline dark:text-sky-400"
                            >
                              <span>{pack.licenseName}</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          </div>
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        {isDownloaded ? (
                          <button
                            type="button"
                            onClick={() => onPlayPackTrack(pack.id, 0)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/12 px-3 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-[#3b6df6]/20 dark:bg-sky-400/15 dark:text-sky-300"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>{copy.playPack}</span>
                          </button>
                        ) : isBusy && progress ? (
                          <div className="flex flex-1 items-center justify-between gap-2 text-xs">
                            <span className="font-mono text-[11px] font-semibold text-[#3b6df6] dark:text-sky-400">
                              {progress.percent}%
                            </span>
                            <button
                              type="button"
                              onClick={() => onCancelDownload(pack.id)}
                              className="rounded-full px-2 py-0.5 font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
                            >
                              {copy.cancelDownload}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={isOffline}
                            onClick={() => onDownloadPack(pack)}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3 py-1 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6] disabled:opacity-45"
                          >
                            <Download className="h-3 w-3" />
                            <span>{copy.downloadPack}</span>
                          </button>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : hasSearchedArchive && !searchingArchive && !archiveSearchError ? (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                No Creative Commons audio packs found for &ldquo;{archiveQuery.trim()}&rdquo;.
              </p>
            ) : null}
          </section>

          {/* Available Travel Packs */}
          <section aria-label={copy.availableSectionTitle}>
            <div className="mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {copy.availableSectionTitle}
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                {copy.availableHint}
              </p>
            </div>

            <ul className="space-y-3">
              {catalogPacks.map((pack) => {
                const isDownloaded = downloadedIds.has(pack.id);
                const progress = downloadProgressByPackId[pack.id];
                const isBusy =
                  progress?.status === 'resolving' || progress?.status === 'downloading';

                return (
                  <li
                    key={pack.id}
                    className="rounded-2xl border border-slate-900/10 bg-white/75 p-3.5 dark:border-white/10 dark:bg-slate-900/60"
                  >
                    <div className="flex items-start gap-3">
                      <img
                        src={pack.artworkUrl}
                        alt={pack.title}
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-xl object-cover shadow-xs"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {pack.title}
                          </h4>
                          <span className="rounded-full bg-[#3b6df6]/10 px-2 py-0.5 text-[11px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                            {pack.moodTag}
                          </span>
                          {renderLicenseSafetyBadge(pack.commercialSafe)}
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                          {pack.description}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                          <span>
                            {copy.mbEstimatePrefix}
                            {pack.estimatedMinutes} {copy.minLabel} · {copy.mbEstimatePrefix}
                            {pack.estimatedSizeMb} MB · {pack.estimatedTrackCount}{' '}
                            {copy.tracksLabel}
                          </span>
                          <a
                            href={pack.licenseUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#3b6df6] hover:underline dark:text-sky-400"
                          >
                            <span>
                              {copy.licenseAttributionLabel}: {pack.licenseName}
                            </span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      {isDownloaded ? (
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>{copy.downloadedBadge}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => onPlayPackTrack(pack.id, 0)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/12 px-3 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-[#3b6df6]/20 dark:bg-sky-400/15 dark:text-sky-300"
                          >
                            <Play className="h-3 w-3 fill-current" />
                            <span>{copy.playPack}</span>
                          </button>
                        </div>
                      ) : isBusy && progress ? (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                              {progress.status === 'resolving'
                                ? copy.resolvingTracks
                                : `${copy.downloadingTrackTemplate
                                    .replace('{current}', String(progress.currentTrackIndex + 1))
                                    .replace('{total}', String(progress.totalTracks || pack.estimatedTrackCount))}${
                                    progress.currentTrackTitle
                                      ? ` · ${progress.currentTrackTitle}`
                                      : ''
                                  }`}
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-semibold text-[#3b6df6] dark:text-sky-400">
                              {progress.percent}%
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
                            <div
                              className="h-full rounded-full bg-[#3b6df6] transition-all duration-200 dark:bg-sky-400"
                              style={{ width: `${Math.max(4, progress.percent)}%` }}
                            />
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                            <span>{formatStorageBytes(progress.bytesDownloaded)}</span>
                            <button
                              type="button"
                              onClick={() => onCancelDownload(pack.id)}
                              className="rounded-full px-2.5 py-1 font-semibold text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
                            >
                              {copy.cancelDownload}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          {progress?.status === 'error' ? (
                            <p className="text-xs text-rose-600 dark:text-rose-400">
                              {copy.downloadErrorPrefix} {progress.errorMessage}
                            </p>
                          ) : progress?.status === 'cancelled' ? (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {copy.downloadCancelled}
                            </p>
                          ) : null}

                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              disabled={isOffline}
                              onClick={() => onDownloadPack(pack.id)}
                              className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#2b5ce6] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              <Download className="h-3.5 w-3.5" />
                              <span>
                                {progress?.status === 'error'
                                  ? copy.retryDownload
                                  : copy.downloadPack}
                              </span>
                            </button>
                            {isOffline ? (
                              <span className="text-[11px] text-amber-600 dark:text-amber-300">
                                {copy.offlineDownloadDisabled}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
