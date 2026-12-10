'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  EXPLORER_MIN_COUNTRY_MINUTES,
  listCountryMusicGuides,
  type CountryMusicGuide,
  type GuideRegion,
  type ListeningPassportStats,
  type Station,
} from '@ez2listen/core';
import { CheckCircle2, Globe, Loader2, Play, Radio } from 'lucide-react';
import {
  countryCodeToFlag,
  getCountryName,
  sortCountryOptions,
  type CountrySortMode,
} from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate } from '../lib/i18n/locales';

interface CountryRecommendationsResponse {
  countryCode: string;
  countryName: string;
  guide: CountryMusicGuide;
  stations: Station[];
}

export interface PassportExplorerPanelProps {
  stats: ListeningPassportStats;
  onPlayStation?: (station: Station) => void;
}

const REGIONS: ReadonlyArray<'ALL' | GuideRegion> = [
  'ALL',
  'Europe',
  'Americas',
  'Asia & Pacific',
  'Middle East & Africa',
];

export function PassportExplorerPanel({
  stats,
  onPlayStation,
}: PassportExplorerPanelProps): React.ReactElement {
  const { dict } = useI18n();
  const c = dict.passportModal.competition;
  const w = dict.worldLocalRadio;
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | GuideRegion>('ALL');
  const [sortMode, setSortMode] = useState<CountrySortMode>('alphabetical');
  const [unvisitedOnly, setUnvisitedOnly] = useState<boolean>(false);
  const [selectedCountry, setSelectedCountry] = useState<string>('RO');
  const [loading, setLoading] = useState<boolean>(false);
  const [cache, setCache] = useState<Record<string, CountryRecommendationsResponse>>({});

  const guides = useMemo(() => {
    const base =
      selectedRegion === 'ALL'
        ? listCountryMusicGuides()
        : listCountryMusicGuides(selectedRegion);
    const filtered = !unvisitedOnly
      ? base
      : base.filter((guide) => {
          const mins = stats.countryMinutes?.[guide.countryCode] ?? 0;
          return mins < EXPLORER_MIN_COUNTRY_MINUTES;
        });
    const sorted = sortCountryOptions(
      filtered.map((g) => ({ ...g, code: g.countryCode, name: getCountryName(g.countryCode) })),
      sortMode,
    );
    return sorted;
  }, [selectedRegion, unvisitedOnly, stats.countryMinutes, sortMode]);

  useEffect(() => {
    if (!selectedCountry || cache[selectedCountry]) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/passport/recommendations?country=${encodeURIComponent(selectedCountry)}`)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as CountryRecommendationsResponse;
      })
      .then((data) => {
        if (cancelled || !data) return;
        setCache((prev) => ({ ...prev, [selectedCountry]: data }));
      })
      .catch(() => {
        // Ignore transient network errors
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCountry, cache]);

  const activeData = cache[selectedCountry];
  const activeGuide =
    activeData?.guide ??
    listCountryMusicGuides().find((g) => g.countryCode === selectedCountry) ??
    null;

  function regionLabel(region: 'ALL' | GuideRegion): string {
    if (region === 'ALL') return c.regionAll;
    if (region === 'Europe') return c.regionEurope;
    if (region === 'Americas') return c.regionAmericas;
    if (region === 'Asia & Pacific') return c.regionAsiaPacific;
    return c.regionMiddleEastAfrica;
  }

  return (
    <div className="mt-4 space-y-4" data-testid="passport-explorer-panel">
      <div>
        <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
          <Globe className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
          <span>{c.exploreHeading}</span>
        </h3>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{c.exploreSubtitle}</p>
      </div>

      {/* Region filters & Unvisited toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`min-h-[44px] rounded-full px-3 py-1.5 text-[11px] font-semibold transition motion-reduce:transition-none ${
                  active
                    ? 'bg-[#3b6df6] text-white shadow-sm'
                    : 'apple-glass-pill text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {regionLabel(region)}
              </button>
            );
          })}
        </div>

        <label className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center gap-2 px-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            checked={unvisitedOnly}
            onChange={(e) => setUnvisitedOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 accent-[#3b6df6]"
          />
          <span>{c.unvisitedOnly}</span>
        </label>
      </div>

      {/* Country Sort Pills (A-Z / Tourism / Population) */}
      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { mode: 'alphabetical' as const, label: w.sortAlphabetical },
            { mode: 'tourism' as const, label: w.sortTourism },
            { mode: 'population' as const, label: w.sortPopulation },
          ] as const
        ).map((item) => (
          <button
            key={item.mode}
            type="button"
            onClick={() => setSortMode(item.mode)}
            className={`min-h-[44px] rounded-full px-3 py-1.5 text-[11px] font-semibold transition motion-reduce:transition-none ${
              sortMode === item.mode
                ? 'bg-[#3b6df6] text-white shadow-sm'
                : 'apple-glass-pill text-slate-700 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/10'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Country Grid */}
      <div className="grid max-h-56 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
        {guides.map((guide) => {
          const minutes = stats.countryMinutes?.[guide.countryCode] ?? 0;
          const stamped = minutes >= EXPLORER_MIN_COUNTRY_MINUTES;
          const isSelected = selectedCountry === guide.countryCode;

          return (
            <button
              key={guide.countryCode}
              type="button"
              data-testid={`explorer-country-${guide.countryCode}`}
              onClick={() => setSelectedCountry(guide.countryCode)}
              className={`apple-glass-card flex min-h-[44px] flex-col justify-between rounded-2xl p-3 text-left transition motion-reduce:transition-none ${
                isSelected
                  ? 'ring-2 ring-[#3b6df6] dark:ring-sky-400'
                  : 'hover:bg-slate-900/5 dark:hover:bg-white/5'
              }`}
            >
              <div className="flex min-w-0 items-center justify-between gap-2">
                <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <span>{countryCodeToFlag(guide.countryCode)}</span>
                  <span className="truncate">{getCountryName(guide.countryCode)}</span>
                </span>
                {stamped ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    <span>{c.stampedLabel}</span>
                  </span>
                ) : minutes > 0 ? (
                  <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    {formatTemplate(c.stampProgressTemplate, { minutes })}
                  </span>
                ) : (
                  <span className="rounded-full bg-slate-500/10 px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                    {c.newCountryLabel}
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {guide.signatureGenres.map((genre) => (
                  <span
                    key={genre}
                    className="rounded-md bg-slate-900/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300"
                  >
                    {genre}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Country Representative Channels */}
      {activeGuide && (
        <div className="apple-glass-card rounded-2xl p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                <span>{countryCodeToFlag(activeGuide.countryCode)}</span>
                <span>
                  {getCountryName(activeGuide.countryCode)} — {c.representativeChannelsHeading}
                </span>
              </h4>
              <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
                {activeGuide.editorialTagline}
              </p>
            </div>
          </div>

          {loading && !activeData ? (
            <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" />
              <span>{c.loadingChannels}</span>
            </div>
          ) : activeData && activeData.stations.length > 0 ? (
            <div className="mt-3 space-y-2">
              {activeData.stations.map((station) => (
                <div
                  key={station.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/5 px-3 py-2 dark:bg-white/5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                      <span className="truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {station.name}
                      </span>
                    </div>
                    {station.tags.length > 0 && (
                      <p className="mt-0.5 truncate text-[10px] text-slate-500 dark:text-slate-400">
                        {station.tags.slice(0, 3).join(' · ')}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    data-testid={`explorer-play-${station.id}`}
                    onClick={() => onPlayStation?.(station)}
                    className="inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl bg-[#3b6df6] px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-600 motion-reduce:transition-none"
                  >
                    <Play className="h-3 w-3" />
                    <span>{c.listenNow}</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">{c.noChannelsFound}</p>
          )}
        </div>
      )}
    </div>
  );
}
