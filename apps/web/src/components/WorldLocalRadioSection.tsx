'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { EXPLORER_MIN_COUNTRY_MINUTES, type CountryMusicGuide, type Station } from '@ez2listen/core';
import {
  Check,
  Globe,
  Loader2,
  MapPin,
  Music2,
  Plane,
  Play,
  Radio,
  Search,
  Sparkles,
  Users,
  WifiOff,
} from 'lucide-react';
import {
  COUNTRY_OPTIONS,
  COUNTRY_REGIONS,
  countryCodeToFlag,
  formatCompactMillions,
  getCountryMetrics,
  getCountryName,
  sortCountryOptions,
  type CountryMetrics,
  type CountryRegion,
  type CountrySortMode,
} from '../lib/countries';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate } from '../lib/i18n/locales';
import { getShellUiCopy } from '../lib/i18n/shell-ui-copy';
import { CountryPickerModal } from './CountryPickerModal';

interface RecommendationsApiResponse {
  countryCode: string;
  countryName: string;
  metrics?: CountryMetrics;
  guide: CountryMusicGuide;
  stations: Station[];
}

export interface WorldLocalRadioSectionProps {
  initialCountryCode: string;
  activeStationId: string | null;
  isPlaying: boolean;
  onPlayStation: (station: Station) => void;
  onSelectCountry?: (countryCode: string) => void;
  embeddedInPassport?: boolean;
  detectedCountryCode?: string | null;
  isManualCountry?: boolean;
  localCountryStations?: readonly Station[];
  countryMinutes?: Readonly<Record<string, number>>;
  onSelectCountryOverride?: (countryCode: string | null) => void;
  isOffline?: boolean;
  onOpenStudio?: () => void;
}

export const WorldLocalRadioSection = React.memo(function WorldLocalRadioSection({
  initialCountryCode,
  activeStationId,
  isPlaying,
  onPlayStation,
  onSelectCountry,
  embeddedInPassport = false,
  detectedCountryCode = null,
  isManualCountry = false,
  localCountryStations,
  countryMinutes,
  onSelectCountryOverride,
  isOffline = false,
  onOpenStudio,
}: WorldLocalRadioSectionProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const w = dict.worldLocalRadio;
  const shellCopy = getShellUiCopy(locale);
  const [sortMode, setSortMode] = useState<CountrySortMode>('tourism');
  const [selectedRegion, setSelectedRegion] = useState<'ALL' | CountryRegion>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>(
    initialCountryCode?.trim().toUpperCase() || 'RO',
  );
  const [loading, setLoading] = useState<boolean>(false);
  const [cache, setCache] = useState<Record<string, RecommendationsApiResponse>>({});
  const cacheRef = useRef<Record<string, RecommendationsApiResponse>>({});
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState<boolean>(
    () => embeddedInPassport || typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    const normalized = initialCountryCode?.trim().toUpperCase();
    if (normalized && normalized.length === 2) {
      setSelectedCountry(normalized);
    }
  }, [initialCountryCode]);

  useEffect(() => {
    if (isVisible) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '250px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  const sortedCountries = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const regionFiltered =
      selectedRegion === 'ALL'
        ? COUNTRY_OPTIONS
        : COUNTRY_OPTIONS.filter((c) => c.region === selectedRegion);
    const filtered = query
      ? regionFiltered.filter(
          (c) =>
            c.name.toLowerCase().includes(query) ||
            c.code.toLowerCase().includes(query) ||
            c.region.toLowerCase().includes(query),
        )
      : regionFiltered;
    return sortCountryOptions(filtered, sortMode);
  }, [searchTerm, sortMode, selectedRegion]);

  useEffect(() => {
    if (isOffline || !isVisible || !selectedCountry || cacheRef.current[selectedCountry]) return;
    let cancelled = false;
    setLoading(true);
    fetch(`/api/passport/recommendations?country=${encodeURIComponent(selectedCountry)}`)
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as RecommendationsApiResponse;
      })
      .then((data) => {
        if (cancelled || !data) return;
        cacheRef.current = { ...cacheRef.current, [selectedCountry]: data };
        setCache((prev) => ({ ...prev, [selectedCountry]: data }));
      })
      .catch(() => {
        // Ignore transient fetch errors
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOffline, isVisible, selectedCountry]);

  const activeData = cache[selectedCountry];
  const activeCountryName = activeData?.countryName ?? getCountryName(selectedCountry);
  const activeMetrics = activeData?.metrics ?? getCountryMetrics(selectedCountry);
  const normalizedInitialCountry = initialCountryCode?.trim().toUpperCase() || '';
  const selectedCountryMinutes = countryMinutes?.[selectedCountry] ?? 0;
  const isSelectedCountryStamped = selectedCountryMinutes >= EXPLORER_MIN_COUNTRY_MINUTES;
  const isDetectedCountry =
    Boolean(detectedCountryCode) &&
    selectedCountry.toUpperCase() === detectedCountryCode!.toUpperCase();

  const mergedStations = useMemo(() => {
    const apiList = activeData?.stations ?? [];
    const fallbackLocal =
      selectedCountry === normalizedInitialCountry && localCountryStations
        ? localCountryStations
        : [];
    if (fallbackLocal.length === 0) return apiList;
    const seen = new Set<string>();
    const combined: Station[] = [];
    for (const s of [...apiList, ...fallbackLocal]) {
      if (!seen.has(s.id)) {
        seen.add(s.id);
        combined.push(s);
      }
    }
    return combined;
  }, [activeData?.stations, selectedCountry, normalizedInitialCountry, localCountryStations]);

  const handleSelectCountry = (code: string): void => {
    setSelectedCountry(code);
    onSelectCountry?.(code);
  };

  const regionDisplayLabel = (region: 'ALL' | CountryRegion): string => {
    if (region === 'ALL') return shellCopy.folkloreAllRegions;
    return region;
  };

  return (
    <section
      ref={sectionRef}
      data-testid="world-local-radio-section"
      aria-label={embeddedInPassport ? shellCopy.folkloreTitle : w.heading}
      className={embeddedInPassport ? 'apple-glass rounded-3xl p-4 sm:p-5' : 'apple-glass mt-6 rounded-3xl p-4 sm:p-6'}
    >
      {/* Header + 3-way Country Sort Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#3b6df6] to-indigo-500 text-white shadow-sm">
              <Globe className="h-4 w-4" />
            </span>
            <span>{embeddedInPassport ? shellCopy.folkloreTitle : w.heading}</span>
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {embeddedInPassport ? shellCopy.folkloreSubtitle : w.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {embeddedInPassport && onSelectCountryOverride ? (
            <CountryPickerModal
              activeCountryCode={selectedCountry}
              detectedCountryCode={detectedCountryCode}
              isManualOverride={isManualCountry}
              onSelectCountry={onSelectCountryOverride}
              compact
            />
          ) : null}
          {(
            [
              {
                mode: 'alphabetical' as const,
                label: w.sortAlphabetical,
                icon: <Globe className="h-3.5 w-3.5" />,
              },
              {
                mode: 'tourism' as const,
                label: w.sortTourism,
                icon: <Plane className="h-3.5 w-3.5" />,
              },
              {
                mode: 'population' as const,
                label: w.sortPopulation,
                icon: <Users className="h-3.5 w-3.5" />,
              },
            ] as const
          ).map((item) => {
            const active = sortMode === item.mode;
            return (
              <button
                key={item.mode}
                type="button"
                data-testid={`country-sort-${item.mode}`}
                aria-pressed={active}
                onClick={() => setSortMode(item.mode)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#3b6df6] text-white shadow-sm'
                    : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isOffline && embeddedInPassport ? (
        <div className="apple-glass-card mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 text-xs text-slate-700 dark:text-slate-200">
          <div className="flex items-center gap-2">
            <WifiOff className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
            <span>{shellCopy.folkloreOfflineHint}</span>
          </div>
          {onOpenStudio ? (
            <button
              type="button"
              onClick={onOpenStudio}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#3b6df6] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#2b5ce6]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{shellCopy.openStudioCta}</span>
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Country Search + Region Filter Pills */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            data-testid="world-country-search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={w.searchPlaceholder}
            aria-label={w.searchPlaceholder}
            className="w-full rounded-full border border-slate-300/70 bg-white/80 py-2 pl-8 pr-3 text-xs text-slate-900 outline-none focus:border-[#3b6df6] dark:border-white/15 dark:bg-slate-900/60 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {(['ALL', ...COUNTRY_REGIONS] as const).map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                data-testid={`folklore-region-${region}`}
                aria-pressed={active}
                onClick={() => setSelectedRegion(region)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                    : 'apple-glass-pill text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-800/80'
                }`}
              >
                {regionDisplayLabel(region)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ordered Country Pills */}
      <div
        data-testid="world-country-list"
        className="mt-3 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-1"
      >
        {sortedCountries.map((country) => {
          const isSelected = selectedCountry === country.code;
          const isStamped = (countryMinutes?.[country.code] ?? 0) >= EXPLORER_MIN_COUNTRY_MINUTES;
          const metrics = getCountryMetrics(country.code);
          const metricBadge =
            sortMode === 'tourism'
              ? formatTemplate(w.touristsBadgeTemplate, {
                  value: formatCompactMillions(metrics.annualTouristsMillions),
                })
              : sortMode === 'population'
                ? formatTemplate(w.populationBadgeTemplate, {
                    value: formatCompactMillions(metrics.populationMillions),
                  })
                : null;

          return (
            <button
              key={country.code}
              type="button"
              data-testid={`world-country-btn-${country.code}`}
              aria-pressed={isSelected}
              onClick={() => handleSelectCountry(country.code)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? 'bg-[#3b6df6] text-white shadow-sm'
                  : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/80'
              }`}
            >
              <span aria-hidden="true">{countryCodeToFlag(country.code)}</span>
              <span>{country.name}</span>
              {isStamped ? (
                <Check
                  aria-hidden="true"
                  className={`h-3 w-3 shrink-0 ${
                    isSelected ? 'text-white' : 'text-[#3b6df6] dark:text-sky-300'
                  }`}
                />
              ) : null}
              {metricBadge && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-medium ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-900/8 text-slate-500 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  {metricBadge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Country Local Music Showcase */}
      <div className="apple-glass-card mt-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <span aria-hidden="true">{countryCodeToFlag(selectedCountry)}</span>
                <span>
                  {formatTemplate(w.recommendedHeadingTemplate, { country: activeCountryName })}
                </span>
              </h3>
              {embeddedInPassport && isDetectedCountry ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#3b6df6] to-violet-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <MapPin className="h-3 w-3" />
                  <span>{shellCopy.folkloreDetectedBadge}</span>
                </span>
              ) : null}
              {countryMinutes ? (
                <span
                  data-testid="folklore-stamp-status"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    isSelectedCountryStamped
                      ? 'bg-[#3b6df6]/15 text-[#2563eb] dark:bg-sky-400/20 dark:text-sky-300'
                      : 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300'
                  }`}
                >
                  {isSelectedCountryStamped ? <Check className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                  <span>
                    {isSelectedCountryStamped
                      ? formatTemplate(shellCopy.folkloreStampedTemplate, {
                          minutes: selectedCountryMinutes,
                        })
                      : formatTemplate(shellCopy.folkloreProgressTemplate, {
                          minutes: selectedCountryMinutes,
                          target: EXPLORER_MIN_COUNTRY_MINUTES,
                        })}
                  </span>
                </span>
              ) : null}
            </div>
            {activeData?.guide?.editorialTagline && (
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {activeData.guide.editorialTagline}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="apple-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <Plane className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
              <span>
                {formatTemplate(w.touristsBadgeTemplate, {
                  value: formatCompactMillions(activeMetrics.annualTouristsMillions),
                })}
              </span>
            </span>
            <span className="apple-glass-pill inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
              <Users className="h-3 w-3 text-[#3b6df6] dark:text-sky-400" />
              <span>
                {formatTemplate(w.populationBadgeTemplate, {
                  value: formatCompactMillions(activeMetrics.populationMillions),
                })}
              </span>
            </span>
          </div>
        </div>

        {activeData?.guide?.signatureGenres && activeData.guide.signatureGenres.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {activeData.guide.signatureGenres.map((genre) => (
              <span
                key={genre}
                className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300"
              >
                <Music2 className="h-3 w-3" />
                <span>{genre}</span>
              </span>
            ))}
          </div>
        )}

        {loading && mergedStations.length === 0 ? (
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{w.loadingStations}</span>
          </div>
        ) : mergedStations.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {mergedStations.map((station) => {
              const isCurrent = activeStationId === station.id && isPlaying;
              const topBitrate = station.streams.reduce(
                (best, s) => Math.max(best, s.bitrateKbps ?? 0),
                0,
              );
              return (
                <div
                  key={station.id}
                  className={`flex flex-col justify-between gap-2 rounded-2xl border p-3 transition ${
                    isCurrent
                      ? 'border-[#3b6df6]/50 bg-[#3b6df6]/10 dark:border-sky-400/50 dark:bg-sky-500/15'
                      : 'border-slate-900/8 bg-white/70 dark:border-white/10 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Radio className="h-3.5 w-3.5 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                      <span className="truncate text-xs font-bold text-slate-900 dark:text-white">
                        {station.name}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {station.tags.length > 0
                        ? station.tags.slice(0, 3).join(' · ')
                        : w.localMusicBadge}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {topBitrate > 0 ? (
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {topBitrate} kbps
                      </span>
                    ) : (
                      <span className="text-[11px] font-medium text-[#3b6df6] dark:text-sky-400">
                        {w.localMusicBadge}
                      </span>
                    )}
                    <button
                      type="button"
                      data-testid={`world-local-play-${station.id}`}
                      onClick={() => onPlayStation(station)}
                      className={`inline-flex min-h-[36px] items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold transition ${
                        isCurrent
                          ? 'bg-indigo-600 text-white'
                          : 'bg-[#3b6df6] text-white hover:bg-blue-600'
                      }`}
                    >
                      <Play className="h-3 w-3" />
                      <span>{isCurrent ? w.playingBadge : w.listenButton}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">{w.noStations}</p>
        )}
      </div>
    </section>
  );
});
