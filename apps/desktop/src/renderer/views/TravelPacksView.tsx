import { useMemo, useState, type FormEvent } from 'react';
import {
  formatOfflineDuration,
  formatStorageBytes,
  getOfflinePackCatalog,
  isSafeExternalUrl,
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
  FolderOpen,
  HardDrive,
  Loader2,
  Music2,
  Pause,
  Plane,
  Play,
  Radio,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { usePlayerStore } from '../store/use-player-store';

type LicenseFilter = 'all' | 'commercial' | 'personal';

function CommercialBadge({ commercialSafe }: { commercialSafe?: boolean }) {
  if (commercialSafe) {
    return (
      <span
        title="CC0 / CC-BY — cleared for hotel lobbies, cafés, and commercial spaces"
        className="inline-flex items-center gap-1 rounded-full border border-[#3b6df6]/30 bg-[#3b6df6]/10 px-2 py-0.5 text-[10px] font-semibold text-[#2563eb] dark:border-sky-400/35 dark:bg-sky-400/15 dark:text-sky-300"
      >
        <ShieldCheck className="h-3 w-3" />
        Lobby / Commercial Safe
      </span>
    );
  }
  return (
    <span
      title="Non-Commercial (NC) or listener-supported personal listening only"
      className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300"
    >
      <UserCheck className="h-3 w-3" />
      Personal Only (NC)
    </span>
  );
}

function CatalogPackCard({
  item,
  downloaded,
  progress,
  onDownload,
  onCancel,
  onPlay,
  onOpenExternal,
}: {
  item: OfflinePackCatalogItem;
  downloaded: DownloadedOfflinePack | undefined;
  progress: OfflineDownloadProgress | undefined;
  onDownload: (packId: string) => void;
  onCancel: (packId: string) => void;
  onPlay: (packId: string) => void;
  onOpenExternal: (url: string) => void;
}) {
  const isDownloading =
    progress?.status === 'resolving' || progress?.status === 'downloading';

  return (
    <article className="apple-glass-card flex flex-col justify-between gap-3 rounded-3xl p-4 transition hover:shadow-md">
      <div className="flex items-start gap-3.5">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-900/5 shadow-sm dark:bg-slate-900">
          {item.artworkUrl ? (
            <img
              src={item.artworkUrl}
              alt={item.title}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <Radio className="h-6 w-6 text-[#3b6df6] dark:text-sky-400" />
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[10px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
              {item.moodTag}
            </span>
            <CommercialBadge commercialSafe={item.commercialSafe} />
            <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
              ~{item.estimatedMinutes} min · ~{item.estimatedSizeMb} MB
            </span>
            {downloaded ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/12 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:bg-sky-400/15 dark:text-sky-300">
                <CheckCircle2 className="h-3 w-3" />
                Saved
              </span>
            ) : null}
          </div>

          <h3 className="mt-1.5 truncate text-sm font-bold text-slate-900 dark:text-white">
            {item.title}
          </h3>
          <p className="truncate text-xs font-medium text-slate-600 dark:text-slate-300">
            {item.subtitle}
          </p>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
            {item.description}
          </p>
        </div>
      </div>

      {isDownloading && progress ? (
        <div className="space-y-1.5 rounded-2xl bg-slate-900/4 p-2.5 dark:bg-white/5">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            <span className="flex items-center gap-1.5 truncate font-medium text-slate-700 dark:text-slate-200">
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#3b6df6] dark:text-sky-400" />
              {progress.status === 'resolving'
                ? 'Resolving pack tracks...'
                : progress.currentTrackTitle
                  ? `Track ${progress.currentTrackIndex}/${progress.totalTracks}: ${progress.currentTrackTitle}`
                  : `Downloading ${progress.currentTrackIndex}/${progress.totalTracks}...`}
            </span>
            <span className="shrink-0 font-mono text-[11px] font-semibold text-[#3b6df6] dark:text-sky-300">
              {progress.percent}%
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900/10 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-[#3b6df6] transition-all duration-150 dark:bg-sky-400"
              style={{ width: `${Math.max(4, Math.min(100, progress.percent))}%` }}
            />
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/6 pt-2.5 dark:border-white/8">
        <button
          type="button"
          onClick={() => onOpenExternal(item.licenseUrl)}
          title={item.attributionText}
          className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-medium text-slate-500 transition hover:text-[#3b6df6] dark:text-slate-400 dark:hover:text-sky-300"
        >
          <span className="truncate">{item.licenseName}</span>
          <ExternalLink className="h-3 w-3 shrink-0" />
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          {isDownloading ? (
            <button
              type="button"
              onClick={() => onCancel(item.id)}
              className="inline-flex items-center gap-1 rounded-full bg-rose-500/12 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/20 dark:bg-rose-500/20 dark:text-rose-300"
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          ) : (
            <>
              {downloaded ? (
                <button
                  type="button"
                  onClick={() => onPlay(item.id)}
                  className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Play Offline
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => onDownload(item.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  downloaded
                    ? 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800'
                    : 'bg-[#3b6df6] text-white shadow-sm hover:bg-[#2b5ce6]'
                }`}
              >
                <Download className="h-3.5 w-3.5" />
                {downloaded ? 'Refresh' : 'Download'}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function TravelPacksView() {
  const downloadedPacks = usePlayerStore((s) => s.downloadedPacks);
  const offlineStorageBytes = usePlayerStore((s) => s.offlineStorageBytes);
  const downloadProgressByPackId = usePlayerStore((s) => s.downloadProgressByPackId);
  const activeOfflinePackId = usePlayerStore((s) => s.activeOfflinePackId);
  const activeOfflineTrackIndex = usePlayerStore((s) => s.activeOfflineTrackIndex);
  const isPlaying = usePlayerStore((s) => s.isPlaying);

  const downloadOfflinePack = usePlayerStore((s) => s.downloadOfflinePack);
  const cancelOfflineDownload = usePlayerStore((s) => s.cancelOfflineDownload);
  const deleteOfflinePack = usePlayerStore((s) => s.deleteOfflinePack);
  const openOfflineFolder = usePlayerStore((s) => s.openOfflineFolder);
  const playOfflinePackTrack = usePlayerStore((s) => s.playOfflinePackTrack);
  const togglePlayPause = usePlayerStore((s) => s.togglePlayPause);

  const [expandedPackIds, setExpandedPackIds] = useState<Record<string, boolean>>({});
  const [licenseFilter, setLicenseFilter] = useState<LicenseFilter>('all');
  const [archiveQuery, setArchiveQuery] = useState('');
  const [archiveResults, setArchiveResults] = useState<OfflinePackCatalogItem[]>([]);
  const [searchingArchive, setSearchingArchive] = useState(false);

  const catalog = useMemo(() => getOfflinePackCatalog({ includeDesktopOnly: true }), []);
  const catalogById = useMemo(
    () => new Map(catalog.map((item) => [item.id, item])),
    [catalog]
  );

  const filteredCatalog = useMemo(() => {
    if (licenseFilter === 'commercial') {
      return catalog.filter((item) => item.commercialSafe === true);
    }
    if (licenseFilter === 'personal') {
      return catalog.filter((item) => !item.commercialSafe);
    }
    return catalog;
  }, [catalog, licenseFilter]);

  const rpBlocks = useMemo(
    () => filteredCatalog.filter((item) => item.source === 'radioparadise-block'),
    [filteredCatalog]
  );
  const archivePacks = useMemo(
    () => filteredCatalog.filter((item) => item.source === 'archive-cc'),
    [filteredCatalog]
  );
  const commercialSafeCount = useMemo(
    () => catalog.filter((item) => item.commercialSafe === true).length,
    [catalog]
  );

  const handleArchiveSearch = async (e: FormEvent) => {
    e.preventDefault();
    const q = archiveQuery.trim();
    if (!q) {
      setArchiveResults([]);
      return;
    }
    setSearchingArchive(true);
    try {
      const results = await searchArchiveCcPacks(q, {
        commercialOnly: licenseFilter === 'commercial',
        limit: 8,
      });
      setArchiveResults(results);
    } catch {
      setArchiveResults([]);
    } finally {
      setSearchingArchive(false);
    }
  };

  const downloadedById = useMemo(
    () => new Map(downloadedPacks.map((p) => [p.packId, p])),
    [downloadedPacks]
  );

  const toggleExpanded = (packId: string): void => {
    setExpandedPackIds((prev) => ({
      ...prev,
      [packId]: !prev[packId],
    }));
  };

  const handleOpenExternal = (url: string): void => {
    if (!isSafeExternalUrl(url)) return;
    if (typeof window !== 'undefined' && window.ez2listen?.openExternalUrl) {
      void window.ez2listen.openExternalUrl(url);
    } else if (typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section className="flex h-full flex-col gap-6 overflow-y-auto p-6">
      {/* Header & Storage Summary */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-medium text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
            <Plane className="h-3 w-3" />
            Flight &amp; Roadtrip Ready · Full 10-Band EQ &amp; Visualizer
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Offline Travel Packs
          </h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Download Radio Paradise 320k AAC blocks and Creative Commons albums for zero-network playback.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="apple-glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <HardDrive className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            <span>
              {downloadedPacks.length} {downloadedPacks.length === 1 ? 'pack' : 'packs'} ·{' '}
              {formatStorageBytes(offlineStorageBytes)}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void openOfflineFolder()}
            className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-sky-300"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
            Open Folder
          </button>
        </div>
      </header>

      {/* License Filter Pills & Archive.org CC Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: `All Packs (${catalog.length})` },
              { id: 'commercial', label: `Lobby / Commercial Safe (${commercialSafeCount})` },
              { id: 'personal', label: `Personal Only (${catalog.length - commercialSafeCount})` },
            ] as const
          ).map((pill) => {
            const active = licenseFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setLicenseFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                    : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={(e) => void handleArchiveSearch(e)} className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={archiveQuery}
              onChange={(e) => setArchiveQuery(e.target.value)}
              placeholder="Search Archive.org CC packs..."
              aria-label="Search Archive.org Creative Commons packs"
              className="apple-glass-pill w-56 rounded-full py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:outline-2 focus:outline-[#3b6df6] dark:text-slate-100"
            />
          </div>
          <button
            type="submit"
            disabled={searchingArchive}
            className="rounded-full bg-[#3b6df6] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6] disabled:opacity-50"
          >
            {searchingArchive ? 'Searching...' : 'Search'}
          </button>
        </form>
      </div>

      {archiveResults.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Archive.org CC Search Results ({archiveResults.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setArchiveResults([]);
                setArchiveQuery('');
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Clear results
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {archiveResults.map((item) => (
              <article
                key={item.id}
                className="apple-glass-card flex items-center justify-between gap-3 rounded-3xl p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[10px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                      {item.moodTag}
                    </span>
                    <CommercialBadge commercialSafe={item.commercialSafe} />
                  </div>
                  <h3 className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {item.licenseName} · {item.attributionText}
                  </p>
                </div>
                {item.archiveIdentifier && (
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenExternal(`https://archive.org/details/${encodeURIComponent(item.archiveIdentifier!)}`)
                    }
                    className="apple-glass-pill inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-white hover:text-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Archive
                  </button>
                )}
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Downloaded & Ready Offline */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Downloaded &amp; Ready Offline
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {downloadedPacks.length} ready
          </span>
        </div>

        {downloadedPacks.length === 0 ? (
          <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Plane className="mb-2.5 h-7 w-7 text-[#3b6df6]/75 dark:text-sky-400/75" />
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              No offline packs downloaded yet
            </p>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              Download any Radio Paradise block or Creative Commons album below to listen on flights or offline trips.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {downloadedPacks.map((pack) => {
              const isPackActive = activeOfflinePackId === pack.packId;
              const isExpanded = Boolean(expandedPackIds[pack.packId] ?? isPackActive);

              return (
                <article
                  key={pack.packId}
                  className={`apple-glass-card rounded-3xl p-4 transition ${
                    isPackActive ? 'ring-2 ring-[#3b6df6]/50 dark:ring-sky-400/50' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3.5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-900/5 shadow-sm dark:bg-slate-900">
                        {pack.artworkUrl ? (
                          <img
                            src={pack.artworkUrl}
                            alt={pack.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Music2 className="h-6 w-6 text-[#3b6df6] dark:text-sky-400" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[10px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                            {pack.moodTag}
                          </span>
                          <CommercialBadge
                            commercialSafe={
                              pack.commercialSafe ?? catalogById.get(pack.packId)?.commercialSafe
                            }
                          />
                          <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                            {pack.tracks.length} tracks ·{' '}
                            {formatOfflineDuration(pack.totalDurationSeconds)} ·{' '}
                            {formatStorageBytes(pack.totalBytes)}
                          </span>
                          {pack.blockAudioFileName ? (
                            <span className="rounded-full bg-slate-900/5 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
                              Cue-Indexed Block
                            </span>
                          ) : null}
                        </div>
                        <h3 className="mt-1 truncate text-sm font-bold text-slate-900 dark:text-white">
                          {pack.title}
                        </h3>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {pack.subtitle} · {pack.attributionText}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (isPackActive) {
                            void togglePlayPause();
                          } else {
                            void playOfflinePackTrack(pack.packId, 0);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                      >
                        {isPackActive && isPlaying ? (
                          <>
                            <Pause className="h-3.5 w-3.5 fill-current" />
                            Pause
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" />
                            {isPackActive ? 'Resume' : 'Play Pack'}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleExpanded(pack.packId)}
                        aria-expanded={isExpanded}
                        aria-label={isExpanded ? `Collapse tracks for ${pack.title}` : `Expand tracks for ${pack.title}`}
                        className="apple-glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <span>Tracks</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => void deleteOfflinePack(pack.packId)}
                        aria-label={`Delete ${pack.title}`}
                        title="Delete offline pack from disk"
                        className="rounded-full p-2 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {isExpanded ? (
                    <div className="mt-3 space-y-1 border-t border-slate-900/8 pt-3 dark:border-white/10">
                      {pack.tracks.map((track, idx) => {
                        const isTrackActive = isPackActive && activeOfflineTrackIndex === idx;
                        return (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => void playOfflinePackTrack(pack.packId, idx)}
                            className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-2 text-left transition ${
                              isTrackActive
                                ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
                                : 'hover:bg-slate-900/5 dark:hover:bg-white/5'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <span className="w-5 shrink-0 text-center font-mono text-[11px] font-semibold text-slate-400">
                                {isTrackActive && isPlaying ? '▶' : idx + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                                  {track.title}
                                </p>
                                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                  {track.artist}
                                  {track.album ? ` · ${track.album}` : ''}
                                </p>
                              </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                              {track.cueOffsetSeconds !== undefined ? (
                                <span>@ {formatOfflineDuration(track.cueOffsetSeconds)}</span>
                              ) : null}
                              {track.durationSeconds !== undefined ? (
                                <span>{formatOfflineDuration(track.durationSeconds)}</span>
                              ) : null}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Radio Paradise Official Offline Blocks */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Radio Paradise Official Offline Blocks (~30 min AAC 320k)
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Desktop Exclusive
          </span>
        </div>

        <div className="grid gap-3.5 md:grid-cols-2">
          {rpBlocks.map((item) => (
            <CatalogPackCard
              key={item.id}
              item={item}
              downloaded={downloadedById.get(item.id)}
              progress={downloadProgressByPackId[item.id]}
              onDownload={(id) => void downloadOfflinePack(id)}
              onCancel={(id) => void cancelOfflineDownload(id)}
              onPlay={(id) => void playOfflinePackTrack(id, 0)}
              onOpenExternal={handleOpenExternal}
            />
          ))}
        </div>
      </div>

      {/* Creative Commons Travel Packs */}
      <div className="space-y-3 pb-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Creative Commons Travel Packs
          </h2>
          <span className="text-xs text-slate-400 dark:text-slate-500">
            {archivePacks.length} curated albums
          </span>
        </div>

        <div className="grid gap-3.5 md:grid-cols-2">
          {archivePacks.map((item) => (
            <CatalogPackCard
              key={item.id}
              item={item}
              downloaded={downloadedById.get(item.id)}
              progress={downloadProgressByPackId[item.id]}
              onDownload={(id) => void downloadOfflinePack(id)}
              onCancel={(id) => void cancelOfflineDownload(id)}
              onPlay={(id) => void playOfflinePackTrack(id, 0)}
              onOpenExternal={handleOpenExternal}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
