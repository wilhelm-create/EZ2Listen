'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Check, ChevronDown, Compass, Globe, Search, X } from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate, getLocalizedCountryName } from '../lib/i18n/locales';
import {
  COUNTRY_OPTIONS,
  COUNTRY_REGIONS,
  countryCodeToFlag,
  getCountryName,
  type CountryRegion,
} from '../lib/countries';

export interface CountryPickerModalProps {
  activeCountryCode: string;
  detectedCountryCode: string | null;
  isManualOverride: boolean;
  onSelectCountry: (countryCode: string | null) => void; // null = Auto-detect
  compact?: boolean;
}

export function CountryPickerModal({
  activeCountryCode,
  detectedCountryCode,
  isManualOverride,
  onSelectCountry,
  compact = false,
}: CountryPickerModalProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState('');
  const [activeRegion, setActiveRegion] = useState<CountryRegion | 'ALL'>('ALL');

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

  const activeFlag = countryCodeToFlag(activeCountryCode);
  const activeName = getLocalizedCountryName(
    activeCountryCode,
    locale,
    getCountryName(activeCountryCode),
  );
  const detectedFlag = detectedCountryCode ? countryCodeToFlag(detectedCountryCode) : '';
  const detectedName = detectedCountryCode
    ? getLocalizedCountryName(
        detectedCountryCode,
        locale,
        getCountryName(detectedCountryCode),
      )
    : null;

  const localizedCountries = useMemo(
    () =>
      COUNTRY_OPTIONS.map((option) => ({
        ...option,
        localizedName: getLocalizedCountryName(option.code, locale, option.name),
      })),
    [locale],
  );

  const visibleCountries = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return localizedCountries.filter((option) => {
      if (q) {
        return (
          option.localizedName.toLowerCase().includes(q) ||
          option.name.toLowerCase().includes(q) ||
          option.code.toLowerCase().includes(q)
        );
      }
      if (activeRegion !== 'ALL' && option.region !== activeRegion) {
        return false;
      }
      return true;
    });
  }, [localizedCountries, filterText, activeRegion]);

  const handleClose = (): void => {
    setOpen(false);
  };

  const handlePickCountry = (code: string | null): void => {
    onSelectCountry(code);
    setOpen(false);
    setFilterText('');
  };

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={dict.countryPicker.triggerAria}
        onClick={() => setOpen(true)}
        className={`apple-glass-pill inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-slate-700 transition hover:bg-white focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/90 ${
          compact ? 'min-h-10 px-3 py-1.5 sm:min-h-0' : 'min-h-10 px-3.5 py-2 sm:min-h-0'
        }`}
      >
        <span aria-hidden="true">{activeFlag}</span>
        <span className="max-w-[9rem] truncate">{activeName}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400 dark:text-slate-400" />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={dict.countryPicker.modalTitle}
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
              <div className="flex items-center gap-2.5">
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm"
                  style={{ background: 'linear-gradient(135deg, #3B82F6, #6366F1)' }}
                >
                  <Globe className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
                    {dict.countryPicker.modalTitle}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {dict.countryPicker.modalSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label={dict.countryPicker.closeAria}
                className="apple-glass-pill rounded-full p-2 text-slate-500 transition hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Auto-detect + Search + Region Filter Tabs */}
            <div className="space-y-3 border-b border-slate-900/8 px-5 py-3.5 dark:border-white/10">
              <button
                type="button"
                onClick={() => handlePickCountry(null)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  !isManualOverride
                    ? 'bg-[#3b6df6]/12 text-[#2563eb] ring-1 ring-[#3b6df6]/40 dark:bg-sky-400/15 dark:text-sky-300 dark:ring-sky-400/40'
                    : 'apple-glass-pill text-slate-700 hover:bg-white dark:text-slate-200 dark:hover:bg-slate-800/90'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Compass className="h-4 w-4 shrink-0" />
                  <span>
                    {detectedName
                      ? formatTemplate(dict.countryPicker.autoDetectWithCountry, {
                          flag: detectedFlag,
                          country: detectedName,
                        })
                      : dict.countryPicker.autoDetect}
                  </span>
                </span>
                {!isManualOverride ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#3b6df6] px-2 py-0.5 text-[10px] font-bold text-white dark:bg-sky-400 dark:text-slate-950">
                    <Check className="h-3 w-3" />
                    {dict.common.activeBadge}
                  </span>
                ) : null}
              </button>

              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={filterText}
                  onChange={(event) => setFilterText(event.target.value)}
                  placeholder={dict.countryPicker.searchPlaceholder}
                  aria-label={dict.countryPicker.searchAria}
                  autoFocus
                  className="w-full rounded-2xl border border-slate-900/10 bg-white/85 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#3b6df6] focus:outline-none dark:border-white/12 dark:bg-slate-900/75 dark:text-slate-100 dark:focus:border-sky-400"
                />
                {filterText ? (
                  <button
                    type="button"
                    onClick={() => setFilterText('')}
                    aria-label={dict.countryPicker.clearFilterAria}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-slate-900/5 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>

              {!filterText.trim() ? (
                <div
                  role="tablist"
                  aria-label={dict.countryPicker.regionsAria}
                  className="flex items-center gap-1.5 overflow-x-auto pb-0.5"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeRegion === 'ALL'}
                    onClick={() => setActiveRegion('ALL')}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      activeRegion === 'ALL'
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                        : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                    }`}
                  >
                    {dict.countryPicker.allRegions}
                  </button>
                  {COUNTRY_REGIONS.map((region) => {
                    const isSelected = activeRegion === region;
                    return (
                      <button
                        key={region}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveRegion(region)}
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isSelected
                            ? 'bg-slate-900 text-white shadow-sm dark:bg-sky-500 dark:text-slate-950'
                            : 'bg-slate-900/5 text-slate-600 hover:bg-slate-900/10 hover:text-slate-900 dark:bg-white/10 dark:text-slate-300 dark:hover:bg-white/15 dark:hover:text-white'
                        }`}
                      >
                        {dict.countryPicker.regions[region]}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {/* Country Grid */}
            <div className="flex-1 overflow-y-auto p-5">
              {visibleCountries.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    {dict.countryPicker.noCountryMatchesPrefix} &ldquo;{filterText}&rdquo;
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {dict.countryPicker.noCountryMatchesHint}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {visibleCountries.map((option) => {
                    const isSelected =
                      activeCountryCode.toUpperCase() === option.code.toUpperCase();
                    return (
                      <button
                        key={option.code}
                        type="button"
                        onClick={() => handlePickCountry(option.code)}
                        className={`apple-glass-card group flex items-center justify-between gap-2 rounded-2xl p-3 text-left transition duration-150 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                          isSelected
                            ? 'ring-2 ring-[#3b6df6] dark:ring-sky-400'
                            : ''
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="shrink-0 text-lg leading-none" aria-hidden="true">
                            {countryCodeToFlag(option.code)}
                          </span>
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {option.localizedName}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-full bg-slate-900/6 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">
                          {option.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
