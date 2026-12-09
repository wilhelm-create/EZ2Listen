'use client';

import React, { useMemo } from 'react';
import type { ProviderId, Station } from '@ez2listen/core';
import { PROVIDER_METADATA } from '@ez2listen/core';
import {
  Compass,
  Disc3,
  ExternalLink,
  Headphones,
  Moon,
  Pin,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Volume2,
  Waves,
} from 'lucide-react';

export type QuickModeId = 'sleep-shield' | 'hifi-flac' | 'focus-nomad' | 'world-local';

export type ProviderTabId =
  | 'all-zero-ad'
  | 'soundscape'
  | 'hifi-flac'
  | 'somafm'
  | 'curated-world'
  | 'romania';

export interface QuickModePill {
  id: QuickModeId;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const QUICK_MODE_PILLS: readonly QuickModePill[] = [
  {
    id: 'sleep-shield',
    label: 'Sleep & Stay Shield',
    subtitle: 'Offline 0 MB soundscapes & calm night audio',
    icon: Moon,
  },
  {
    id: 'hifi-flac',
    label: 'Zero-Ad Hi-Fi & FLAC',
    subtitle: 'Radio Paradise, Mother Earth & JB Radio-2',
    icon: Waves,
  },
  {
    id: 'focus-nomad',
    label: 'Focus & Nomad Work',
    subtitle: '40Hz, cabin mask, ambient, chill & instrumental',
    icon: Headphones,
  },
  {
    id: 'world-local',
    label: 'World & Local (RO)',
    subtitle: 'FIP, Swiss, KEXP, WQXR, Dublab, NTS & RO',
    icon: Compass,
  },
] as const;

export interface ProviderTab {
  id: ProviderTabId;
  label: string;
  shortLabel: string;
}

export const PROVIDER_TABS: readonly ProviderTab[] = [
  { id: 'all-zero-ad', label: 'All Zero-Ad', shortLabel: 'All Zero-Ad' },
  { id: 'soundscape', label: 'Soundscapes (0 MB)', shortLabel: 'Soundscapes' },
  { id: 'hifi-flac', label: 'FLAC & Hi-Fi', shortLabel: 'FLAC Hi-Fi' },
  { id: 'somafm', label: 'SomaFM', shortLabel: 'SomaFM' },
  {
    id: 'curated-world',
    label: 'FIP · Swiss · KEXP · WQXR · Dublab · NTS',
    shortLabel: 'World Public',
  },
  { id: 'romania', label: 'Romania (RO)', shortLabel: 'Romania (RO)' },
] as const;

const HIFI_FLAC_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'radioparadise',
  'motherearth',
  'jbradio2',
]);

const CURATED_WORLD_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'fip',
  'swiss',
  'kexp',
  'wqxr',
  'dublab',
  'nts',
  'nightride',
]);

const FOCUS_TAG_HINTS: readonly string[] = [
  'focus',
  'ambient',
  'chill',
  'lofi',
  'lo-fi',
  'instrumental',
  'drone',
  'downtempo',
  'space',
  'binaural',
  'cabin',
  'study',
  'synthwave',
];

const SLEEP_TAG_HINTS: readonly string[] = [
  'sleep',
  'noise',
  'rain',
  'ocean',
  'cabin',
  'creek',
  'fireplace',
  'ambient',
  'calm',
  'drone',
];

export interface StationBrowserProps {
  stations: Station[];
  loading: boolean;
  quickMode: QuickModeId | null;
  onQuickModeChange: (mode: QuickModeId | null) => void;
  activeTab: ProviderTabId;
  onTabChange: (tab: ProviderTabId) => void;
  searchQuery: string;
  strictAdFreeOnly: boolean;
  isOffline?: boolean;
  activeStationId: string | null;
  isPlaying: boolean;
  pinnedStationIds: string[];
  onPlayStation: (station: Station) => void;
  onTogglePin: (stationId: string) => void;
}

function stationHasFlacOrHiFi(station: Station): boolean {
  if (HIFI_FLAC_PROVIDERS.has(station.providerId)) return true;
  return station.streams.some(
    (stream) => stream.codec === 'FLAC' || (stream.bitrateKbps ?? 0) >= 256,
  );
}

function matchesQuickMode(station: Station, mode: QuickModeId): boolean {
  const haystack = [
    station.name,
    station.description ?? '',
    ...station.tags,
    ...(station.moods ?? []),
  ]
    .join(' ')
    .toLowerCase();

  switch (mode) {
    case 'sleep-shield':
      return (
        station.providerId === 'soundscape' ||
        station.lobbySafe === true ||
        SLEEP_TAG_HINTS.some((hint) => haystack.includes(hint))
      );
    case 'hifi-flac':
      return stationHasFlacOrHiFi(station);
    case 'focus-nomad':
      return (
        station.id === 'soundscape:binaural-40hz' ||
        station.id === 'soundscape:cabin-flight' ||
        station.id === 'soundscape:mountain-creek' ||
        station.id === 'soundscape:soft-rain' ||
        station.providerId === 'somafm' ||
        station.providerId === 'dublab' ||
        station.providerId === 'nightride' ||
        FOCUS_TAG_HINTS.some((hint) => haystack.includes(hint))
      );
    case 'world-local':
      return (
        CURATED_WORLD_PROVIDERS.has(station.providerId) ||
        station.countryCode?.toUpperCase() === 'RO' ||
        station.providerId === 'radiobrowser' ||
        station.tags.some((t) => t.toLowerCase() === 'romania' || t.toLowerCase() === 'ro')
      );
  }
}

function matchesTab(station: Station, tab: ProviderTabId): boolean {
  switch (tab) {
    case 'all-zero-ad':
      return (
        station.adFreeTier === 'verified_zero_ads' || station.adFreeTier === 'royalty_free_safe'
      );
    case 'soundscape':
      return station.providerId === 'soundscape';
    case 'hifi-flac':
      return stationHasFlacOrHiFi(station);
    case 'somafm':
      return station.providerId === 'somafm';
    case 'curated-world':
      return CURATED_WORLD_PROVIDERS.has(station.providerId);
    case 'romania':
      return (
        station.countryCode?.toUpperCase() === 'RO' ||
        station.providerId === 'radiobrowser' ||
        station.tags.some((t) => t.toLowerCase() === 'romania' || t.toLowerCase() === 'ro')
      );
  }
}

export function StationBrowser({
  stations,
  loading,
  quickMode,
  onQuickModeChange,
  activeTab,
  onTabChange,
  searchQuery,
  strictAdFreeOnly,
  isOffline = false,
  activeStationId,
  isPlaying,
  pinnedStationIds,
  onPlayStation,
  onTogglePin,
}: StationBrowserProps): React.ReactElement {
  const pinnedSet = useMemo(() => new Set(pinnedStationIds), [pinnedStationIds]);

  const filteredStations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const list = stations.filter((station) => {
      if (isOffline && station.providerId !== 'soundscape') {
        return false;
      }

      const allowProtected =
        activeTab === 'romania' || quickMode === 'world-local';
      if (strictAdFreeOnly && !allowProtected) {
        const isZeroAd =
          station.adFreeTier === 'verified_zero_ads' ||
          station.adFreeTier === 'royalty_free_safe';
        if (!isZeroAd) return false;
      }

      if (quickMode) {
        if (!matchesQuickMode(station, quickMode)) return false;
      } else if (!matchesTab(station, activeTab)) {
        return false;
      }

      if (!query) return true;

      const haystack = [
        station.name,
        station.brandName ?? '',
        station.description ?? '',
        station.providerId,
        ...station.tags,
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    return [...list].sort((a, b) => {
      const aPinned = pinnedSet.has(a.id) ? 1 : 0;
      const bPinned = pinnedSet.has(b.id) ? 1 : 0;
      if (aPinned !== bPinned) return bPinned - aPinned;
      // When in sleep-shield mode, float procedural soundscapes to the top
      if (quickMode === 'sleep-shield') {
        const aSoundscape = a.providerId === 'soundscape' ? 1 : 0;
        const bSoundscape = b.providerId === 'soundscape' ? 1 : 0;
        if (aSoundscape !== bSoundscape) return bSoundscape - aSoundscape;
      }
      return a.name.localeCompare(b.name);
    });
  }, [stations, quickMode, activeTab, searchQuery, strictAdFreeOnly, isOffline, pinnedSet]);

  return (
    <section aria-label="Station Browser" className="space-y-5">
      {/* 4 Quick-Mode Pills above the station grid */}
      <div
        role="group"
        aria-label="Quick listening modes"
        className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {QUICK_MODE_PILLS.map((pill) => {
          const Icon = pill.icon;
          const isSelected = quickMode === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onQuickModeChange(isSelected ? null : pill.id)}
              className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                isSelected
                  ? 'border-blue-400/70 bg-blue-600/25 text-white shadow-md shadow-blue-600/20'
                  : 'border-slate-800/90 bg-slate-900/65 text-slate-200 hover:border-blue-500/45 hover:bg-slate-900/90'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  isSelected
                    ? 'bg-blue-500 text-white'
                    : 'bg-blue-500/15 text-sky-300'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <span className="block truncate text-xs font-semibold text-white sm:text-sm">
                  {pill.label}
                </span>
                <span className="block truncate text-[11px] text-slate-400">{pill.subtitle}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Provider category tabs */}
      <div
        role="tablist"
        aria-label="Provider categories"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {PROVIDER_TABS.map((tab) => {
          const isSelected = quickMode === null && tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => {
                onQuickModeChange(null);
                onTabChange(tab.id);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isSelected
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'border border-slate-800 bg-slate-900/70 text-slate-300 hover:border-blue-500/40 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {loading && filteredStations.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="ez-glass-card h-36 animate-pulse rounded-2xl p-4" />
          ))}
        </div>
      ) : filteredStations.length === 0 ? (
        <div className="ez-glass-card flex flex-col items-center justify-center rounded-2xl px-6 py-12 text-center">
          <Radio className="h-8 w-8 text-slate-500" />
          <p className="mt-3 text-sm font-medium text-slate-200">
            No stations match your current filter.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try clearing your search query or switching quick modes / provider tabs.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredStations.map((station) => {
            const isActive = activeStationId === station.id;
            const isPinned = pinnedSet.has(station.id);
            const providerMeta = PROVIDER_METADATA[station.providerId];
            const primaryStream = station.streams[0];
            const accentPrimary = station.accentPrimary ?? '#3B82F6';
            const accentSecondary = station.accentSecondary ?? '#1E3A8A';

            return (
              <article
                key={station.id}
                className={`ez-glass-card group relative flex flex-col justify-between rounded-2xl p-4 transition ${
                  isActive
                    ? 'border-blue-500/70 ring-1 ring-blue-500/40'
                    : 'hover:border-blue-500/40'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onPlayStation(station)}
                      className="flex min-w-0 flex-1 items-start gap-3 text-left"
                    >
                      <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${accentPrimary}, ${accentSecondary})`,
                        }}
                      >
                        {isActive && isPlaying ? (
                          <Volume2 className="h-5 w-5 animate-pulse" />
                        ) : station.providerId === 'soundscape' ? (
                          <Sparkles className="h-5 w-5" />
                        ) : (
                          <Play className="h-5 w-5 translate-x-0.5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-white group-hover:text-blue-300">
                          {station.name}
                        </h3>
                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {providerMeta?.name ?? station.providerId}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onTogglePin(station.id)}
                      aria-label={isPinned ? `Unpin ${station.name}` : `Pin ${station.name}`}
                      title={isPinned ? 'Unpin station' : 'Pin station'}
                      className={`rounded-lg p-1.5 transition ${
                        isPinned
                          ? 'bg-blue-500/20 text-blue-300'
                          : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <Pin className="h-4 w-4" />
                    </button>
                  </div>

                  {station.description ? (
                    <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-slate-400">
                      {station.description}
                    </p>
                  ) : null}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {station.adFreeTier === 'verified_zero_ads' ||
                    station.adFreeTier === 'royalty_free_safe' ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-500/15 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                        <ShieldCheck className="h-3 w-3" />
                        <span>0% Ads</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                        Ad-Shield
                      </span>
                    )}

                    {station.lobbySafe ? (
                      <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                        Offline · Lobby Safe
                      </span>
                    ) : null}

                    {primaryStream ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-900/90 px-2 py-0.5 font-mono text-[11px] text-sky-300">
                        <Disc3 className="h-3 w-3" />
                        <span>
                          {primaryStream.codec === 'WEBAUDIO'
                            ? '0 MB'
                            : primaryStream.bitrateKbps
                              ? `${primaryStream.codec} ${primaryStream.bitrateKbps}k`
                              : primaryStream.codec}
                        </span>
                      </span>
                    ) : null}
                  </div>

                  {station.externalWebUrl && station.externalWebUrl.startsWith('https://') ? (
                    <a
                      href={station.externalWebUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={`Visit ${station.name} website`}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-blue-300"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
