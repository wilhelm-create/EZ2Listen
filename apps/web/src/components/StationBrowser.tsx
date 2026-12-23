'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  exportStationsToM3u,
  isSafeExternalUrl,
  parseM3uPlaylist,
  parseOpmlPlaylist,
  sortStationsByCommunityRating,
  type ArtistDiscoveryMatch,
  type BrokenReportReason,
  type NowPlayingTrack,
  type Station,
  type StationFeedbackSummary,
  type StationVote,
} from '@ez2listen/core';
import {
  ArrowLeft,
  ChevronDown,
  CloudMoon,
  Disc3,
  Download,
  ExternalLink,
  Globe,
  Headphones,
  Loader2,
  MapPin,
  Music2,
  Pin,
  Plane,
  Play,
  Plus,
  Radio,
  Search,
  Share2,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Waves,
  X,
} from 'lucide-react';
import {
  ALL_CATEGORIES,
  LOCAL_RADIO_CATEGORY_ID,
  MORE_GENRE_CATEGORIES,
  MORE_GENRE_GROUPS,
  getCategoriesWithStations,
  getCategoryById,
  getFeaturedStations,
  getStationsForCategory,
  isMoreGenreCategory,
  type CategoryDef,
  type CategoryId,
  type MoreGenreGroup,
  type MoreGenreId,
  type PrimaryCategoryId,
} from '../lib/categories';
import { countryCodeToFlag, getCountryName } from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import { getCategoryDisplayText, getStationDisplayName } from '../lib/i18n/display';
import { formatTemplate, getLocalizedCountryName } from '../lib/i18n/locales';
import type { SiteDictionary } from '../lib/i18n/types';
import { useLiveCardMetadata, type LiveCardTrackPreview } from '../lib/live-card-metadata';
import { CountryPickerModal } from './CountryPickerModal';
import { StationFeedbackBar } from './StationFeedbackBar';

export type ArtistSearchMatch = ArtistDiscoveryMatch & { directStationCount: number };

export interface StationBrowserProps {
  stations: Station[];
  loading: boolean;
  remoteStations?: Station[];
  loadingRemote?: boolean;
  artistMatch?: ArtistSearchMatch | null;
  previewingKey?: string | null;
  onPlayPreviewTrack?: (track: NowPlayingTrack) => void;
  onStopPreviewTrack?: () => void;
  onSearchQueryChange?: (query: string) => void;
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  searchQuery: string;
  isOffline?: boolean;
  activeStationId: string | null;
  isPlaying: boolean;
  pinnedStationIds: string[];
  favoriteStations?: Station[];
  onPlayStation: (station: Station) => void;
  onTogglePlayPause: () => void;
  onTogglePin: (station: Station) => void;
  onShareStation?: (station: Station) => void;
  localCountryCode?: string;
  detectedCountryCode?: string | null;
  isManualCountry?: boolean;
  localCountryStations?: Station[];
  loadingLocalCountry?: boolean;
  onSelectCountry?: (countryCode: string | null) => void;
  customStations?: Station[];
  onAddCustomStations?: (stations: readonly Station[]) => void;
  onRemoveCustomStation?: (id: string) => void;
  stationFeedback?: Record<string, StationFeedbackSummary>;
  locallyHiddenStationIds?: string[];
  onVoteStation?: (stationId: string, vote: StationVote, reason?: BrokenReportReason | null) => void;
  onReportBroken?: (station: Station, reason?: BrokenReportReason | null) => void;
  excludeCategoryIds?: readonly CategoryId[];
  hideCountryPicker?: boolean;
}

const CATEGORY_ICONS: Record<PrimaryCategoryId, React.ComponentType<{ className?: string }>> = {
  'chill-lofi': Headphones,
  'sleep-rain': CloudMoon,
  'jazz-lounge': Music2,
  'classical-piano': Sparkles,
  'travel-flight': Plane,
  'indie-rock': Disc3,
  'electronic-synth': Waves,
  'world-pop': Globe,
  [LOCAL_RADIO_CATEGORY_ID]: MapPin,
};

function formatStationSubtitle(station: Station, dict: SiteDictionary): string {
  const brand = station.brandName || station.providerId;
  const primary = station.streams[0];
  if (primary?.codec === 'FLAC') {
    return formatTemplate(dict.browser.subtitleFlacLossless, { brand });
  }
  if (primary?.codec === 'WEBAUDIO') {
    return dict.browser.subtitleOfflineSoundscape;
  }
  if (station.providerId === 'swiss') {
    return formatTemplate(dict.browser.subtitleZeroTalk, { brand });
  }
  if (station.providerId === 'radiobrowser' && station.countryCode) {
    return `${station.countryCode} · ${primary?.label ?? dict.browser.subtitleLiveStream}`;
  }
  return brand;
}

function getSearchRelevanceTier(station: Station, qLower: string): number {
  if (station.name.toLowerCase().includes(qLower)) return 3;
  if (
    (station.brandName ?? '').toLowerCase().includes(qLower) ||
    station.tags.some((t) => t.toLowerCase().includes(qLower)) ||
    (station.description ?? '').toLowerCase().includes(qLower)
  ) {
    return 2;
  }
  return 1;
}

function dedupeAndSortStations(
  localList: readonly Station[],
  remoteList: readonly Station[],
  pinnedSet: ReadonlySet<string>,
  searchQuery?: string,
): Station[] {
  const seen = new Set<string>();
  const merged: Station[] = [];
  for (const s of localList) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      merged.push(s);
    }
  }
  for (const s of remoteList) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      merged.push(s);
    }
  }
  const qLower = searchQuery?.trim().toLowerCase() ?? '';
  return merged.sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;

    if (qLower) {
      const aTier = getSearchRelevanceTier(a, qLower);
      const bTier = getSearchRelevanceTier(b, qLower);
      if (aTier !== bTier) return bTier - aTier;
    }

    const aCurated = a.providerId !== 'radiobrowser' ? 1 : 0;
    const bCurated = b.providerId !== 'radiobrowser' ? 1 : 0;
    if (aCurated !== bCurated) return bCurated - aCurated;
    return a.name.localeCompare(b.name);
  });
}

function LiveTrackPreviewPill({
  liveTrack,
}: {
  liveTrack: LiveCardTrackPreview | undefined;
}): React.ReactElement | null {
  if (!liveTrack) return null;
  return (
    <div
      className="mt-1.5 inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-900 dark:border-sky-400/25 dark:bg-sky-400/12 dark:text-sky-100"
      title={liveTrack.preview}
      aria-label={liveTrack.preview}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500 animate-pulse motion-reduce:animate-none dark:bg-sky-400"
        aria-hidden="true"
      />
      <span className="min-w-0 truncate">{liveTrack.preview}</span>
    </div>
  );
}

function StationArtworkTile({
  station,
  isActive,
  isPlaying,
}: {
  station: Station;
  isActive: boolean;
  isPlaying: boolean;
}): React.ReactElement {
  const primary = station.accentPrimary ?? '#60A5FA';
  const secondary = station.accentSecondary ?? '#818CF8';
  const tileGradient = `linear-gradient(135deg, ${primary}, ${secondary})`;

  return (
    <div
      className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
      style={{ background: tileGradient }}
    >
      {isActive && isPlaying ? (
        <div className="flex h-4 items-end gap-0.5" aria-hidden="true">
          <span className="ez-eq-bar h-4 w-1 rounded-full bg-white" />
          <span className="ez-eq-bar ez-eq-bar-2 h-3 w-1 rounded-full bg-white/90" />
          <span className="ez-eq-bar ez-eq-bar-3 h-4 w-1 rounded-full bg-white" />
        </div>
      ) : station.providerId === 'soundscape' ? (
        <Sparkles className="h-5 w-5" />
      ) : (
        <Play className="h-5 w-5 translate-x-0.5 fill-current" />
      )}
    </div>
  );
}

function MoreGenresPicker({
  selectedCategoryId,
  onSelectCategory,
  onSearchBandOrStation,
}: {
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId) => void;
  onSearchBandOrStation?: (query: string) => void;
}): React.ReactElement {
  const { dict } = useI18n();
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [activeGroup, setActiveGroup] = useState<MoreGenreGroup | 'ALL'>('ALL');

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeMoreGenre = useMemo(
    () => (isMoreGenreCategory(selectedCategoryId) ? getCategoryById(selectedCategoryId) : null),
    [selectedCategoryId],
  );
  const activeMoreGenreText = activeMoreGenre
    ? getCategoryDisplayText(activeMoreGenre, dict)
    : null;

  const visibleGenres = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return MORE_GENRE_CATEGORIES.filter((genre) => {
      if (q) {
        const localized = dict.categories.moreGenres[genre.id as MoreGenreId];
        return (
          genre.title.toLowerCase().includes(q) ||
          genre.subtitle.toLowerCase().includes(q) ||
          (localized?.title.toLowerCase().includes(q) ?? false) ||
          (localized?.subtitle.toLowerCase().includes(q) ?? false) ||
          (genre.radioBrowserTag?.toLowerCase().includes(q) ?? false) ||
          (genre.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
        );
      }
      if (activeGroup !== 'ALL' && genre.group !== activeGroup) {
        return false;
      }
      return true;
    });
  }, [filterText, activeGroup, dict]);

  const handleClose = (): void => {
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:min-h-0 ${
          activeMoreGenre
            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
        }`}
      >
        <span>
          {activeMoreGenreText
            ? formatTemplate(dict.browser.moreGenreActivePrefix, {
                title: activeMoreGenreText.title,
              })
            : dict.browser.moreGenresButton}
        </span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            activeMoreGenre
              ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
              : 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
          }`}
        >
          {MORE_GENRE_CATEGORIES.length}
        </span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.browser.moreGenresModalAria}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              handleClose();
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-md dark:bg-slate-950/65"
        >
          <div className="apple-glass flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-[28px] shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-900/8 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  {dict.browser.moreGenresButton}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatTemplate(dict.browser.moreGenresSubtitle, {
                    count: MORE_GENRE_CATEGORIES.length,
                  })}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label={dict.browser.closeGenresAria}
                className="apple-glass-pill rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Spotlight Search + Group Filter Pills */}
            <div className="space-y-3 border-b border-slate-900/8 px-5 py-3.5 dark:border-white/10">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={filterText}
                  onChange={(event) => setFilterText(event.target.value)}
                  placeholder={dict.browser.searchGenresPlaceholder}
                  aria-label={dict.browser.filterGenresAria}
                  autoFocus
                  className="w-full rounded-2xl border border-slate-900/10 bg-white/85 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100 dark:focus:border-sky-400"
                />
                {filterText ? (
                  <button
                    type="button"
                    onClick={() => setFilterText('')}
                    aria-label={dict.browser.clearGenreFilterAria}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {!filterText.trim() ? (
                <div
                  role="tablist"
                  aria-label={dict.browser.genreGroupsAria}
                  className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeGroup === 'ALL'}
                    onClick={() => setActiveGroup('ALL')}
                    className={`min-h-9 shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                      activeGroup === 'ALL'
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                    }`}
                  >
                    {dict.browser.allGroups}
                  </button>
                  {MORE_GENRE_GROUPS.map((group) => {
                    const isSelected = activeGroup === group;
                    return (
                      <button
                        key={group}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveGroup(group)}
                        className={`min-h-9 shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition sm:min-h-0 ${
                          isSelected
                            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                            : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                        }`}
                      >
                        {dict.categories.moreGroups[group]}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Rich Genre Card Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {visibleGenres.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {dict.browser.noGenreMatches} &ldquo;{filterText}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {dict.browser.noGenreMatchesHint}
                  </p>
                  {onSearchBandOrStation && filterText.trim().length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        const q = filterText.trim();
                        onSearchBandOrStation(q);
                        setOpen(false);
                        setFilterText('');
                      }}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>{dict.browser.searchLiveStationsFor} &ldquo;{filterText.trim()}&rdquo;</span>
                    </button>
                  ) : null}
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {visibleGenres.map((genre) => {
                    const isSelected = selectedCategoryId === genre.id;
                    const genreText = getCategoryDisplayText(genre, dict);
                    return (
                      <button
                        key={genre.id}
                        type="button"
                        onClick={() => {
                          onSelectCategory(genre.id);
                          setOpen(false);
                          setFilterText('');
                        }}
                        className={`apple-glass-card group flex items-center gap-3 rounded-2xl p-3 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                          isSelected
                            ? 'ring-2 ring-[#3b6df6] dark:ring-sky-400'
                            : ''
                        }`}
                      >
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition-transform duration-150 group-hover:scale-105"
                          style={{ background: genre.iconBgCss }}
                        >
                          <Music2 className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {genreText.title}
                          </p>
                          <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {genreText.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Subtle Footer Tip */}
            <div className="border-t border-slate-900/8 px-5 py-3 text-center text-[11px] text-slate-500 dark:border-white/10 dark:text-slate-400">
              {dict.browser.moreGenresFooterTip}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

function CustomStreamImportModal({
  customStations,
  favoriteStations,
  onAddCustomStations,
}: {
  customStations: Station[];
  favoriteStations: Station[];
  onAddCustomStations: (stations: readonly Station[]) => void;
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [streamName, setStreamName] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [playlistText, setPlaylistText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; message: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const handleAddSingleStream = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const rawUrl = streamUrl.trim();
    if (!rawUrl) return;
    const label = streamName.trim();
    const syntheticM3u = label ? `#EXTM3U\n#EXTINF:-1,${label}\n${rawUrl}\n` : `${rawUrl}\n`;
    const parsed = parseM3uPlaylist(syntheticM3u);
    if (parsed.length === 0) {
      setFeedback({
        kind: 'error',
        message: 'Enter a valid http:// or https:// audio stream URL.',
      });
      return;
    }
    onAddCustomStations(parsed);
    setStreamName('');
    setStreamUrl('');
    setFeedback({
      kind: 'ok',
      message: `Added "${parsed[0]?.name ?? 'Custom Stream'}" to your custom stations.`,
    });
  };

  const importPlaylistContent = (content: string, fileName?: string): void => {
    const trimmed = content.trim();
    if (!trimmed) {
      setFeedback({ kind: 'error', message: 'Paste M3U/M3U8 or OPML content first.' });
      return;
    }
    const looksOpml =
      (fileName?.toLowerCase().endsWith('.opml') ?? false) ||
      /<opml\b/i.test(trimmed) ||
      /<outline\b/i.test(trimmed);
    const parsed = looksOpml ? parseOpmlPlaylist(trimmed) : parseM3uPlaylist(trimmed);
    if (parsed.length === 0) {
      setFeedback({
        kind: 'error',
        message: 'No playable http/https audio streams were found in that playlist.',
      });
      return;
    }
    onAddCustomStations(parsed);
    setPlaylistText('');
    setFeedback({
      kind: 'ok',
      message: `Imported ${parsed.length} ${parsed.length === 1 ? 'station' : 'stations'}.`,
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      importPlaylistContent(text, file.name);
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleExportM3u = (): void => {
    const source = customStations.length > 0 ? customStations : favoriteStations;
    if (source.length === 0) {
      setFeedback({
        kind: 'error',
        message: 'Add custom streams or pin favorite stations before exporting M3U.',
      });
      return;
    }
    const m3uText = exportStationsToM3u(source);
    if (typeof window !== 'undefined' && typeof URL.createObjectURL === 'function') {
      const blob = new Blob([m3uText], { type: 'audio/x-mpegurl;charset=utf-8' });
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = 'ez2listen-stations.m3u';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
    setFeedback({
      kind: 'ok',
      message: `Exported ${source.length} stations to ez2listen-stations.m3u.`,
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setFeedback(null);
          setOpen(true);
        }}
        data-testid="open-import-streams-button"
        className="apple-glass-pill inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-white sm:min-h-0 dark:text-slate-200 dark:hover:bg-slate-800/90"
      >
        <Plus className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
        <span>Add Stream / M3U</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Add Stream or Import M3U and OPML"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-md dark:bg-slate-950/65"
        >
          <div className="apple-glass flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-slate-900/8 px-5 py-4 dark:border-white/10">
              <div>
                <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                  Add Stream / Import M3U &amp; OPML
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Paste any Icecast/HLS stream URL or import .m3u / .m3u8 / .opml playlists locally.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close import stream modal"
                className="apple-glass-pill rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* Single Direct Stream URL */}
              <form onSubmit={handleAddSingleStream} className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Direct Stream URL
                </p>
                <input
                  type="text"
                  value={streamName}
                  onChange={(event) => setStreamName(event.target.value)}
                  placeholder="Station name (optional)"
                  aria-label="Custom station name"
                  className="w-full rounded-2xl border border-slate-900/10 bg-white/85 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    required
                    value={streamUrl}
                    onChange={(event) => setStreamUrl(event.target.value)}
                    placeholder="https://stream.example.com/radio.flac"
                    aria-label="Stream URL"
                    className="min-w-0 flex-1 rounded-2xl border border-slate-900/10 bg-white/85 px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </button>
                </div>
              </form>

              {/* Import M3U / M3U8 / OPML */}
              <div className="space-y-2.5 border-t border-slate-900/8 pt-4 dark:border-white/10">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Import .M3U / .M3U8 / .OPML
                  </p>
                  <label className="apple-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/80">
                    <Upload className="h-3 w-3" />
                    <span>Upload File</span>
                    <input
                      type="file"
                      accept=".m3u,.m3u8,.opml,.xml,.txt"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <textarea
                  rows={4}
                  value={playlistText}
                  onChange={(event) => setPlaylistText(event.target.value)}
                  placeholder={'#EXTM3U\n#EXTINF:-1,My Jazz Station\nhttps://stream.example.com/jazz.mp3'}
                  aria-label="Paste M3U or OPML playlist"
                  className="w-full rounded-2xl border border-slate-900/10 bg-white/85 p-3 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => importPlaylistContent(playlistText)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>Import Playlist</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleExportM3u}
                    className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80"
                  >
                    <Download className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                    <span>Export M3U</span>
                  </button>
                </div>
              </div>

              {feedback ? (
                <p
                  role="status"
                  className={`rounded-2xl px-3.5 py-2 text-xs font-medium ${
                    feedback.kind === 'error'
                      ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      : 'bg-[#3b6df6]/10 text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300'
                  }`}
                >
                  {feedback.message}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}

export const StationBrowser = React.memo(function StationBrowser({
  stations,
  loading,
  remoteStations = [],
  loadingRemote = false,
  artistMatch = null,
  previewingKey = null,
  onPlayPreviewTrack,
  onStopPreviewTrack,
  onSearchQueryChange,
  selectedCategoryId,
  onSelectCategory,
  searchQuery,
  isOffline = false,
  activeStationId,
  isPlaying,
  pinnedStationIds,
  favoriteStations = [],
  onPlayStation,
  onTogglePlayPause,
  onTogglePin,
  onShareStation,
  localCountryCode,
  detectedCountryCode = null,
  isManualCountry = false,
  localCountryStations,
  loadingLocalCountry = false,
  onSelectCountry,
  customStations = [],
  onAddCustomStations,
  onRemoveCustomStation,
  stationFeedback,
  locallyHiddenStationIds,
  onVoteStation,
  onReportBroken,
  excludeCategoryIds,
  hideCountryPicker = false,
}: StationBrowserProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const [sortByRating, setSortByRating] = useState(false);
  const pinnedSet = useMemo(() => new Set(pinnedStationIds), [pinnedStationIds]);
  const locallyHiddenSet = useMemo(
    () => new Set(locallyHiddenStationIds ?? []),
    [locallyHiddenStationIds],
  );
  const localCountryName = localCountryCode
    ? getLocalizedCountryName(localCountryCode, locale, getCountryName(localCountryCode))
    : dict.browser.localRadioFallback;
  const localCountryFlag = localCountryCode ? countryCodeToFlag(localCountryCode) : '';

  const availableStations = useMemo(() => {
    const isHidden = (s: Station): boolean =>
      locallyHiddenSet.has(s.id) || Boolean(stationFeedback?.[s.id]?.permanentlyHidden);

    if (isOffline) {
      return stations.filter((s) => s.providerId === 'soundscape' && !isHidden(s));
    }
    if (customStations.length === 0) return stations.filter((s) => !isHidden(s));
    const seen = new Set(stations.map((s) => s.id));
    const merged = [...stations];
    for (const cs of customStations) {
      if (!seen.has(cs.id)) {
        seen.add(cs.id);
        merged.push(cs);
      }
    }
    return merged.filter((s) => !isHidden(s));
  }, [stations, customStations, isOffline, locallyHiddenSet, stationFeedback]);

  const resolvedFavoriteStations = useMemo(() => {
    if (pinnedStationIds.length === 0) return [];
    const byId = new Map<string, Station>();
    for (const s of favoriteStations) {
      if (!isOffline || s.providerId === 'soundscape') {
        byId.set(s.id, s);
      }
    }
    for (const s of availableStations) {
      byId.set(s.id, s);
    }
    const list: Station[] = [];
    for (const id of pinnedStationIds) {
      const resolved = byId.get(id);
      if (resolved) {
        list.push(resolved);
      }
    }
    return list;
  }, [pinnedStationIds, favoriteStations, availableStations, isOffline]);

  const categoriesWithStations = useMemo(
    () =>
      getCategoriesWithStations(availableStations, pinnedSet, {
        countryCode: localCountryCode,
        countryName: localCountryName,
        localStations: localCountryStations,
      }),
    [availableStations, pinnedSet, localCountryCode, localCountryName, localCountryStations],
  );

  const visibleCategoriesWithStations = useMemo(() => {
    if (!excludeCategoryIds || excludeCategoryIds.length === 0) {
      return categoriesWithStations;
    }
    const excluded = new Set<CategoryId>(excludeCategoryIds);
    return categoriesWithStations.filter(
      (entry) => !excluded.has(entry.category.id) || entry.category.id === selectedCategoryId,
    );
  }, [categoriesWithStations, excludeCategoryIds, selectedCategoryId]);

  const featuredStations = useMemo(
    () => getFeaturedStations(availableStations),
    [availableStations],
  );

  const selectedCategoryDef = useMemo(
    () => getCategoryById(selectedCategoryId),
    [selectedCategoryId],
  );

  const selectedPrimaryEntry = useMemo(
    () =>
      selectedCategoryId
        ? categoriesWithStations.find((c) => c.category.id === selectedCategoryId) ?? null
        : null,
    [categoriesWithStations, selectedCategoryId],
  );

  const isSelectedMoreGenre = useMemo(
    () => isMoreGenreCategory(selectedCategoryId),
    [selectedCategoryId],
  );

  const hasOpenCategory = Boolean(
    selectedCategoryDef && (selectedPrimaryEntry || isSelectedMoreGenre),
  );

  const searchHaystacks = useMemo(() => {
    const map = new Map<string, string>();
    for (const station of availableStations) {
      map.set(
        station.id,
        [
          station.name,
          station.brandName ?? '',
          station.description ?? '',
          station.providerId,
          ...station.tags,
        ]
          .join(' ')
          .toLowerCase(),
      );
    }
    return map;
  }, [availableStations]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matched = availableStations.filter((station) =>
      (searchHaystacks.get(station.id) ?? '').includes(q),
    );
    return dedupeAndSortStations(matched, isOffline ? [] : remoteStations, pinnedSet, searchQuery);
  }, [availableStations, searchHaystacks, remoteStations, searchQuery, pinnedSet, isOffline]);

  const artistCategory = useMemo(() => {
    const tag = artistMatch?.mappedTag?.trim().toLowerCase();
    if (!tag) return null;
    const direct = ALL_CATEGORIES.find(
      (cat) => cat.radioBrowserTag?.toLowerCase() === tag || cat.id.toLowerCase() === tag,
    );
    if (direct) return direct;
    const fallbackId: Partial<Record<string, CategoryId>> = {
      world: 'world-pop',
      pop: 'world-pop',
      rock: 'indie-rock',
      alternative: 'indie-rock',
      electronic: 'electronic-synth',
      jazz: 'jazz-lounge',
      classical: 'classical-piano',
      chill: 'chill-lofi',
    };
    const mappedId = fallbackId[tag];
    return mappedId ? getCategoryById(mappedId) : null;
  }, [artistMatch]);

  const matchingMoreGenres: CategoryDef[] = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return MORE_GENRE_CATEGORIES.filter((genre) => {
      const localized = dict.categories.moreGenres[genre.id as MoreGenreId];
      return (
        genre.title.toLowerCase().includes(q) ||
        genre.subtitle.toLowerCase().includes(q) ||
        (localized?.title.toLowerCase().includes(q) ?? false) ||
        (localized?.subtitle.toLowerCase().includes(q) ?? false) ||
        (genre.radioBrowserTag?.toLowerCase().includes(q) ?? false) ||
        (genre.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
      );
    });
  }, [searchQuery, dict]);

  const isSearchMode = searchQuery.trim().length > 0;

  const isLocalCategory = selectedCategoryId === LOCAL_RADIO_CATEGORY_ID;

  const displayedStations = useMemo(() => {
    const isHidden = (s: Station): boolean =>
      locallyHiddenSet.has(s.id) || Boolean(stationFeedback?.[s.id]?.permanentlyHidden);

    let list: Station[] = [];
    if (isSearchMode) {
      list = searchMatches;
    } else if (selectedCategoryId) {
      if (selectedCategoryId === LOCAL_RADIO_CATEGORY_ID) {
        if (localCountryStations && localCountryStations.length > 0) {
          const seen = new Set<string>();
          const unique: Station[] = [];
          for (const station of localCountryStations) {
            if (isOffline && station.providerId !== 'soundscape') continue;
            if (!seen.has(station.id)) {
              seen.add(station.id);
              unique.push(station);
            }
          }
          list = unique.sort((a, b) => {
            const aPinned = pinnedSet.has(a.id) ? 1 : 0;
            const bPinned = pinnedSet.has(b.id) ? 1 : 0;
            return bPinned - aPinned;
          });
        } else {
          list = getStationsForCategory(availableStations, LOCAL_RADIO_CATEGORY_ID, pinnedSet, {
            countryCode: localCountryCode,
            preserveOrder: true,
          });
        }
      } else {
        const localCat = getStationsForCategory(availableStations, selectedCategoryId, pinnedSet);
        const shouldMergeRemote = isMoreGenreCategory(selectedCategoryId) && !isOffline;
        list = shouldMergeRemote
          ? dedupeAndSortStations(localCat, remoteStations, pinnedSet)
          : localCat;
      }
    }

    const visible = list.filter((s) => !isHidden(s));
    if (sortByRating && stationFeedback) {
      return sortStationsByCommunityRating(visible, stationFeedback);
    }
    return visible;
  }, [
    isSearchMode,
    searchMatches,
    selectedCategoryId,
    localCountryStations,
    isOffline,
    pinnedSet,
    availableStations,
    localCountryCode,
    remoteStations,
    locallyHiddenSet,
    stationFeedback,
    sortByRating,
  ]);

  const visibleLiveCardStations = useMemo(() => {
    if (isOffline) return [];
    if (!isSearchMode && !hasOpenCategory) {
      return [...resolvedFavoriteStations, ...featuredStations];
    }
    return [...resolvedFavoriteStations, ...displayedStations];
  }, [
    isOffline,
    isSearchMode,
    hasOpenCategory,
    resolvedFavoriteStations,
    featuredStations,
    displayedStations,
  ]);

  const liveCardTracks = useLiveCardMetadata(visibleLiveCardStations, {
    enabled: !isOffline,
  });

  const handleStationClick = (station: Station): void => {
    if (activeStationId === station.id) {
      onTogglePlayPause();
      return;
    }
    onPlayStation(station);
  };

  if (loading && availableStations.length === 0) {
    return (
      <section aria-label={dict.browser.stationBrowserAria} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="apple-glass-card h-28 animate-pulse rounded-3xl p-5" />
        ))}
      </section>
    );
  }

  // Category-First Home View (no category opened & no active search)
  if (!isSearchMode && !hasOpenCategory) {
    return (
      <section aria-label={dict.browser.radioCategoriesAria} className="space-y-8">
        {/* User's Favorite / Pinned Radio Stations */}
        {resolvedFavoriteStations.length > 0 ? (
          <div aria-label={dict.browser.yourFavoriteStations}>
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {dict.browser.yourFavoriteStations}
              </h2>
              <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                {formatTemplate(dict.browser.savedCount, {
                  count: resolvedFavoriteStations.length,
                })}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {resolvedFavoriteStations.map((station) => {
                const isActive = activeStationId === station.id;
                const isLivePlaying = isActive && isPlaying;
                const displayName = getStationDisplayName(station, dict);
                return (
                  <article
                    key={station.id}
                    className={`apple-glass-card group flex min-w-0 items-center justify-between gap-2.5 rounded-3xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleStationClick(station)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                    >
                      <StationArtworkTile
                        station={station}
                        isActive={isActive}
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {displayName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {isLivePlaying ? dict.browser.playingNow : formatStationSubtitle(station, dict)}
                        </p>
                        <LiveTrackPreviewPill liveTrack={liveCardTracks[station.id]} />
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePin(station)}
                      aria-label={formatTemplate(dict.browser.unpinStationAria, {
                        name: displayName,
                      })}
                      title={dict.browser.removeFromFavoritesTitle}
                      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl bg-[#3b6df6]/12 p-2 text-[#3b6df6] transition hover:bg-rose-500/12 hover:text-rose-500 dark:bg-sky-400/15 dark:text-sky-400 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                    >
                      <Pin className="h-4 w-4 fill-current" />
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* User's Custom / Imported Streams (M3U / OPML / Direct URL) */}
        {!isOffline && customStations.length > 0 ? (
          <div aria-label="Custom Streams">
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Custom Streams ({customStations.length})
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {customStations.map((station) => {
                const isActive = activeStationId === station.id;
                const isLivePlaying = isActive && isPlaying;
                const displayName = getStationDisplayName(station, dict);
                return (
                  <article
                    key={station.id}
                    className={`apple-glass-card group flex min-w-0 items-center justify-between gap-2.5 rounded-3xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleStationClick(station)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                    >
                      <StationArtworkTile
                        station={station}
                        isActive={isActive}
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {displayName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {isLivePlaying
                            ? dict.browser.playingNow
                            : station.streams[0]?.label ?? 'Custom Stream'}
                        </p>
                      </div>
                    </button>

                    {onRemoveCustomStation ? (
                      <button
                        type="button"
                        onClick={() => onRemoveCustomStation(station.id)}
                        aria-label={`Remove custom stream ${displayName}`}
                        title="Remove custom stream"
                        className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-2 text-slate-400 transition hover:bg-rose-500/12 hover:text-rose-500 dark:text-slate-500 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Featured Live Strip — inspired by Apple Music Radio flagship stations */}
        {featuredStations.length > 0 ? (
          <div>
            <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.browser.featuredLive}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-3.5">
              {featuredStations.map((station) => {
                const isActive = activeStationId === station.id;
                const isLivePlaying = isActive && isPlaying;
                const isPinned = pinnedSet.has(station.id);
                const displayName = getStationDisplayName(station, dict);
                return (
                  <div
                    key={station.id}
                    className={`apple-glass-card group flex min-w-0 items-center justify-between gap-2 rounded-3xl p-3.5 transition hover:-translate-y-0.5 hover:shadow-md ${
                      isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleStationClick(station)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <StationArtworkTile
                          station={station}
                          isActive={isActive}
                          isPlaying={isPlaying}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {displayName}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {formatStationSubtitle(station, dict)}
                          </p>
                          <LiveTrackPreviewPill liveTrack={liveCardTracks[station.id]} />
                        </div>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isLivePlaying
                            ? 'bg-[#3b6df6] text-white'
                            : 'bg-slate-900/5 text-slate-700 group-hover:bg-[#3b6df6] group-hover:text-white dark:bg-white/10 dark:text-slate-200'
                        }`}
                      >
                        {isLivePlaying ? dict.browser.statusLive : dict.browser.statusListen}
                      </span>
                    </button>

                    <div className="flex shrink-0 items-center gap-0.5">
                      {isActive && onShareStation ? (
                        <button
                          type="button"
                          onClick={() => onShareStation(station)}
                          aria-label={`Share ${displayName}`}
                          title={`Share ${displayName}`}
                          className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-2 text-[#3b6df6] transition hover:bg-[#3b6df6]/10 dark:text-sky-400 dark:hover:bg-sky-400/15"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => onTogglePin(station)}
                        aria-label={
                          isPinned
                            ? formatTemplate(dict.browser.unpinStationAria, { name: displayName })
                            : formatTemplate(dict.browser.pinStationAria, { name: displayName })
                        }
                        title={
                          isPinned
                            ? dict.browser.removeFromFavoritesTitle
                            : dict.browser.saveToFavoritesTitle
                        }
                        className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-2 transition ${
                          isPinned
                            ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                            : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200'
                        }`}
                      >
                        <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Minimalist Pastel Glass Category Grid + More Genres Sheet */}
        <div>
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3 px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {dict.browser.browseByCategory}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {!isOffline && onAddCustomStations ? (
                <CustomStreamImportModal
                  customStations={customStations}
                  favoriteStations={resolvedFavoriteStations}
                  onAddCustomStations={onAddCustomStations}
                />
              ) : null}
              {!hideCountryPicker && localCountryCode && onSelectCountry ? (
                <CountryPickerModal
                  activeCountryCode={localCountryCode}
                  detectedCountryCode={detectedCountryCode}
                  isManualOverride={isManualCountry}
                  onSelectCountry={onSelectCountry}
                  compact
                />
              ) : null}
              <MoreGenresPicker
                selectedCategoryId={selectedCategoryId}
                onSelectCategory={(id) => onSelectCategory(id)}
                onSearchBandOrStation={onSearchQueryChange}
              />
            </div>
          </div>

          <div
            role="list"
            aria-label={dict.browser.radioCategoriesListAria}
            className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3"
          >
            {visibleCategoriesWithStations.map(({ category, stations: catStations }) => {
              const Icon = CATEGORY_ICONS[category.id as PrimaryCategoryId] ?? Music2;
              const isLocalCard = category.id === LOCAL_RADIO_CATEGORY_ID;
              const categoryTitle = isLocalCard
                ? category.title
                : getCategoryDisplayText(category, dict).title;
              const cardTitle =
                isLocalCard && localCountryFlag
                  ? `${localCountryFlag} ${categoryTitle}`
                  : categoryTitle;
              return (
                <div key={category.id} role="listitem" className="min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    style={
                      {
                        '--cat-bg-light': category.gradientCss,
                        '--cat-bg-dark': category.darkGradientCss,
                      } as React.CSSProperties
                    }
                    className="apple-glass ez-category-card group flex h-full w-full flex-col-reverse items-start justify-between gap-3 rounded-3xl p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6] sm:flex-row sm:items-center sm:gap-4 sm:p-5"
                  >
                    <div className="w-full min-w-0">
                      <h3 className="line-clamp-2 text-sm font-semibold tracking-tight text-slate-900 sm:line-clamp-none sm:text-lg dark:text-white">
                        {cardTitle}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                        {isLocalCard && loadingLocalCountry && catStations.length === 0
                          ? dict.browser.loadingLocalStations
                          : `${catStations.length} ${
                              catStations.length === 1
                                ? dict.common.stationSingular
                                : dict.common.stationPlural
                            }`}
                      </p>
                    </div>

                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-12 sm:w-12"
                      style={{ background: category.iconBgCss }}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    );
  }

  const selectedCategoryTitle = selectedCategoryDef
    ? getCategoryDisplayText(selectedCategoryDef, dict).title
    : '';

  // Opened Category View OR Search Results View
  return (
    <section aria-label={dict.browser.stationBrowserAria} className="space-y-5">
      {/* Top Back + Category / Search Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="apple-glass-pill inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] sm:min-h-0 dark:text-slate-100 dark:hover:bg-slate-800/90"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{dict.browser.backToCategories}</span>
          </button>

          {selectedCategoryDef && !isSearchMode ? (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {isLocalCategory && localCountryCode
                  ? `${localCountryFlag} ${localCountryName}`.trim()
                  : selectedCategoryTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isLocalCategory ? (
                  loadingLocalCountry && displayedStations.length === 0 ? (
                    formatTemplate(dict.browser.discoveringLocalStations, {
                      country: localCountryName,
                    })
                  ) : (
                    formatTemplate(dict.browser.popularStationsSummary, {
                      count: displayedStations.length,
                      stationWord:
                        displayedStations.length === 1
                          ? dict.common.stationSingular
                          : dict.common.stationPlural,
                      source: isManualCountry
                        ? dict.browser.selectedCountrySource
                        : dict.browser.yourLocationSource,
                    })
                  )
                ) : loadingRemote && displayedStations.length === 0 ? (
                  formatTemplate(dict.browser.discoveringLiveCategory, {
                    category: selectedCategoryTitle,
                  })
                ) : (
                  `${displayedStations.length} ${
                    displayedStations.length === 1
                      ? dict.common.liveStationSingular
                      : dict.common.liveStationPlural
                  }`
                )}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {dict.browser.searchResultsTitle}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {loadingRemote
                  ? formatTemplate(dict.browser.searchingGlobalDirectory, {
                      count: displayedStations.length,
                    })
                  : `${displayedStations.length} ${
                      displayedStations.length === 1
                        ? dict.common.matchSingular
                        : dict.common.matchPlural
                    }`}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {loadingRemote || (isLocalCategory && loadingLocalCountry) ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3b6df6] dark:text-sky-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="hidden sm:inline">{dict.browser.searchingIndicator}</span>
            </span>
          ) : null}

          {isLocalCategory && !isSearchMode && localCountryCode && onSelectCountry ? (
            <CountryPickerModal
              activeCountryCode={localCountryCode}
              detectedCountryCode={detectedCountryCode}
              isManualOverride={isManualCountry}
              onSelectCountry={onSelectCountry}
              compact
            />
          ) : null}

          {displayedStations.length > 0 && (onVoteStation || onReportBroken) ? (
            <button
              type="button"
              onClick={() => setSortByRating((prev) => !prev)}
              aria-pressed={sortByRating}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
                sortByRating
                  ? 'bg-[#3b6df6] text-white shadow-sm'
                  : 'apple-glass-pill text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
              }`}
            >
              <span>👍</span>
              <span>{sortByRating ? dict.feedback.sortTopRated : dict.feedback.sortDefault}</span>
            </button>
          ) : null}

          {displayedStations.length > 0 ? (
            <button
              type="button"
              onClick={() => onPlayStation(displayedStations[0]!)}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] sm:min-h-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{dict.common.play}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Horizontal Category Switcher Pills + More Genres Sheet */}
      {!isSearchMode ? (
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label={dict.browser.categoriesTablistAria}
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1"
          >
            {visibleCategoriesWithStations.map(({ category }) => {
              const isSelected = selectedCategoryId === category.id;
              const pillLabel =
                category.id === LOCAL_RADIO_CATEGORY_ID
                  ? category.title
                  : getCategoryDisplayText(category, dict).title;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(category.id)}
                  className={`min-h-10 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:min-h-0 ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
                  }`}
                >
                  {pillLabel}
                </button>
              );
            })}
          </div>
          <MoreGenresPicker
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id) => onSelectCategory(id)}
            onSearchBandOrStation={onSearchQueryChange}
          />
        </div>
      ) : null}

      {/* Matching Genre Shortcut Chips in Search Mode */}
      {isSearchMode && matchingMoreGenres.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {dict.browser.browseGenreLabel}
          </span>
          {matchingMoreGenres.slice(0, 6).map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => onSelectCategory(genre.id)}
              className="apple-glass-pill inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-white sm:min-h-0 dark:text-sky-300 dark:hover:bg-slate-800/90"
            >
              <Music2 className="h-3 w-3" />
              <span>{getCategoryDisplayText(genre, dict).title}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Band / Artist Discovery Match Card in Search Mode */}
      {isSearchMode && artistMatch ? (
        <div
          aria-label={formatTemplate(dict.browser.bandMatchAria, { name: artistMatch.name })}
          className="apple-glass-card rounded-3xl p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3.5">
              {artistMatch.artworkUrl ? (
                <img
                  src={artistMatch.artworkUrl}
                  alt={artistMatch.name}
                  className="h-14 w-14 shrink-0 rounded-2xl object-cover shadow-sm"
                />
              ) : (
                <div
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
                >
                  <Music2 className="h-6 w-6" />
                </div>
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-base font-bold text-slate-900 dark:text-white">
                    {artistMatch.name}
                  </h3>
                  <span className="rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                    {artistMatch.genre}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {displayedStations.length === 0
                    ? formatTemplate(dict.browser.artistMatchGenre, { genre: artistMatch.genre })
                    : artistMatch.directStationCount > 0
                      ? formatTemplate(dict.browser.directArtistRadio, { genre: artistMatch.genre })
                      : formatTemplate(dict.browser.liveSimilarMusic, { genre: artistMatch.genre })}
                </p>
              </div>
            </div>

            {artistCategory ? (
              <button
                type="button"
                onClick={() => onSelectCategory(artistCategory.id)}
                className="apple-glass-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/90"
              >
                <Music2 className="h-3.5 w-3.5" />
                <span>
                  {formatTemplate(dict.browser.browseCategoryButton, {
                    category: getCategoryDisplayText(artistCategory, dict).title,
                  })}
                </span>
              </button>
            ) : null}
          </div>

          {artistMatch.tracks.some((t) => Boolean(t.previewUrl)) ? (
            <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-900/8 pt-3 dark:border-white/10">
              {artistMatch.tracks
                .filter((track) => Boolean(track.previewUrl))
                .slice(0, 4)
                .map((track) => {
                  const isPreviewActive = previewingKey === track.canonicalKey;
                  return (
                    <button
                      key={track.canonicalKey}
                      type="button"
                      onClick={() => {
                        if (isPreviewActive) {
                          onStopPreviewTrack?.();
                          return;
                        }
                        onPlayPreviewTrack?.({
                          canonicalKey: track.canonicalKey,
                          title: track.title,
                          artist: track.artist,
                          rawStreamTitle: `${track.artist} - ${track.title}`,
                          ...(track.album ? { album: track.album } : {}),
                          ...(track.releaseYear !== undefined ? { releaseYear: track.releaseYear } : {}),
                          ...(track.artworkUrl ? { artworkUrl: track.artworkUrl } : {}),
                          ...(track.previewUrl ? { previewUrl: track.previewUrl } : {}),
                          ...(track.appleMusicUrl ? { appleMusicUrl: track.appleMusicUrl } : {}),
                          stationId: 'artist-preview',
                          stationName: artistMatch.name,
                          providerId: 'custom',
                          startedAtIso: new Date().toISOString(),
                        });
                      }}
                      aria-label={
                        isPreviewActive
                          ? formatTemplate(dict.browser.stopPreviewAria, { title: track.title })
                          : formatTemplate(dict.browser.previewTrackAria, { title: track.title })
                      }
                      className={`inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition sm:min-h-0 ${
                        isPreviewActive
                          ? 'bg-[#3b6df6] text-white shadow-sm'
                          : 'apple-glass-pill text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/90 dark:hover:text-white'
                      }`}
                    >
                      {isPreviewActive ? (
                        <Square className="h-3 w-3 shrink-0 fill-current" />
                      ) : (
                        <Play className="h-3 w-3 shrink-0 fill-current" />
                      )}
                      <span className="truncate">{track.title}</span>
                    </button>
                  );
                })}
            </div>
          ) : null}

          {artistMatch.albums && artistMatch.albums.length > 0 ? (
            <div className="mt-3.5 border-t border-slate-900/8 pt-3 dark:border-white/10">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <Disc3 className="h-3.5 w-3.5" />
                  <span>{dict.browser.albumsHeading}</span>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  {dict.browser.appleMusicLabel}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {artistMatch.albums.map((album) => {
                  const safeUrl =
                    album.appleMusicUrl && isSafeExternalUrl(album.appleMusicUrl)
                      ? album.appleMusicUrl
                      : null;
                  const metaParts = [
                    album.releaseYear !== undefined ? String(album.releaseYear) : null,
                    album.trackCount !== undefined
                      ? `${album.trackCount} ${
                          album.trackCount === 1
                            ? dict.common.trackSingular
                            : dict.common.trackPlural
                        }`
                      : null,
                  ].filter(Boolean);
                  const subtitleText = metaParts.join(' · ') || album.artist;
                  const cardContent = (
                    <>
                      {album.artworkUrl ? (
                        <img
                          src={album.artworkUrl}
                          alt={album.title}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover shadow-sm"
                        />
                      ) : (
                        <div
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                          style={{ background: 'linear-gradient(135deg, #60A5FA, #818CF8)' }}
                        >
                          <Disc3 className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                          {album.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {subtitleText}
                        </p>
                      </div>
                      {safeUrl ? (
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400 transition group-hover:text-[#3b6df6] dark:text-slate-500 dark:group-hover:text-sky-300" />
                      ) : null}
                    </>
                  );

                  if (safeUrl) {
                    return (
                      <a
                        key={album.id}
                        href={safeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={formatTemplate(dict.browser.openAlbumAria, {
                          title: album.title,
                        })}
                        className="apple-glass-pill group flex items-center gap-2.5 rounded-2xl p-2 text-left transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:hover:bg-slate-800/90"
                      >
                        {cardContent}
                      </a>
                    );
                  }

                  return (
                    <div
                      key={album.id}
                      className="apple-glass-pill flex items-center gap-2.5 rounded-2xl p-2 text-left"
                    >
                      {cardContent}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Minimalist Apple Station Rows */}
      {(loadingRemote || (isLocalCategory && loadingLocalCountry)) &&
      displayedStations.length === 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="apple-glass-card h-20 animate-pulse rounded-2xl p-3" />
          ))}
        </div>
      ) : displayedStations.length === 0 ? (
        <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
          <Radio className="h-8 w-8 text-slate-400 dark:text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
            {isLocalCategory && !isSearchMode
              ? formatTemplate(dict.browser.emptyLocalTitle, { country: localCountryName })
              : dict.browser.emptySearchTitle}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {isLocalCategory && !isSearchMode
              ? dict.browser.emptyLocalHint
              : dict.browser.emptySearchHint}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {displayedStations.map((station) => {
            const isActive = activeStationId === station.id;
            const isPinned = pinnedSet.has(station.id);
            const displayName = getStationDisplayName(station, dict);

            return (
              <article
                key={station.id}
                className={`apple-glass-card group flex min-w-0 items-center justify-between gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isActive ? 'ring-2 ring-[#3b6df6]/50 dark:ring-sky-400/50' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => handleStationClick(station)}
                    className="flex w-full min-w-0 items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                  >
                    <StationArtworkTile
                      station={station}
                      isActive={isActive}
                      isPlaying={isPlaying}
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {displayName}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                        {formatStationSubtitle(station, dict)}
                      </p>
                      <LiveTrackPreviewPill liveTrack={liveCardTracks[station.id]} />
                    </div>
                  </button>
                  <div className="pl-0 sm:pl-14">
                    <StationFeedbackBar
                      station={station}
                      summary={stationFeedback?.[station.id]}
                      onVote={onVoteStation}
                      onReportBroken={onReportBroken}
                    />
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-0.5">
                  {isActive && onShareStation ? (
                    <button
                      type="button"
                      onClick={() => onShareStation(station)}
                      aria-label={`Share ${displayName}`}
                      title={`Share ${displayName}`}
                      className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-2 text-[#3b6df6] transition hover:bg-[#3b6df6]/10 dark:text-sky-400 dark:hover:bg-sky-400/15"
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => onTogglePin(station)}
                    aria-label={
                      isPinned
                        ? formatTemplate(dict.browser.unpinStationAria, { name: displayName })
                        : formatTemplate(dict.browser.pinStationAria, { name: displayName })
                    }
                    title={isPinned ? dict.browser.unpinStationTitle : dict.browser.pinStationTitle}
                    className={`flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-xl p-2 transition ${
                      isPinned
                        ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                        : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200'
                    }`}
                  >
                    <Pin className={`h-4 w-4 ${isPinned ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
});
