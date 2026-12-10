'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { CuratedMixRecipe, SoundscapeId, Station } from '@ez2listen/core';
import {
  Command,
  Globe,
  Layers,
  Music2,
  Radio,
  Search,
  Sparkles,
  Tag,
  Wind,
  X,
} from 'lucide-react';
import type { CategoryId } from '../lib/categories';
import {
  COMMAND_PALETTE_QUICK_CHIPS,
  buildCommandPaletteResults,
  getCommandPaletteCopy,
  type CommandPaletteItem,
  type CommandPaletteQuickAction,
} from '../lib/command-palette';
import type { Locale } from '../lib/i18n/locales';

export interface WebCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  stations: readonly Station[];
  soundscapes?: readonly Station[];
  locale?: Locale;
  onExecuteCommand: (action: CommandPaletteQuickAction) => void;
  onSelectStation: (station: Station) => void;
  onSelectSoundscape: (station: Station, soundscapeId: SoundscapeId) => void;
  onSelectRecipe: (recipe: CuratedMixRecipe) => void;
  onSelectCountry: (countryCode: string) => void;
  onSelectCategory: (categoryId: CategoryId) => void;
}

function renderItemIcon(item: CommandPaletteItem): React.ReactElement {
  switch (item.kind) {
    case 'command':
      return <Sparkles className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />;
    case 'station':
      return <Radio className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />;
    case 'soundscape':
      return <Wind className="h-4 w-4 shrink-0 text-indigo-500 dark:text-indigo-300" />;
    case 'recipe':
      return <Layers className="h-4 w-4 shrink-0 text-violet-500 dark:text-violet-300" />;
    case 'country':
      return <Globe className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />;
    case 'category':
      return <Tag className="h-4 w-4 shrink-0 text-fuchsia-500 dark:text-fuchsia-300" />;
  }
}

export function WebCommandPalette({
  open,
  onClose,
  stations,
  soundscapes,
  locale = 'en',
  onExecuteCommand,
  onSelectStation,
  onSelectSoundscape,
  onSelectRecipe,
  onSelectCountry,
  onSelectCategory,
}: WebCommandPaletteProps): React.ReactElement | null {
  const copy = useMemo(() => getCommandPaletteCopy(locale), [locale]);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const results = useMemo(
    () =>
      buildCommandPaletteResults({
        query,
        stations,
        soundscapes,
        locale,
        maxResults: 18,
      }),
    [query, stations, soundscapes, locale],
  );

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (activeIndex >= results.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, results.length]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>('[data-active="true"]');
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, open]);

  if (!open) {
    return null;
  }

  const triggerItem = (item: CommandPaletteItem): void => {
    switch (item.kind) {
      case 'command':
        onExecuteCommand(item.action);
        break;
      case 'station':
        onSelectStation(item.station);
        break;
      case 'soundscape':
        onSelectSoundscape(item.station, item.soundscapeId);
        break;
      case 'recipe':
        onSelectRecipe(item.recipe);
        break;
      case 'country':
        onSelectCountry(item.country.code);
        break;
      case 'category':
        onSelectCategory(item.category.id);
        break;
    }
    onClose();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % results.length);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const target = results[activeIndex] ?? results[0];
      if (target) {
        triggerItem(target);
      }
    }
  };

  const sectionLabelFor = (kind: CommandPaletteItem['kind']): string => {
    switch (kind) {
      case 'command':
        return copy.sectionCommand;
      case 'station':
        return copy.sectionStation;
      case 'soundscape':
        return copy.sectionSoundscape;
      case 'recipe':
        return copy.sectionRecipe;
      case 'country':
        return copy.sectionCountry;
      case 'category':
        return copy.sectionGenre;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/45 p-0 backdrop-blur-sm sm:items-start sm:p-4 sm:pt-16"
      role="presentation"
      data-testid="command-palette-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.dialogAria}
        data-testid="command-palette-dialog"
        className="apple-glass flex max-h-[88vh] w-full max-w-full flex-col overflow-hidden overflow-x-hidden rounded-t-2xl pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] text-slate-900 shadow-2xl dark:text-slate-100 sm:max-h-[78vh] sm:max-w-xl sm:rounded-2xl sm:pb-0"
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2 border-b border-slate-900/10 px-3 py-3 dark:border-white/10 sm:px-4">
          <Search
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400"
          />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder={copy.placeholder}
            aria-label={copy.dialogAria}
            aria-controls="ez-command-palette-listbox"
            aria-activedescendant={results[activeIndex] ? `cmd-opt-${results[activeIndex].id}` : undefined}
            data-testid="command-palette-input"
            className="min-w-0 flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.closeAria}
            data-testid="command-palette-close"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Quick Command Chips */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-900/8 px-3 py-2 dark:border-white/8 sm:px-4">
          {COMMAND_PALETTE_QUICK_CHIPS.map((chip) => (
            <button
              key={chip.query}
              type="button"
              onClick={() => {
                setQuery(chip.query);
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              className="apple-glass-pill inline-flex min-h-[36px] items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-[#3b6df6]/40 hover:text-[#3b6df6] focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:border-sky-400/40 dark:hover:text-sky-300"
            >
              <Command className="h-3 w-3 opacity-70" aria-hidden="true" />
              <span>{chip.label}</span>
            </button>
          ))}
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          id="ez-command-palette-listbox"
          role="listbox"
          aria-label={copy.dialogAria}
          className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-2"
        >
          {results.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
              <Music2
                className="mb-2 h-7 w-7 text-slate-400 dark:text-slate-500"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                {copy.emptyTitle}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {copy.emptySubtitle}
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    id={`cmd-opt-${item.id}`}
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-active={isActive ? 'true' : 'false'}
                    data-testid={`command-palette-item-${item.kind}`}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => triggerItem(item)}
                    className={`flex min-h-[48px] w-full min-w-0 items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left transition ${
                      isActive
                        ? 'bg-[#3b6df6]/14 text-slate-950 ring-1 ring-[#3b6df6]/35 dark:bg-sky-400/18 dark:text-white dark:ring-sky-400/40'
                        : 'text-slate-800 hover:bg-slate-900/5 dark:text-slate-200 dark:hover:bg-white/6'
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900/5 dark:bg-white/8">
                        {renderItemIcon(item)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <span className="truncate text-sm font-semibold">{item.title}</span>
                          {item.badge ? (
                            <span className="shrink-0 rounded-full bg-[#3b6df6]/12 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#2563eb] dark:bg-sky-400/18 dark:text-sky-300">
                              {item.badge}
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="hidden shrink-0 rounded-md border border-slate-900/10 bg-white/60 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:border-white/10 dark:bg-slate-900/50 dark:text-slate-400 sm:inline-block">
                      {item.kind === 'command' && item.shortcutHint
                        ? item.shortcutHint
                        : sectionLabelFor(item.kind)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Keyboard Hint */}
        <div className="hidden items-center justify-between border-t border-slate-900/8 px-4 py-2 text-[11px] text-slate-500 dark:border-white/8 dark:text-slate-400 sm:flex">
          <span>{copy.footerNavHint}</span>
          <span className="font-mono text-[10px] opacity-80">Ctrl+K / ⌘K</span>
        </div>
      </div>
    </div>
  );
}
