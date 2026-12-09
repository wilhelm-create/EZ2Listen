'use client';

import React, { useMemo } from 'react';
import type { Station } from '@ez2listen/core';
import {
  ArrowLeft,
  CloudMoon,
  Compass,
  Disc3,
  Globe,
  Headphones,
  Music2,
  Pause,
  Pin,
  Plane,
  Play,
  Radio,
  Sparkles,
  Waves,
} from 'lucide-react';
import {
  getCategoriesWithStations,
  getFeaturedStations,
  getStationsForCategory,
  type CategoryId,
} from '../lib/categories';

export interface StationBrowserProps {
  stations: Station[];
  loading: boolean;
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

const CATEGORY_ICONS: Record<CategoryId, React.ComponentType<{ className?: string }>> = {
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
  return brand;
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

export function StationBrowser({
  stations,
  loading,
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

  const selectedCategoryEntry = useMemo(
    () =>
      selectedCategoryId
        ? categoriesWithStations.find((c) => c.category.id === selectedCategoryId) ?? null
        : null,
    [categoriesWithStations, selectedCategoryId],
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
    return [...matched].sort((a, b) => {
      const aPinned = pinnedSet.has(a.id) ? 1 : 0;
      const bPinned = pinnedSet.has(b.id) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      return a.name.localeCompare(b.name);
    });
  }, [availableStations, searchQuery, pinnedSet]);

  const isSearchMode = searchQuery.trim().length > 0;
  const displayedStations = useMemo(() => {
    if (isSearchMode) return searchMatches;
    if (selectedCategoryId) {
      return getStationsForCategory(availableStations, selectedCategoryId, pinnedSet);
    }
    return [];
  }, [isSearchMode, searchMatches, selectedCategoryId, availableStations, pinnedSet]);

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
  if (!isSearchMode && !selectedCategoryEntry) {
    return (
      <section aria-label="Radio Categories" className="space-y-8">
        {/* Featured Live Strip — inspired by Apple Music Radio flagship stations */}
        {featuredStations.length > 0 ? (
          <div>
            <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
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
                      isActive ? 'ring-2 ring-[#3b6df6]/45' : ''
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <StationArtworkTile
                        station={station}
                        isActive={isActive}
                        isPlaying={isPlaying}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {station.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          {formatStationSubtitle(station)}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                        isLivePlaying
                          ? 'bg-[#3b6df6] text-white'
                          : 'bg-slate-900/5 text-slate-700 group-hover:bg-[#3b6df6] group-hover:text-white'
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

        {/* Minimalist Pastel Glass Category Grid */}
        <div>
          <h2 className="mb-3.5 px-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Browse by Category
          </h2>
          <div
            role="list"
            aria-label="Radio categories"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {categoriesWithStations.map(({ category, stations: catStations }) => {
              const Icon = CATEGORY_ICONS[category.id];
              return (
                <div key={category.id} role="listitem">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(category.id)}
                    style={{ background: category.gradientCss }}
                    className="apple-glass group flex w-full items-center justify-between gap-4 rounded-3xl p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3b6df6]"
                  >
                    <div className="min-w-0">
                      <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-slate-500">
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
      {/* Top Back + Category Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectCategory(null)}
            className="apple-glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-slate-800 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Categories</span>
          </button>

          {selectedCategoryEntry && !isSearchMode ? (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                {selectedCategoryEntry.category.title}
              </h2>
              <p className="text-xs text-slate-500">
                {displayedStations.length}{' '}
                {displayedStations.length === 1 ? 'live station' : 'live stations'}
              </p>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900">Search Results</h2>
              <p className="text-xs text-slate-500">
                {displayedStations.length}{' '}
                {displayedStations.length === 1 ? 'match' : 'matches'}
              </p>
            </div>
          )}
        </div>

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

      {/* Horizontal Category Switcher Pills */}
      {!isSearchMode ? (
        <div
          role="tablist"
          aria-label="Categories"
          className="flex items-center gap-2 overflow-x-auto pb-1"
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
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'apple-glass-pill text-slate-700 hover:bg-white'
                }`}
              >
                {category.title}
              </button>
            );
          })}
        </div>
      ) : null}

      {/* Minimalist Apple Station Rows */}
      {displayedStations.length === 0 ? (
        <div className="apple-glass-card flex flex-col items-center justify-center rounded-3xl px-6 py-12 text-center">
          <Radio className="h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-800">No live stations match.</p>
          <p className="mt-1 text-xs text-slate-500">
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
                  isActive ? 'ring-2 ring-[#3b6df6]/50' : ''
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
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {station.name}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-slate-500">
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
                      ? 'bg-[#3b6df6]/12 text-[#3b6df6]'
                      : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-700'
                  }`}
                >
                  {isActive && isPlaying ? (
                    <Pause className="h-4 w-4 text-[#3b6df6]" />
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
