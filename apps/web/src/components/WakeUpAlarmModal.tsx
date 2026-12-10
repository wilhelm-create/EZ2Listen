'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  SOUNDSCAPE_CONFIGS,
  WAKE_ALARM_FADE_MINUTES_OPTIONS,
  computeNextAlarmTimestamp,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSomaFmFallbackStations,
  getSoundscapeStations,
  type SoundscapeId,
  type Station,
  type WakeAlarmConfig,
  type WakeAlarmFadeMinutes,
} from '@ez2listen/core';
import {
  AlarmClock,
  Bell,
  Info,
  Play,
  Radio,
  ShieldCheck,
  Sparkles,
  Volume2,
  WifiOff,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { formatTemplate } from '../lib/i18n/locales';

export interface WakeUpAlarmRingingBannerProps {
  open: boolean;
  wakeAlarm: WakeAlarmConfig;
  activeStation: Station | null;
  fallbackActive: boolean;
  onSnooze: () => void;
  onDismiss: () => void;
}

export type AlarmRingingBannerProps = WakeUpAlarmRingingBannerProps;

export function WakeUpAlarmRingingBanner({
  open,
  wakeAlarm,
  activeStation,
  fallbackActive,
  onSnooze,
  onDismiss,
}: WakeUpAlarmRingingBannerProps): React.ReactElement | null {
  const { dict } = useI18n();

  if (!open) return null;

  const stationName = activeStation
    ? getStationDisplayName(activeStation, dict)
    : dict.categories.soundscapes[wakeAlarm.fallbackSoundscapeId]?.name ??
      wakeAlarm.fallbackSoundscapeId;

  return (
    <div
      role="region"
      aria-live="assertive"
      aria-label={dict.alarm.ringingBannerAria}
      data-testid="alarm-ringing-banner"
      className="fixed inset-x-3 top-16 z-50 mx-auto max-w-xl sm:inset-x-6 sm:top-20"
    >
      <div className="apple-glass-card overflow-x-hidden rounded-3xl border border-amber-400/45 p-4 shadow-xl dark:border-amber-300/35 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-[#3b6df6] to-indigo-500 text-white shadow-sm">
              <AlarmClock className="h-5 w-5 animate-pulse motion-reduce:animate-none" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:text-base">
                  {dict.alarm.ringingTitle}
                </h2>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-xs font-bold text-amber-800 dark:bg-amber-400/20 dark:text-amber-200">
                  {wakeAlarm.timeHHMM}
                </span>
              </div>
              <p className="mt-0.5 truncate text-xs text-slate-600 dark:text-slate-300">
                {formatTemplate(dict.alarm.ringingStationSubtitle, {
                  station: stationName,
                })}
              </p>
              {fallbackActive ? (
                <span
                  data-testid="alarm-fallback-active-badge"
                  className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300"
                >
                  <WifiOff className="h-3 w-3 shrink-0" />
                  <span>{dict.alarm.ringingFallbackActiveBadge}</span>
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            onClick={onSnooze}
            data-testid="alarm-snooze-button"
            className="apple-glass-pill inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-white motion-reduce:transition-none dark:text-slate-100 dark:hover:bg-slate-800"
          >
            <Bell className="h-4 w-4 text-[#3b6df6] dark:text-sky-400" />
            <span>
              {formatTemplate(dict.alarm.snoozeButtonTemplate, {
                minutes: wakeAlarm.snoozeMinutes,
              })}
            </span>
          </button>

          <button
            type="button"
            onClick={onDismiss}
            data-testid="alarm-dismiss-button"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#3b6df6] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] motion-reduce:transition-none"
          >
            <Sparkles className="h-4 w-4" />
            <span>{dict.alarm.dismissAwakeButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export const AlarmRingingBanner = WakeUpAlarmRingingBanner;

export interface WakeUpAlarmModalProps {
  open: boolean;
  onClose: () => void;
  wakeAlarm: WakeAlarmConfig;
  stations: readonly Station[];
  alarmSnoozedUntilMs: number | null;
  lobbySafeLocked?: boolean;
  nowMs?: number;
  onUpdateWakeAlarm: (patch: Partial<WakeAlarmConfig>) => void;
  onTestFade: () => void;
}

export type AlarmModalProps = WakeUpAlarmModalProps;

export function WakeUpAlarmModal({
  open,
  onClose,
  wakeAlarm,
  stations,
  alarmSnoozedUntilMs,
  lobbySafeLocked = false,
  nowMs: externalNowMs,
  onUpdateWakeAlarm,
  onTestFade,
}: WakeUpAlarmModalProps): React.ReactElement | null {
  const { dict } = useI18n();
  const [internalNowMs, setInternalNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!open || externalNowMs !== undefined) return;
    setInternalNowMs(Date.now());
    const intervalId = window.setInterval(() => {
      setInternalNowMs(Date.now());
    }, 15_000);
    return () => window.clearInterval(intervalId);
  }, [open, externalNowMs]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const soundscapeStations = useMemo(() => getSoundscapeStations(), []);

  const radioStations = useMemo(() => {
    if (lobbySafeLocked) return [];
    const merged = [
      ...getRadioParadiseStations(),
      ...getCuratedZeroAdStations(),
      ...getSomaFmFallbackStations(),
      ...stations,
    ];
    const seen = new Set<string>();
    const unique: Station[] = [];
    for (const station of merged) {
      if (station.providerId === 'soundscape') continue;
      if (seen.has(station.id)) continue;
      seen.add(station.id);
      unique.push(station);
    }
    return unique;
  }, [stations, lobbySafeLocked]);

  if (!open) return null;

  const effectiveNowMs = externalNowMs ?? internalNowMs;

  const weekdayOptions: readonly {
    day: number;
    shortLabel: string;
    ariaLabel: string;
  }[] = [
    { day: 1, shortLabel: dict.alarm.dayMon, ariaLabel: dict.alarm.dayMonAria },
    { day: 2, shortLabel: dict.alarm.dayTue, ariaLabel: dict.alarm.dayTueAria },
    { day: 3, shortLabel: dict.alarm.dayWed, ariaLabel: dict.alarm.dayWedAria },
    { day: 4, shortLabel: dict.alarm.dayThu, ariaLabel: dict.alarm.dayThuAria },
    { day: 5, shortLabel: dict.alarm.dayFri, ariaLabel: dict.alarm.dayFriAria },
    { day: 6, shortLabel: dict.alarm.daySat, ariaLabel: dict.alarm.daySatAria },
    { day: 0, shortLabel: dict.alarm.daySun, ariaLabel: dict.alarm.daySunAria },
  ];

  const handleToggleWeekday = (day: number): void => {
    const exists = wakeAlarm.daysOfWeek.includes(day);
    const nextDays = exists
      ? wakeAlarm.daysOfWeek.filter((d) => d !== day)
      : [...wakeAlarm.daysOfWeek, day].sort((a, b) => a - b);
    onUpdateWakeAlarm({ daysOfWeek: nextDays });
  };

  let nextAlarmPreviewText: string;
  if (alarmSnoozedUntilMs !== null && alarmSnoozedUntilMs > effectiveNowMs) {
    const snoozeRemainingMins = Math.max(
      1,
      Math.ceil((alarmSnoozedUntilMs - effectiveNowMs) / 60_000),
    );
    nextAlarmPreviewText = formatTemplate(dict.alarm.snoozedStatusTemplate, {
      minutes: snoozeRemainingMins,
    });
  } else if (wakeAlarm.enabled) {
    const nextTimestamp = computeNextAlarmTimestamp(wakeAlarm, effectiveNowMs);
    if (nextTimestamp !== null) {
      const totalMinutes = Math.max(1, Math.ceil((nextTimestamp - effectiveNowMs) / 60_000));
      const hours = Math.floor(totalMinutes / 60);
      const minutes = totalMinutes % 60;
      nextAlarmPreviewText =
        hours > 0
          ? formatTemplate(dict.alarm.nextAlarmInHoursMinutes, {
              hours,
              minutes,
              time: wakeAlarm.timeHHMM,
            })
          : formatTemplate(dict.alarm.nextAlarmInMinutes, {
              minutes: totalMinutes,
              time: wakeAlarm.timeHHMM,
            });
    } else {
      nextAlarmPreviewText = dict.alarm.nextAlarmDisabled;
    }
  } else {
    nextAlarmPreviewText = dict.alarm.nextAlarmDisabled;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/25 p-0 backdrop-blur-sm dark:bg-slate-950/65 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={dict.alarm.dialogAria}
      data-testid="alarm-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        data-testid="alarm-modal-card"
        className="apple-glass-card max-h-[92vh] w-full max-w-lg overflow-x-hidden overflow-y-auto rounded-t-3xl p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:rounded-3xl sm:p-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 via-[#3b6df6] to-indigo-500 text-white shadow-sm">
                <AlarmClock className="h-4 w-4" />
              </span>
              <h2 className="text-base font-bold tracking-tight text-slate-900 dark:text-white sm:text-lg">
                {dict.alarm.title}
              </h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {dict.alarm.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={dict.alarm.closeAria}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-900/5 hover:text-slate-900 motion-reduce:transition-none dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 0-MB Offline Fallback Indicator Badge & Next Alarm Countdown Preview */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-900/10 bg-white/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-900/60">
          <span
            data-testid="alarm-offline-fallback-badge"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3b6df6]/12 px-2.5 py-1 text-[11px] font-semibold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300"
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            <span>{dict.alarm.fallbackBadge}</span>
          </span>

          <p
            role="status"
            data-testid="alarm-next-preview"
            className="text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            {nextAlarmPreviewText}
          </p>
        </div>

        {/* Enable Toggle */}
        <div className="mt-3.5 rounded-2xl border border-slate-900/10 bg-white/65 p-3 dark:border-white/10 dark:bg-slate-900/55">
          <button
            type="button"
            role="switch"
            aria-checked={wakeAlarm.enabled}
            data-testid="alarm-enable-switch"
            onClick={() => onUpdateWakeAlarm({ enabled: !wakeAlarm.enabled })}
            className="flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-2 py-1 text-left transition hover:bg-slate-900/5 motion-reduce:transition-none dark:hover:bg-white/5"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                {dict.alarm.enableLabel}
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition motion-reduce:transition-none ${
                wakeAlarm.enabled
                  ? 'bg-[#3b6df6] dark:bg-sky-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform motion-reduce:transition-none ${
                  wakeAlarm.enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {/* Prominent PWA / Browser-Keep-Open Callout */}
          <div
            data-testid="alarm-pwa-keep-open-callout"
            className="mt-2 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-[11px] leading-snug text-amber-900 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-200"
          >
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
            <span>{dict.alarm.enableHint}</span>
          </div>
        </div>

        {/* Time Picker & Weekday Selector */}
        <div className="mt-3.5 space-y-3 rounded-2xl border border-slate-900/10 bg-white/65 p-3.5 dark:border-white/10 dark:bg-slate-900/55">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="alarm-time-input"
              className="text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              {dict.alarm.timeLabel}
            </label>
            <input
              id="alarm-time-input"
              type="time"
              data-testid="alarm-time-input"
              value={wakeAlarm.timeHHMM}
              onChange={(event) => {
                if (event.target.value) {
                  onUpdateWakeAlarm({ timeHHMM: event.target.value });
                }
              }}
              className="min-h-[44px] rounded-2xl border border-slate-900/10 bg-white px-3.5 font-mono text-lg font-bold text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-white"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                {dict.alarm.daysLabel}
              </span>
              {wakeAlarm.daysOfWeek.length === 0 ? (
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {dict.alarm.daysHintDaily}
                </span>
              ) : null}
            </div>

            <div
              role="group"
              aria-label={dict.alarm.daysLabel}
              className="mt-2 grid grid-cols-7 gap-1.5"
            >
              {weekdayOptions.map((item) => {
                const isSelected = wakeAlarm.daysOfWeek.includes(item.day);
                return (
                  <button
                    key={item.day}
                    type="button"
                    aria-label={item.ariaLabel}
                    aria-pressed={isSelected}
                    data-testid={`alarm-day-pill-${item.day}`}
                    onClick={() => handleToggleWeekday(item.day)}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-xl text-xs font-bold transition motion-reduce:transition-none ${
                      isSelected
                        ? 'bg-[#3b6df6] text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
                        : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Station / Soundscape Selector + 0-MB Fallback Selector */}
        <div className="mt-3.5 space-y-3 rounded-2xl border border-slate-900/10 bg-white/65 p-3.5 dark:border-white/10 dark:bg-slate-900/55">
          <div>
            <label
              htmlFor="alarm-station-select"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <Radio className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.alarm.stationLabel}</span>
            </label>
            <select
              id="alarm-station-select"
              data-testid="alarm-station-select"
              value={
                lobbySafeLocked && !wakeAlarm.stationId.startsWith('soundscape:')
                  ? `soundscape:${wakeAlarm.fallbackSoundscapeId}`
                  : wakeAlarm.stationId
              }
              onChange={(event) => onUpdateWakeAlarm({ stationId: event.target.value })}
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-slate-900/10 bg-white px-3 text-xs font-medium text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
            >
              {radioStations.length > 0 ? (
                <optgroup label={dict.alarm.stationGroupRadio}>
                  {radioStations.map((station) => (
                    <option key={station.id} value={station.id}>
                      {getStationDisplayName(station, dict)}
                    </option>
                  ))}
                </optgroup>
              ) : null}
              <optgroup label={dict.alarm.stationGroupSoundscapes}>
                {soundscapeStations.map((station) => (
                  <option key={station.id} value={station.id}>
                    {getStationDisplayName(station, dict)}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label
              htmlFor="alarm-fallback-select"
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
            >
              <WifiOff className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
              <span>{dict.alarm.fallbackLabel}</span>
            </label>
            <select
              id="alarm-fallback-select"
              data-testid="alarm-fallback-select"
              value={wakeAlarm.fallbackSoundscapeId}
              onChange={(event) =>
                onUpdateWakeAlarm({
                  fallbackSoundscapeId: event.target.value as SoundscapeId,
                })
              }
              className="mt-1.5 min-h-[44px] w-full rounded-2xl border border-slate-900/10 bg-white px-3 text-xs font-medium text-slate-900 focus:outline-2 focus:outline-[#3b6df6] dark:border-white/10 dark:bg-slate-900 dark:text-slate-100 sm:text-sm"
            >
              {SOUNDSCAPE_CONFIGS.map((cfg) => (
                <option key={cfg.id} value={cfg.id}>
                  {dict.categories.soundscapes[cfg.id]?.name ?? cfg.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fade-In Duration Pills & Target Volume Slider */}
        <div className="mt-3.5 space-y-3 rounded-2xl border border-slate-900/10 bg-white/65 p-3.5 dark:border-white/10 dark:bg-slate-900/55">
          <div>
            <span className="block text-xs font-semibold text-slate-800 dark:text-slate-100">
              {dict.alarm.fadeDurationLabel}
            </span>
            <div
              role="group"
              aria-label={dict.alarm.fadeDurationLabel}
              className="mt-2 grid grid-cols-5 gap-1.5 sm:gap-2"
            >
              {WAKE_ALARM_FADE_MINUTES_OPTIONS.map((mins: WakeAlarmFadeMinutes) => {
                const isSelected = wakeAlarm.fadeInMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    aria-pressed={isSelected}
                    data-testid={`alarm-fade-pill-${mins}`}
                    onClick={() => onUpdateWakeAlarm({ fadeInMinutes: mins })}
                    className={`inline-flex min-h-[44px] items-center justify-center rounded-xl px-2 text-xs font-bold transition motion-reduce:transition-none sm:px-3 ${
                      isSelected
                        ? 'bg-[#3b6df6] text-white shadow-xs dark:bg-sky-500 dark:text-slate-950'
                        : 'border border-slate-900/10 bg-white/80 text-slate-700 hover:bg-white dark:border-white/10 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800'
                    }`}
                  >
                    {formatTemplate(dict.alarm.fadeMinutesOption, { minutes: mins })}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="alarm-volume-slider"
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#3b6df6] dark:text-sky-400" />
                <span>{dict.alarm.targetVolumeLabel}</span>
              </label>
              <span className="rounded-full bg-[#3b6df6]/10 px-2.5 py-0.5 font-mono text-xs font-bold text-[#3b6df6] dark:bg-sky-400/15 dark:text-sky-300">
                {formatTemplate(dict.alarm.targetVolumeValue, {
                  volume: wakeAlarm.targetVolume,
                })}
              </span>
            </div>
            <input
              id="alarm-volume-slider"
              type="range"
              min={0}
              max={100}
              step={1}
              data-testid="alarm-volume-slider"
              value={wakeAlarm.targetVolume}
              aria-label={dict.alarm.targetVolumeLabel}
              onChange={(event) =>
                onUpdateWakeAlarm({ targetVolume: Number(event.target.value) })
              }
              className="mt-1 h-2 min-h-[44px] w-full cursor-pointer accent-[#3b6df6]"
            />
          </div>
        </div>

        {/* Footer Action: Test Fade */}
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={onTestFade}
            data-testid="alarm-test-fade-button"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#3b6df6] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#2b5ce6] motion-reduce:transition-none sm:text-sm"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>{dict.alarm.testFadeButton}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export const AlarmModal = WakeUpAlarmModal;
