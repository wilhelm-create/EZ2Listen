'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Station } from '@ez2listen/core';
import {
  ArrowLeft,
  ChevronDown,
  CloudMoon,
  Compass,
  Disc3,
  Globe,
  Headphones,
  Loader2,
  Music2,
  Pause,
  Pin,
  Plane,
  Play,
  Radio,
  Search,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  MORE_GENRE_CATEGORIES,
  MORE_GENRE_GROUPS,
  getCategoriesWithStations,
  getCategoryById,
  getFeaturedStations,
  getMatchingMoreGenres,
  getStationsForCategory,
  isMoreGenreCategory,
  type CategoryDef,
  type CategoryId,
  type PrimaryCategoryId,
} from '../lib/categories';

export interface StationBrowserProps {
  stations: Station[];
  loading: boolean;
  remoteStations?: Station[];
  loadingRemote?: boolean;
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId | null) => void;
  searchQuery: string;
  isOffline?: boolean;
  activeStationId: string | null;
  isPlaying: boolean;
  pinnedStationIds: string[];
  onPlayStation: (station: Station) => void;
  onTogglePlayPause: () => void;
  onTogglePin: (stationId: string) => void;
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
  romania: Compass,
};

function formatStationSubtitle(station: Station): string {
  const brand = station.brandName || station.providerId;
  const primary = station.streams[0];
  if (primary?.codec === 'FLAC') {
    return `${brand} · FLAC Lossless`;
  }
  if (primary?.codec === 'WEBAUDIO') {
    return 'Offline Soundscape · 0 MB';
  }
  if (station.providerId === 'swiss') {
    return `${brand} · 0% Talk`;
  }
  if (station.providerId === 'radiobrowser' && station.countryCode) {
    return `${station.countryCode} · ${primary?.label ?? 'Live Stream'}`;
  }
  return brand;
}

function dedupeAndSortStations(
  localList: readonly Station[],
  remoteList: readonly Station[],
  pinnedSet: ReadonlySet<string>,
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
  return merged.sort((a, b) => {
    const aPinned = pinnedSet.has(a.id) ? 1 : 0;
    const bPinned = pinnedSet.has(b.id) ? 1 : 0;
    if (aPinned !== bPinned) return bPinned - aPinned;
    const aCurated = a.providerId !== 'radiobrowser' ? 1 : 0;
    const bCurated = b.providerId !== 'radiobrowser' ? 1 : 0;
    if (aCurated !== bCurated) return bCurated - aCurated;
    return a.name.localeCompare(b.name);
  });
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

function MoreGenresDropdown({
  selectedCategoryId,
  onSelectCategory,
  align = 'right',
}: {
  selectedCategoryId: CategoryId | null;
  onSelectCategory: (categoryId: CategoryId) => void;
  align?: 'left' | 'right';
}): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent): void => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeMoreGenre = useMemo(
    () => (isMoreGenreCategory(selectedCategoryId) ? getCategoryById(selectedCategoryId) : null),
    [selectedCategoryId],
  );

  const groupedGenres = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return MORE_GENRE_GROUPS.map((group) => {
      const items = MORE_GENRE_CATEGORIES.filter((genre) => {
        if (genre.group !== group) return false;
        if (!q) return true;
        return (
          genre.title.toLowerCase().includes(q) ||
          genre.subtitle.toLowerCase().includes(q) ||
          (genre.radioBrowserTag?.toLowerCase().includes(q) ?? false) ||
          (genre.keywords?.some((kw) => kw.toLowerCase().includes(q)) ?? false)
        );
      });
      return { group, items };
    }).filter((entry) => entry.items.length > 0);
  }, [filterText]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
          activeMoreGenre
            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
            : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
        }`}
      >
        <span>{activeMoreGenre ? `More: ${activeMoreGenre.title}` : 'More Genres'}</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
            activeMoreGenre
              ? 'bg-white/20 text-white dark:bg-slate-950/20 dark:text-slate-950'
              : 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300'
          }`}
        >
          {MORE_GENRE_CATEGORIES.length}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="More music genres"
          className={`apple-glass absolute z-40 mt-2 w-[min(92vw,34rem)] rounded-3xl p-4 shadow-2xl ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={filterText}
              onChange={(event) => setFilterText(event.target.value)}
              placeholder="Filter genres (e.g. Tango, Blues, 80s)..."
              aria-label="Filter genres"
              autoFocus
              className="w-full rounded-full border border-slate-900/10 bg-white/85 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/15 dark:bg-slate-900/80 dark:text-slate-100"
            />
          </div>

          <div className="mt-3 max-h-80 space-y-3.5 overflow-y-auto pr-1">
            {groupedGenres.length === 0 ? (
              <p className="py-4 text-center text-xs text-slate-500 dark:text-slate-400">
                No genre matches &ldquo;{filterText}&rdquo; — try the top search bar to discover any station.
              </p>
            ) : (
              groupedGenres.map(({ group, items }) => (
                <div key={group}>
                  <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {group}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((genre) => {
                      const isSelected = selectedCategoryId === genre.id;
                      return (
                        <button
                          key={genre.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            onSelectCategory(genre.id);
                            setOpen(false);
                            setFilterText('');
                          }}
                          className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                            isSelected
                              ? 'bg-[#3b6df6] text-white shadow-sm'
                              : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:border-[#3b6df6]/40 hover:bg-white hover:text-[#3b6df6] dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:border-sky-400/40 dark:hover:bg-slate-800 dark:hover:text-sky-300'
                          }`}
                        >
                          {genre.title}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function StationBrowser({
  stations,
  loading,
  remoteStations = [],
  loadingRemote = false,
  selectedCategoryId,
  onSelectCategory,
  searchQuery,
  isOffline = false,
  activeStationId,
  isPlaying,
  pinnedStationIds,
  onPlayStation,
  onTogglePlayPause,
  onTogglePin,
}: StationBrowserProps): React.ReactElement {
  const pinnedSet = useMemo(() => new Set(pinnedStationIds), [pinnedStationIds]);

  const availableStations = useMemo(() => {
    if (!isOffline) return stations;
    return stations.filter((s) => s.providerId === 'soundscape');
  }, [stations, isOffline]);

  const categoriesWithStations = useMemo(
    () => getCategoriesWithStations(availableStations, pinnedSet),
    [availableStations, pinnedSet],
  );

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

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matched = availableStations.filter((station) => {
      const haystack = [
        station.name,
        station.brandName ?? '',
        station.description ?? '',
        station.providerId,
        ...station.tags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    return dedupeAndSortStations(matched, isOffline ? [] : remoteStations, pinnedSet);
  }, [availableStations, remoteStations, searchQuery, pinnedSet, isOffline]);

  const matchingMoreGenres: CategoryDef[] = useMemo(
    () => getMatchingMoreGenres(searchQuery),
    [searchQuery],
  );

  const isSearchMode = searchQuery.trim().length > 0;

  const displayedStations = useMemo(() => {
    if (isSearchMode) return searchMatches;
    if (selectedCategoryId) {
      const localCat = getStationsForCategory(availableStations, selectedCategoryId, pinnedSet);
      const shouldMergeRemote = isMoreGenreCategory(selectedCategoryId) && !isOffline;
      return shouldMergeRemote
        ? dedupeAndSortStations(localCat, remoteStations, pinnedSet)
        : localCat;
    }
    return [];
  }, [
    isSearchMode,
    searchMatches,
    selectedCategoryId,
    availableStations,
    remoteStations,
    pinnedSet,
    isOffline,
  ]);

  const handleStationClick = (station: Station): void => {
    if (activeStationId === station.id) {
      onTogglePlayPause();
      return;
    }
    onPlayStation(station);
  };

  if (loading && availableStations.length === 0) {
    return (
      <section aria-label="Station Browser" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="apple-glass-card h-28 animate-pulse rounded-3xl p-5" />
        ))}
      </section>
    );
  }

  // Category-First Home View (no category opened & no active search)
  if (!isSearchMode && !hasOpenCategory) {
    return (
      <section aria-label="Radio Categories" className="space-y-8">
        {/* Featured Live Strip — inspired by Apple Music Radio flagship stations */}
        {featuredStations.length > 0 ? (
          <div>
            <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Featured Live
            </h2>
            <div className="grid gap-3.5 sm:grid-cols-3">
              {featuredStations.map((station) => {
                const isActive = activeStationId === station.id;
                const isLivePlaying = isActive && isPlaying;
                return (
                  <button
                    key={station.id}
                    type="button"
                    onClick={() => handleStationClick(station)}
                    className={`apple-glass-card group flex items-center justify-between gap-3 rounded-3xl p-3.5 text-left transition hover:-translate-y-0.5 hover:shadow-md ${
                      isActive ? 'ring-2 ring-[#3b6df6]/45 dark:ring-sky-400/50' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <StationArtworkTile
                        station={station}
                        isActive={isActive}
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {station.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {formatStationSubtitle(station)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isLivePlaying
                          ? 'bg-[#3b6df6] text-white'
                          : 'bg-slate-900/5 text-slate-700 group-hover:bg-[#3b6df6] group-hover:text-white dark:bg-white/10 dark:text-slate-200'
                      }`}
                    >
                      {isLivePlaying ? 'Live' : 'Listen'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* Minimalist Pastel Glass Category Grid + More Genres Dropdown */}
        <div>
          <div className="mb-3.5 flex items-center justify-between gap-3 px-1">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Browse by Category
            </h2>
            <MoreGenresDropdown
              selectedCategoryId={selectedCategoryId}
              onSelectCategory={(id) => onSelectCategory(id)}
              align="right"
            />
          </div>

          <div
            role="list"
            aria-label="Radio categories"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {categoriesWithStations.map(({ category, stations: catStations }) => {
              const Icon = CATEGORY_ICONS[category.id as PrimaryCategoryId] ?? Music2;
              return (
                <div key={category.id} role="listitem">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    style={
                      {
                        '--cat-bg-light': category.gradientCss,
                        '--cat-bg-dark': category.darkGradientCss,
                      } as React.CSSProperties
                    }
                    className="apple-glass ez-category-card group flex w-full items-center justify-between gap-4 rounded-3xl p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6]"
                  >
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-300">
                        {catStations.length}{' '}
                        {catStations.length === 1 ? 'station' : 'stations'}
                      </p>
                    </div>

                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm transition-transform duration-200 group-hover:scale-105"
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

  // Opened Category View OR Search Results View
  return (
    <section aria-label="Station Browser" className="space-y-5">
      {/* Top Back + Category / Search Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-100 dark:hover:bg-slate-800/90"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Categories</span>
          </button>

          {selectedCategoryDef && !isSearchMode ? (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                {selectedCategoryDef.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {loadingRemote && displayedStations.length === 0
                  ? `Discovering live ${selectedCategoryDef.title} stations...`
                  : `${displayedStations.length} ${
                      displayedStations.length === 1 ? 'live station' : 'live stations'
                    }`}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                Search Results
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {loadingRemote
                  ? `Searching global directory (${displayedStations.length} found)...`
                  : `${displayedStations.length} ${
                      displayedStations.length === 1 ? 'match' : 'matches'
                    }`}
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {loadingRemote ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3b6df6] dark:text-sky-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span className="hidden sm:inline">Searching...</span>
            </span>
          ) : null}

          {displayedStations.length > 0 ? (
            <button
              type="button"
              onClick={() => onPlayStation(displayedStations[0]!)}
              className="inline-flex items-center gap-2 rounded-full bg-[#3b6df6] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Play</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Horizontal Category Switcher Pills + More Genres Dropdown */}
      {!isSearchMode ? (
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Categories"
            className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1"
          >
            {categoriesWithStations.map(({ category }) => {
              const isSelected = selectedCategoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectCategory(category.id)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                      : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
                  }`}
                >
                  {category.title}
                </button>
              );
            })}
          </div>
          <MoreGenresDropdown
            selectedCategoryId={selectedCategoryId}
            onSelectCategory={(id) => onSelectCategory(id)}
            align="right"
          />
        </div>
      ) : null}

      {/* Matching Genre Shortcut Chips in Search Mode */}
      {isSearchMode && matchingMoreGenres.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Browse genre:
          </span>
          {matchingMoreGenres.slice(0, 6).map((genre) => (
            <button
              key={genre.id}
              type="button"
              onClick={() => onSelectCategory(genre.id)}
              className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#3b6df6] transition hover:bg-white dark:text-sky-300 dark:hover:bg-slate-800/90"
            >
              <Music2 className="h-3 w-3" />
              <span>{genre.title}</span>
            </button>
          ))}
        </div>
      ) : null}

      {/* Minimalist Apple Station Rows */}
      {loadingRemote && displayedStations.length === 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="apple-glass-card h-20 animate-pulse rounded-2xl p-3" />
          ))}
        </div>
      ) : displayedStations.length === 0 ? (
        <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
          <Radio className="h-8 w-8 text-slate-400 dark:text-slate-500" />
          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
            No live stations match.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try another keyword or return to all categories.
          </p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {displayedStations.map((station) => {
            const isActive = activeStationId === station.id;
            const isPinned = pinnedSet.has(station.id);

            return (
              <article
                key={station.id}
                className={`apple-glass-card group flex items-center justify-between gap-3 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:shadow-md ${
                  isActive ? 'ring-2 ring-[#3b6df6]/50 dark:ring-sky-400/50' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleStationClick(station)}
                  className="flex min-w-0 flex-1 items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
                >
                  <StationArtworkTile
                    station={station}
                    isActive={isActive}
                    isPlaying={isPlaying}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {station.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                      {formatStationSubtitle(station)}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onTogglePin(station.id)}
                  aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                  title={isPinned ? 'Unpin station' : 'Pin station'}
                  className={`shrink-0 rounded-xl p-2 transition ${
                    isPinned
                      ? 'bg-[#3b6df6]/12 text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-400'
                      : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-200'
                  }`}
                >
                  {isActive && isPlaying ? (
                    <Pause className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
                  ) : (
                    <Pin className="h-4 w-4" />
                  )}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
