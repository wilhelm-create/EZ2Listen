'use client';

import React, { useEffect, useRef } from 'react';
import type { PassportShowcaseBadgeId } from '@ez2listen/core';
import {
  AlarmClock,
  Clock,
  Command,
  Globe,
  Layers,
  Moon,
  PictureInPicture2,
  Plane,
  Sliders,
  SunMoon,
  Timer,
  X,
} from 'lucide-react';
import { getCommandPaletteCopy } from '../lib/command-palette';
import { useI18n } from '../lib/i18n/context';
import { formatTemplate } from '../lib/i18n/locales';
import { getShellUiCopy } from '../lib/i18n/shell-ui-copy';
import { useOfflinePacksCopy } from '../lib/offline-packs-copy';
import { LanguageSwitcher } from './LanguageSwitcher';
import { PassportBadgeShield } from './PassportBadgeShield';
import { ThemeToggle } from './ThemeToggle';
import { getWorldMapCopy } from './WorldRadioMapModal';

export interface ShellToolsSheetProps {
  open: boolean;
  onClose: () => void;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
  sleepTimerMinutes: number | null;
  sleepDurations: readonly (number | null)[];
  sleepCountdownNode?: React.ReactNode;
  onSetSleepTimer: (minutes: number | null) => void;
  activeMixCount?: number;
  dspActive?: boolean;
  downloadedPacksCount: number;
  onOpenMix: () => void;
  onOpenEq: () => void;
  onOpenTravelPacks: () => void;
  pomodoroIsActive: boolean;
  pomodoroCountdownNode?: React.ReactNode;
  onOpenPomodoro: () => void;
  wakeAlarmTimeHHMM: string;
  wakeAlarmEnabledOrSnoozed: boolean;
  wakeAlarmRinging: boolean;
  onOpenAlarm: () => void;
  circadianEnabled: boolean;
  activeCircadianSlotLabel: string | null;
  onOpenCircadian: () => void;
  onOpenBedside: () => void;
  recentlyPlayedCount: number;
  onOpenRecentlyPlayed: () => void;
  activeHeaderShieldId: PassportShowcaseBadgeId;
  activeHeaderShieldTitle: string;
  passportLevel: number;
  onOpenPassport: () => void;
  pipActive: boolean;
  onOpenCommandPalette: () => void;
  onTogglePip: () => void;
  onOpenWorldMap: () => void;
}

export function ShellToolsSheet({
  open,
  onClose,
  triggerRef,
  sleepTimerMinutes,
  sleepDurations,
  sleepCountdownNode,
  onSetSleepTimer,
  activeMixCount = 0,
  dspActive = false,
  downloadedPacksCount,
  onOpenMix,
  onOpenEq,
  onOpenTravelPacks,
  pomodoroIsActive,
  pomodoroCountdownNode,
  onOpenPomodoro,
  wakeAlarmTimeHHMM,
  wakeAlarmEnabledOrSnoozed,
  wakeAlarmRinging,
  onOpenAlarm,
  circadianEnabled,
  activeCircadianSlotLabel,
  onOpenCircadian,
  onOpenBedside,
  recentlyPlayedCount,
  onOpenRecentlyPlayed,
  activeHeaderShieldId,
  activeHeaderShieldTitle,
  passportLevel,
  onOpenPassport,
  pipActive,
  onOpenCommandPalette,
  onTogglePip,
  onOpenWorldMap,
}: ShellToolsSheetProps): React.ReactElement {
  const { locale, dict } = useI18n();
  const offlineCopy = useOfflinePacksCopy();
  const copy = getShellUiCopy(locale);
  const commandPaletteCopy = getCommandPaletteCopy(locale);
  const worldMapCopy = getWorldMapCopy(locale);

  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      wasOpenRef.current = true;
      closeButtonRef.current?.focus();
    } else if (!open && wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerRef?.current?.focus();
    }
  }, [open, triggerRef]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handleTileAction = (action: () => void): void => {
    onClose();
    action();
  };

  return (
    <div
      className={open ? 'fixed inset-0 z-[60]' : 'hidden'}
      data-testid="tools-sheet-root"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onClose}
        data-testid="tools-sheet-backdrop"
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs sm:bg-transparent sm:backdrop-blur-none dark:bg-slate-950/60 dark:sm:bg-transparent"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={copy.toolsDialogAria}
        data-testid="tools-sheet-dialog"
        className="apple-glass fixed inset-x-0 bottom-0 z-[60] flex max-h-[85dvh] flex-col overflow-y-auto rounded-t-3xl p-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] shadow-2xl sm:inset-x-auto sm:bottom-auto sm:right-4 sm:top-16 sm:w-[400px] sm:max-h-[80vh] sm:rounded-3xl sm:p-5"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-2.5 h-1 w-10 shrink-0 rounded-full bg-slate-400/45 sm:hidden dark:bg-white/25"
        />

        <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-900/8 pb-3 dark:border-white/10">
          <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white">
            {copy.toolsDialogTitle}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={copy.closeToolsAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Section 1: Playback */}
          <section aria-label={copy.sectionPlayback} className="space-y-2.5">
            <h3 className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {copy.sectionPlayback}
            </h3>

            {/* Sleep Timer native select (parent element has NO hidden class) */}
            <div className="flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2 shadow-xs dark:border-white/10 dark:bg-slate-900/55">
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                <select
                  aria-label={dict.player.sleepTimerAria}
                  value={sleepTimerMinutes ?? ''}
                  onChange={(event) => {
                    const raw = event.target.value;
                    onSetSleepTimer(raw ? Number(raw) : null);
                  }}
                  className="min-w-0 flex-1 cursor-pointer bg-transparent text-xs font-semibold text-slate-800 focus:outline-none dark:text-slate-100"
                >
                  {sleepDurations.map((minutes) => {
                    const label =
                      minutes === null
                        ? dict.player.sleepOff
                        : formatTemplate(dict.player.sleepMinutesTemplate, { minutes });
                    return (
                      <option
                        key={minutes ?? 'off'}
                        value={minutes ?? ''}
                        className="bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                      >
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>
              {sleepCountdownNode}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTileAction(onOpenMix)}
                aria-label={copy.mixerAria}
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  activeMixCount > 0
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Layers className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{copy.mixerLabel}</span>
                </span>
                {activeMixCount > 0 ? (
                  <span className="shrink-0 rounded-full bg-[#3b6df6] px-1.5 py-0.5 text-[10px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
                    {activeMixCount}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenEq)}
                aria-label={dict.player.openEqualizerAria}
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  dspActive
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Sliders className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{copy.equalizerLabel}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenTravelPacks)}
                aria-label={offlineCopy.headerButtonAria}
                className="apple-glass-card col-span-2 inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Plane className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{offlineCopy.headerButtonLabel}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#3b6df6]/12 px-2 py-0.5 text-[11px] font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                  {downloadedPacksCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onTogglePip)}
                aria-label={commandPaletteCopy.pipTriggerAria}
                title={commandPaletteCopy.pipTriggerAria}
                aria-pressed={pipActive}
                data-testid="open-pip-button"
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  pipActive
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <PictureInPicture2 className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">
                    {pipActive ? commandPaletteCopy.pipActiveLabel : commandPaletteCopy.pipTriggerLabel}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenCommandPalette)}
                aria-label={commandPaletteCopy.triggerAria}
                title={commandPaletteCopy.triggerAria}
                data-testid="open-command-palette-button"
                className="apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Command className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{commandPaletteCopy.triggerLabel}</span>
                </span>
                <kbd className="hidden shrink-0 rounded bg-slate-900/8 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 sm:inline dark:bg-white/10 dark:text-slate-300">
                  Ctrl+K
                </kbd>
              </button>
            </div>
          </section>

          {/* Section 2: Routines */}
          <section aria-label={copy.sectionRoutines} className="space-y-2.5">
            <h3 className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {copy.sectionRoutines}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTileAction(onOpenPomodoro)}
                aria-label={
                  pomodoroIsActive ? dict.pomodoro.activePillAria : dict.pomodoro.triggerAria
                }
                title={
                  pomodoroIsActive ? dict.pomodoro.activePillAria : dict.pomodoro.triggerAria
                }
                data-testid="open-pomodoro-button"
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  pomodoroIsActive
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Timer className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{dict.pomodoro.triggerLabel}</span>
                </span>
                {pomodoroIsActive ? (
                  <span className="shrink-0 rounded-full bg-[#3b6df6] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
                    {pomodoroCountdownNode}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenAlarm)}
                aria-label={
                  wakeAlarmEnabledOrSnoozed
                    ? formatTemplate(dict.alarm.activePillAria, { time: wakeAlarmTimeHHMM })
                    : dict.alarm.triggerAria
                }
                title={
                  wakeAlarmEnabledOrSnoozed
                    ? formatTemplate(dict.alarm.activePillAria, { time: wakeAlarmTimeHHMM })
                    : dict.alarm.triggerAria
                }
                data-testid="open-alarm-button"
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  wakeAlarmEnabledOrSnoozed || wakeAlarmRinging
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <AlarmClock className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{dict.alarm.triggerLabel}</span>
                </span>
                {wakeAlarmEnabledOrSnoozed ? (
                  <span className="shrink-0 rounded-full bg-[#3b6df6] px-1.5 py-0.5 font-mono text-[11px] font-bold text-white dark:bg-sky-500 dark:text-slate-950">
                    {wakeAlarmTimeHHMM}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenCircadian)}
                aria-label={
                  circadianEnabled && activeCircadianSlotLabel
                    ? formatTemplate(dict.circadian.activePillAria, {
                        slot: activeCircadianSlotLabel,
                      })
                    : dict.circadian.triggerAria
                }
                title={
                  circadianEnabled && activeCircadianSlotLabel
                    ? formatTemplate(dict.circadian.activePillAria, {
                        slot: activeCircadianSlotLabel,
                      })
                    : dict.circadian.triggerAria
                }
                data-testid="open-circadian-button"
                className={`apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-[#3b6df6] ${
                  circadianEnabled
                    ? 'border-[#3b6df6]/40 bg-[#3b6df6]/12 text-[#3b6df6] hover:bg-[#3b6df6]/20 dark:border-sky-400/40 dark:bg-sky-400/15 dark:text-sky-300'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <SunMoon className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{dict.circadian.triggerLabel}</span>
                </span>
                {circadianEnabled && activeCircadianSlotLabel ? (
                  <span
                    data-testid="circadian-active-pill-badge"
                    className="shrink-0 rounded-full bg-[#3b6df6] px-1.5 py-0.5 text-[11px] font-bold text-white dark:bg-sky-500 dark:text-slate-950"
                  >
                    {activeCircadianSlotLabel}
                  </span>
                ) : null}
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenBedside)}
                aria-label={dict.bedside.triggerAria}
                title={dict.bedside.triggerAria}
                data-testid="open-bedside-button"
                className="apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Moon className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{dict.bedside.triggerLabel}</span>
                </span>
              </button>
            </div>
          </section>

          {/* Section 3: Library */}
          <section aria-label={copy.sectionLibrary} className="space-y-2.5">
            <h3 className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {copy.sectionLibrary}
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTileAction(onOpenRecentlyPlayed)}
                aria-label={dict.likedDrawer.tabRecent}
                data-testid="open-recently-played-button"
                className="apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{dict.likedDrawer.tabRecent}</span>
                </span>
                <span className="shrink-0 rounded-full bg-slate-900/6 px-1.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">
                  {recentlyPlayedCount}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenPassport)}
                aria-label={dict.passportModal.triggerAria}
                title={`${dict.passportModal.triggerAria} · ${activeHeaderShieldTitle}`}
                data-testid="open-passport-button"
                className="apple-glass-card inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <PassportBadgeShield badgeId={activeHeaderShieldId} size="sm" />
                  <span className="truncate">{activeHeaderShieldTitle}</span>
                </span>
                <span className="shrink-0 rounded-full bg-[#3b6df6]/12 px-1.5 py-0.5 text-[10px] font-bold text-[#2563eb] dark:bg-sky-400/15 dark:text-sky-300">
                  Lv.{passportLevel}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleTileAction(onOpenWorldMap)}
                aria-label={worldMapCopy.title}
                title={worldMapCopy.title}
                data-testid="open-world-map-button"
                className="apple-glass-card col-span-2 inline-flex min-h-[44px] w-full items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:bg-white hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-[#3b6df6] dark:text-slate-200 dark:hover:bg-slate-800/80 dark:hover:text-white"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Globe className="h-4 w-4 shrink-0 text-[#3b6df6] dark:text-sky-400" />
                  <span className="truncate">{worldMapCopy.title}</span>
                </span>
              </button>
            </div>
          </section>

          {/* Section 4: Preferences */}
          <section aria-label={copy.sectionPreferences} className="space-y-2.5">
            <h3 className="px-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {copy.sectionPreferences}
            </h3>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 shadow-xs dark:border-white/10 dark:bg-slate-900/55">
              <div className="flex min-w-0 items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {dict.common.languageLabel}
                </span>
                <LanguageSwitcher pagePath="" placement="up" align="left" />
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {copy.appearanceLabel}
                </span>
                <ThemeToggle />
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
