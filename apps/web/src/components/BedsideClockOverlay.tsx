'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NowPlayingTrack, Station, WakeAlarmConfig } from '@ez2listen/core';
import {
  AlarmClock,
  Clock,
  Moon,
  Palette,
  Pause,
  Play,
  Radio,
  Sun,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/i18n/context';
import { getStationDisplayName } from '../lib/i18n/display';
import { formatTemplate } from '../lib/i18n/locales';
import type { SoundscapeMixLayer } from '../lib/web-audio-engine';

export type BedsideThemeId = 'amber' | 'red' | 'white';
export type BedsideClockFormat = '24h' | '12h';

export interface BedsideThemeStyle {
  id: BedsideThemeId;
  hex: string;
  softBg: string;
  activeBg: string;
  border: string;
  activeBorder: string;
  mutedOpacity: number;
}

export const BEDSIDE_THEME_ORDER: readonly BedsideThemeId[] = ['amber', 'red', 'white'] as const;

export const BEDSIDE_THEMES: Readonly<Record<BedsideThemeId, BedsideThemeStyle>> = {
  amber: {
    id: 'amber',
    hex: '#f59e0b',
    softBg: 'rgba(245, 158, 11, 0.08)',
    activeBg: 'rgba(245, 158, 11, 0.18)',
    border: 'rgba(245, 158, 11, 0.28)',
    activeBorder: 'rgba(245, 158, 11, 0.65)',
    mutedOpacity: 0.72,
  },
  red: {
    id: 'red',
    hex: '#ef4444',
    softBg: 'rgba(239, 68, 68, 0.08)',
    activeBg: 'rgba(239, 68, 68, 0.18)',
    border: 'rgba(239, 68, 68, 0.28)',
    activeBorder: 'rgba(239, 68, 68, 0.65)',
    mutedOpacity: 0.72,
  },
  white: {
    id: 'white',
    hex: '#cbd5e1',
    softBg: 'rgba(203, 213, 225, 0.08)',
    activeBg: 'rgba(203, 213, 225, 0.18)',
    border: 'rgba(203, 213, 225, 0.26)',
    activeBorder: 'rgba(203, 213, 225, 0.6)',
    mutedOpacity: 0.72,
  },
} as const;

export const BEDSIDE_THEME_STORAGE_KEY = 'ez2listen-bedside-theme';
export const BEDSIDE_BRIGHTNESS_STORAGE_KEY = 'ez2listen-bedside-brightness';
export const BEDSIDE_CLOCK_FORMAT_STORAGE_KEY = 'ez2listen-bedside-clock-format';
export const MIN_BEDSIDE_BRIGHTNESS = 25;
export const MAX_BEDSIDE_BRIGHTNESS = 100;
export const DEFAULT_BEDSIDE_BRIGHTNESS = 85;
export const BEDSIDE_DRIFT_INTERVAL_MS = 60_000;

const BEDSIDE_DRIFT_OFFSETS: readonly { readonly x: number; readonly y: number }[] = [
  { x: 0, y: 0 },
  { x: 4, y: -3 },
  { x: 6, y: 2 },
  { x: 2, y: 5 },
  { x: -3, y: 4 },
  { x: -6, y: -1 },
  { x: -4, y: -5 },
  { x: 1, y: -4 },
] as const;

const CLOCK_FORMAT_COPY: Readonly<
  Record<BedsideClockFormat, { readonly label: string; readonly toggleAria: string }>
> = {
  '24h': {
    label: '24H',
    toggleAria: 'Clock format 24-hour, switch to 12-hour',
  },
  '12h': {
    label: '12H',
    toggleAria: 'Clock format 12-hour, switch to 24-hour',
  },
} as const;

interface ScreenWakeLockSentinelLike {
  readonly released?: boolean;
  release: () => Promise<void>;
  addEventListener?: (type: 'release', listener: () => void) => void;
  removeEventListener?: (type: 'release', listener: () => void) => void;
}

interface ScreenWakeLockApiLike {
  request: (type: 'screen') => Promise<ScreenWakeLockSentinelLike>;
}

export interface BedsideClockOverlayProps {
  open: boolean;
  onClose: () => void;
  activeStation: Station | null;
  nowPlaying: NowPlayingTrack | null;
  offlineTrackTitle?: string | null;
  offlineTrackSubtitle?: string | null;
  activeMixName?: string | null;
  overlayLayers?: readonly SoundscapeMixLayer[];
  isPlaying: boolean;
  sleepEndsAtMs: number | null;
  wakeAlarm: WakeAlarmConfig;
  alarmSnoozedUntilMs?: number | null;
  onTogglePlayPause: () => void;
  onAddSleepMinutes: (minutesToAdd: number) => void;
}

export function isValidBedsideTheme(value: string | null): value is BedsideThemeId {
  return value === 'amber' || value === 'red' || value === 'white';
}

export function isValidBedsideClockFormat(value: string | null): value is BedsideClockFormat {
  return value === '24h' || value === '12h';
}

export function clampBedsideBrightness(raw: number): number {
  if (!Number.isFinite(raw)) return DEFAULT_BEDSIDE_BRIGHTNESS;
  return Math.min(MAX_BEDSIDE_BRIGHTNESS, Math.max(MIN_BEDSIDE_BRIGHTNESS, Math.round(raw)));
}

export function computeBedsidePixelDrift(
  timestampMs: number,
  reducedMotion: boolean,
): { x: number; y: number } {
  if (reducedMotion || !Number.isFinite(timestampMs)) {
    return { x: 0, y: 0 };
  }
  const cycleIndex =
    ((Math.floor(timestampMs / BEDSIDE_DRIFT_INTERVAL_MS) % BEDSIDE_DRIFT_OFFSETS.length) +
      BEDSIDE_DRIFT_OFFSETS.length) %
    BEDSIDE_DRIFT_OFFSETS.length;
  const offset = BEDSIDE_DRIFT_OFFSETS[cycleIndex] ?? BEDSIDE_DRIFT_OFFSETS[0];
  return { x: offset.x, y: offset.y };
}

export function formatBedsideClockParts(
  timestampMs: number,
  format: BedsideClockFormat = '24h',
): {
  hhmm: string;
  seconds: string;
  ampm: 'AM' | 'PM';
} {
  const date = new Date(timestampMs);
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const secs = date.getSeconds();
  const displayHour = format === '12h' ? hours24 % 12 || 12 : hours24;
  return {
    hhmm: `${displayHour.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`,
    seconds: `:${secs.toString().padStart(2, '0')}`,
    ampm: hours24 >= 12 ? 'PM' : 'AM',
  };
}

export function formatBedsideSleepCountdown(endsAtMs: number | null, nowMs: number): string | null {
  if (!endsAtMs || !Number.isFinite(endsAtMs)) return null;
  const remainingSec = Math.max(0, Math.ceil((endsAtMs - nowMs) / 1000));
  if (remainingSec <= 0) return null;
  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function computeNextSleepExtensionMinutes(
  sleepEndsAtMs: number | null,
  minutesToAdd: number,
  nowMs: number = Date.now(),
): number {
  if (!Number.isFinite(minutesToAdd) || minutesToAdd <= 0) return 0;
  const remainingMs =
    sleepEndsAtMs && Number.isFinite(sleepEndsAtMs) && sleepEndsAtMs > nowMs
      ? sleepEndsAtMs - nowMs
      : 0;
  return (remainingMs + minutesToAdd * 60_000) / 60_000;
}

function readStoredBedsideTheme(): BedsideThemeId {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return 'amber';
  }
  try {
    const raw = window.localStorage.getItem(BEDSIDE_THEME_STORAGE_KEY);
    return isValidBedsideTheme(raw) ? raw : 'amber';
  } catch {
    return 'amber';
  }
}

function readStoredBedsideBrightness(): number {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return DEFAULT_BEDSIDE_BRIGHTNESS;
  }
  try {
    const raw = window.localStorage.getItem(BEDSIDE_BRIGHTNESS_STORAGE_KEY);
    if (raw === null) return DEFAULT_BEDSIDE_BRIGHTNESS;
    return clampBedsideBrightness(Number(raw));
  } catch {
    return DEFAULT_BEDSIDE_BRIGHTNESS;
  }
}

function readStoredBedsideClockFormat(): BedsideClockFormat {
  if (typeof window === 'undefined' || typeof window.localStorage === 'undefined') {
    return '24h';
  }
  try {
    const raw = window.localStorage.getItem(BEDSIDE_CLOCK_FORMAT_STORAGE_KEY);
    return isValidBedsideClockFormat(raw) ? raw : '24h';
  } catch {
    return '24h';
  }
}

function formatTimeHHMM(timestampMs: number, format: BedsideClockFormat = '24h'): string {
  const d = new Date(timestampMs);
  const hours24 = d.getHours();
  const displayHour = format === '12h' ? hours24 % 12 || 12 : hours24;
  const suffix = format === '12h' ? (hours24 >= 12 ? ' PM' : ' AM') : '';
  return `${displayHour.toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}${suffix}`;
}

function getWakeLockApi(): ScreenWakeLockApiLike | null {
  if (typeof navigator === 'undefined') return null;
  const candidate = (navigator as Navigator & { wakeLock?: ScreenWakeLockApiLike }).wakeLock;
  if (!candidate || typeof candidate.request !== 'function') return null;
  return candidate;
}

export function BedsideClockOverlay({
  open,
  onClose,
  activeStation,
  nowPlaying,
  offlineTrackTitle = null,
  offlineTrackSubtitle = null,
  activeMixName = null,
  overlayLayers = [],
  isPlaying,
  sleepEndsAtMs,
  wakeAlarm,
  alarmSnoozedUntilMs = null,
  onTogglePlayPause,
  onAddSleepMinutes,
}: BedsideClockOverlayProps): React.ReactElement | null {
  const { dict } = useI18n();
  const [themeId, setThemeId] = useState<BedsideThemeId>(() => readStoredBedsideTheme());
  const [brightness, setBrightness] = useState<number>(() => readStoredBedsideBrightness());
  const [clockFormat, setClockFormat] = useState<BedsideClockFormat>(() =>
    readStoredBedsideClockFormat(),
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);
  const sentinelRef = useRef<ScreenWakeLockSentinelLike | null>(null);

  const selectTheme = useCallback((nextTheme: BedsideThemeId): void => {
    setThemeId(nextTheme);
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem(BEDSIDE_THEME_STORAGE_KEY, nextTheme);
      } catch {
        // Ignore storage quota / private mode failures
      }
    }
  }, []);

  const cycleTheme = useCallback((): void => {
    const currentIndex = BEDSIDE_THEME_ORDER.indexOf(themeId);
    const nextTheme = BEDSIDE_THEME_ORDER[(currentIndex + 1) % BEDSIDE_THEME_ORDER.length] ?? 'amber';
    selectTheme(nextTheme);
  }, [themeId, selectTheme]);

  const toggleClockFormat = useCallback((): void => {
    setClockFormat((prev) => {
      const next: BedsideClockFormat = prev === '24h' ? '12h' : '24h';
      if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
        try {
          window.localStorage.setItem(BEDSIDE_CLOCK_FORMAT_STORAGE_KEY, next);
        } catch {
          // Ignore storage quota / private mode failures
        }
      }
      return next;
    });
  }, []);

  const handleBrightnessChange = useCallback((nextValue: number): void => {
    const clamped = clampBedsideBrightness(nextValue);
    setBrightness(clamped);
    if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
      try {
        window.localStorage.setItem(BEDSIDE_BRIGHTNESS_STORAGE_KEY, String(clamped));
      } catch {
        // Ignore storage quota / private mode failures
      }
    }
  }, []);

  // Track prefers-reduced-motion to disable anti-burn-in pixel drift when requested
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = (): void => {
      setPrefersReducedMotion(Boolean(mediaQuery.matches));
    };
    syncPreference();
    if (typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', syncPreference);
      return () => {
        mediaQuery.removeEventListener('change', syncPreference);
      };
    }
    return undefined;
  }, []);

  // 1-second digital clock & sleep countdown ticker while open
  useEffect(() => {
    if (!open) return;
    setNowMs(Date.now());
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [open]);

  // Escape key exits Bedside OLED Mode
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

  // Optional Screen Wake Lock API while Bedside Mode is open, with visibilitychange re-acquire & clean release
  useEffect(() => {
    if (!open) return;
    const wakeLockApi = getWakeLockApi();
    if (!wakeLockApi) {
      setWakeLockActive(false);
      return;
    }

    let cancelled = false;

    const releaseCurrentSentinel = async (): Promise<void> => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (!current) return;
      try {
        if (!current.released) {
          await current.release();
        }
      } catch {
        // Ignore release errors on already-released sentinels
      }
    };

    const acquireWakeLock = async (): Promise<void> => {
      if (cancelled) return;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        return;
      }
      if (sentinelRef.current && !sentinelRef.current.released) {
        return;
      }
      try {
        const sentinel = await wakeLockApi.request('screen');
        if (cancelled) {
          try {
            await sentinel.release();
          } catch {
            // Graceful no-op
          }
          return;
        }
        sentinelRef.current = sentinel;
        setWakeLockActive(true);
        sentinel.addEventListener?.('release', () => {
          if (sentinelRef.current === sentinel) {
            sentinelRef.current = null;
          }
          if (!cancelled) {
            setWakeLockActive(false);
          }
        });
      } catch {
        if (!cancelled) {
          setWakeLockActive(false);
        }
      }
    };

    void acquireWakeLock();

    const handleVisibilityChange = (): void => {
      if (!cancelled && typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void acquireWakeLock();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      cancelled = true;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      setWakeLockActive(false);
      void releaseCurrentSentinel();
    };
  }, [open]);

  const theme = BEDSIDE_THEMES[themeId];
  const themeLabels: Readonly<Record<BedsideThemeId, string>> = useMemo(
    () => ({
      amber: dict.bedside.themeAmber,
      red: dict.bedside.themeRed,
      white: dict.bedside.themeWhite,
    }),
    [dict.bedside.themeAmber, dict.bedside.themeRed, dict.bedside.themeWhite],
  );

  const clockParts = useMemo(
    () => formatBedsideClockParts(nowMs, clockFormat),
    [nowMs, clockFormat],
  );
  const sleepRemaining = useMemo(
    () => formatBedsideSleepCountdown(sleepEndsAtMs, nowMs),
    [sleepEndsAtMs, nowMs],
  );
  const pixelDrift = useMemo(
    () => computeBedsidePixelDrift(nowMs, prefersReducedMotion),
    [nowMs, prefersReducedMotion],
  );

  const stationDisplayName = activeStation ? getStationDisplayName(activeStation, dict) : null;

  const overlayLabel = useMemo(() => {
    if (overlayLayers.length === 0) return null;
    const names = overlayLayers.map(
      (layer) => dict.categories.soundscapes[layer.id]?.name ?? layer.id,
    );
    return `+ ${names.join(' · ')}`;
  }, [overlayLayers, dict.categories.soundscapes]);

  const primaryNowPlayingLine = useMemo(() => {
    if (offlineTrackTitle) return offlineTrackTitle;
    if (nowPlaying?.title) return nowPlaying.title;
    if (activeStation?.id === 'soundscape:mix' && activeMixName) return activeMixName;
    if (stationDisplayName) return stationDisplayName;
    return dict.bedside.noStationLabel;
  }, [
    offlineTrackTitle,
    nowPlaying,
    activeStation,
    activeMixName,
    stationDisplayName,
    dict.bedside.noStationLabel,
  ]);

  const secondaryNowPlayingLine = useMemo(() => {
    if (offlineTrackTitle) {
      return offlineTrackSubtitle ?? null;
    }
    const parts: string[] = [];
    if (nowPlaying?.title) {
      if (nowPlaying.artist) parts.push(nowPlaying.artist);
      if (stationDisplayName) parts.push(stationDisplayName);
    } else if (activeStation?.id === 'soundscape:mix' && activeMixName) {
      if (stationDisplayName && stationDisplayName !== activeMixName) {
        parts.push(stationDisplayName);
      }
    } else if (activeStation?.brandName) {
      parts.push(activeStation.brandName);
    }
    if (overlayLabel) {
      parts.push(overlayLabel);
    }
    return parts.length > 0 ? parts.join(' · ') : null;
  }, [
    offlineTrackTitle,
    offlineTrackSubtitle,
    nowPlaying,
    stationDisplayName,
    activeStation,
    activeMixName,
    overlayLabel,
  ]);

  const alarmBadgeText = useMemo(() => {
    if (alarmSnoozedUntilMs !== null && alarmSnoozedUntilMs > nowMs) {
      return formatTemplate(dict.bedside.alarmSnoozedBadge, {
        time: formatTimeHHMM(alarmSnoozedUntilMs, clockFormat),
      });
    }
    if (wakeAlarm.enabled) {
      return formatTemplate(dict.bedside.alarmActiveBadge, {
        time: wakeAlarm.timeHHMM,
      });
    }
    return dict.bedside.alarmOffBadge;
  }, [
    alarmSnoozedUntilMs,
    nowMs,
    clockFormat,
    wakeAlarm.enabled,
    wakeAlarm.timeHHMM,
    dict.bedside.alarmSnoozedBadge,
    dict.bedside.alarmActiveBadge,
    dict.bedside.alarmOffBadge,
  ]);

  const isAlarmHighlighted =
    wakeAlarm.enabled || (alarmSnoozedUntilMs !== null && alarmSnoozedUntilMs > nowMs);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dict.bedside.dialogAria}
      data-testid="bedside-mode-overlay"
      data-bedside-theme={theme.id}
      data-bedside-clock-format={clockFormat}
      className="fixed inset-0 z-50 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain bg-black select-none"
      style={{
        backgroundColor: '#000000',
        color: theme.hex,
      }}
    >
      <div
        data-testid="bedside-dimmer-wrapper"
        className="flex min-h-full w-full flex-col justify-between sm:px-8 sm:py-7"
        style={{
          opacity: brightness / 100,
          paddingTop: 'max(1.25rem, env(safe-area-inset-top))',
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))',
          paddingLeft: 'max(1rem, env(safe-area-inset-left))',
          paddingRight: 'max(1rem, env(safe-area-inset-right))',
        }}
      >
        <div
          data-testid="bedside-drift-container"
          className={`mx-auto flex w-full max-w-2xl flex-1 flex-col justify-between gap-4 ${
            prefersReducedMotion ? '' : 'transition-transform duration-1000 ease-in-out'
          }`}
          style={{
            transform: `translate3d(${pixelDrift.x}px, ${pixelDrift.y}px, 0)`,
          }}
        >
          {/* Top Bar: OLED Mode Pill, Color Temperature Pills, 24H/12H Toggle & Dimmer */}
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold tracking-wide uppercase"
                style={{
                  backgroundColor: theme.softBg,
                  border: `1px solid ${theme.border}`,
                }}
              >
                <Moon className="h-3.5 w-3.5 shrink-0" />
                <span>{dict.bedside.modeBadge}</span>
                {wakeLockActive ? (
                  <span
                    data-testid="bedside-wakelock-badge"
                    className="rounded-full px-2 py-0.5 text-[10px] font-bold tracking-normal normal-case"
                    style={{
                      backgroundColor: theme.activeBg,
                    }}
                  >
                    {dict.bedside.wakeLockActiveBadge}
                  </span>
                ) : null}
              </div>

              {/* Direct Color Temperature Selector Pills (Amber / Night Red / Dim White) + 24H/12H Toggle */}
              <div className="flex flex-wrap items-center gap-1.5">
                <div
                  role="group"
                  aria-label={dict.bedside.themeGroupAria}
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {BEDSIDE_THEME_ORDER.map((id) => {
                    const optionStyle = BEDSIDE_THEMES[id];
                    const isSelected = themeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        data-testid={`bedside-theme-${id}`}
                        aria-pressed={isSelected}
                        onClick={() => selectTheme(id)}
                        className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-1.5 rounded-2xl px-3 text-xs font-semibold transition focus-visible:outline-2"
                        style={{
                          color: optionStyle.hex,
                          backgroundColor: isSelected ? optionStyle.activeBg : '#000000',
                          border: `1px solid ${isSelected ? optionStyle.activeBorder : optionStyle.border}`,
                          outlineColor: optionStyle.hex,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: optionStyle.hex }}
                        />
                        <span>{themeLabels[id]}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  data-testid="bedside-clock-format-button"
                  aria-pressed={clockFormat === '12h'}
                  aria-label={CLOCK_FORMAT_COPY[clockFormat].toggleAria}
                  onClick={toggleClockFormat}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl px-3 font-mono text-xs font-semibold tracking-wider transition focus-visible:outline-2"
                  style={{
                    color: theme.hex,
                    backgroundColor: clockFormat === '12h' ? theme.activeBg : '#000000',
                    border: `1px solid ${clockFormat === '12h' ? theme.activeBorder : theme.border}`,
                    outlineColor: theme.hex,
                  }}
                >
                  {CLOCK_FORMAT_COPY[clockFormat].label}
                </button>
              </div>
            </div>

            {/* Brightness Dimmer Slider (25% - 100%) */}
            <div
              className="flex items-center gap-3 rounded-2xl px-3.5 py-1.5"
              style={{
                backgroundColor: theme.softBg,
                border: `1px solid ${theme.border}`,
              }}
            >
              <Sun className="h-4 w-4 shrink-0" style={{ opacity: theme.mutedOpacity }} />
              <label
                htmlFor="bedside-brightness-range"
                className="text-xs font-medium whitespace-nowrap"
                style={{ opacity: theme.mutedOpacity }}
              >
                {dict.bedside.dimmerLabel}
              </label>
              <input
                id="bedside-brightness-range"
                type="range"
                min={MIN_BEDSIDE_BRIGHTNESS}
                max={MAX_BEDSIDE_BRIGHTNESS}
                step={1}
                value={brightness}
                aria-label={dict.bedside.dimmerAria}
                data-testid="bedside-brightness-slider"
                onChange={(event) => handleBrightnessChange(Number(event.target.value))}
                className="min-h-[48px] min-w-0 flex-1 cursor-pointer bg-transparent"
                style={{ accentColor: theme.hex }}
              />
              <span
                data-testid="bedside-brightness-value"
                className="w-11 text-right font-mono text-xs font-semibold tabular-nums"
              >
                {formatTemplate(dict.bedside.dimmerValue, { percent: brightness })}
              </span>
            </div>
          </div>

          {/* Centerpiece: Giant Tabular-Nums Digital Clock + Status Badges + Now Playing Pill */}
          <div className="my-auto flex flex-col items-center justify-center gap-5 py-4 text-center">
            <div className="flex items-baseline justify-center gap-2 sm:gap-3">
              <span
                data-testid="bedside-clock-hhmm"
                className="font-mono text-7xl leading-none font-light tracking-tight tabular-nums sm:text-8xl md:text-9xl"
              >
                {clockParts.hhmm}
              </span>
              <div
                className="flex flex-col items-start justify-end gap-0.5 pb-1 sm:pb-2"
                style={{ opacity: theme.mutedOpacity }}
              >
                <span
                  data-testid="bedside-clock-ampm"
                  className="font-mono text-xs font-semibold tracking-widest uppercase tabular-nums sm:text-sm"
                >
                  {clockParts.ampm}
                </span>
                <span
                  data-testid="bedside-clock-seconds"
                  className="font-mono text-xl leading-none font-light tabular-nums sm:text-2xl md:text-3xl"
                >
                  {clockParts.seconds}
                </span>
              </div>
            </div>

            {/* Active Sleep Timer Countdown Badge + Wake Alarm Indicator Badge */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div
                data-testid="bedside-sleep-badge"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums sm:text-sm"
                style={{
                  backgroundColor: sleepRemaining ? theme.activeBg : theme.softBg,
                  border: `1px solid ${sleepRemaining ? theme.activeBorder : theme.border}`,
                  opacity: sleepRemaining ? 1 : theme.mutedOpacity,
                }}
              >
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {sleepRemaining
                    ? formatTemplate(dict.bedside.sleepActiveBadge, { remaining: sleepRemaining })
                    : dict.bedside.sleepInactiveBadge}
                </span>
              </div>

              <div
                data-testid="bedside-alarm-badge"
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold tabular-nums sm:text-sm"
                style={{
                  backgroundColor: isAlarmHighlighted ? theme.activeBg : theme.softBg,
                  border: `1px solid ${isAlarmHighlighted ? theme.activeBorder : theme.border}`,
                  opacity: isAlarmHighlighted ? 1 : theme.mutedOpacity,
                }}
              >
                <AlarmClock className="h-3.5 w-3.5 shrink-0" />
                <span>{alarmBadgeText}</span>
              </div>
            </div>

            {/* Current Station + Track Title/Artist + Soundscape/Overlay Pill (Cleanly Truncated) */}
            <div
              data-testid="bedside-now-playing-pill"
              className="flex w-full max-w-md items-center gap-3 overflow-hidden rounded-2xl px-4 py-3 text-left"
              style={{
                backgroundColor: theme.softBg,
                border: `1px solid ${theme.border}`,
              }}
            >
              <Radio className="h-5 w-5 shrink-0" style={{ opacity: isPlaying ? 1 : theme.mutedOpacity }} />
              <div className="min-w-0 flex-1">
                <p
                  data-testid="bedside-now-playing-primary"
                  className="truncate text-sm font-semibold sm:text-base"
                >
                  {primaryNowPlayingLine}
                </p>
                {secondaryNowPlayingLine ? (
                  <p
                    data-testid="bedside-now-playing-secondary"
                    className="truncate text-xs sm:text-sm"
                    style={{ opacity: theme.mutedOpacity }}
                  >
                    {secondaryNowPlayingLine}
                  </p>
                ) : null}
              </div>
              <span
                className="shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
                style={{
                  backgroundColor: isPlaying ? theme.activeBg : 'transparent',
                  border: `1px solid ${isPlaying ? theme.activeBorder : theme.border}`,
                  opacity: isPlaying ? 1 : theme.mutedOpacity,
                }}
              >
                {isPlaying ? dict.bedside.liveBadge : dict.bedside.pausedBadge}
              </span>
            </div>
          </div>

          {/* Bottom Nightstand Action Bar: Big 48px+ Touch-Friendly Controls */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <button
              type="button"
              data-testid="bedside-add-sleep-button"
              aria-label={dict.bedside.addSleep15Aria}
              onClick={() => onAddSleepMinutes(15)}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-2"
              style={{
                backgroundColor: theme.softBg,
                border: `1px solid ${theme.border}`,
                outlineColor: theme.hex,
              }}
            >
              <Clock className="h-4 w-4 shrink-0" />
              <span>{dict.bedside.addSleep15Button}</span>
            </button>

            <button
              type="button"
              data-testid="bedside-play-pause-button"
              aria-label={isPlaying ? dict.bedside.pauseButton : dict.bedside.playButton}
              onClick={onTogglePlayPause}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold transition focus-visible:outline-2"
              style={{
                backgroundColor: theme.activeBg,
                border: `1px solid ${theme.activeBorder}`,
                outlineColor: theme.hex,
              }}
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 shrink-0" />
                  <span>{dict.bedside.pauseButton}</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 shrink-0 fill-current" />
                  <span>{dict.bedside.playButton}</span>
                </>
              )}
            </button>

            <button
              type="button"
              data-testid="bedside-theme-cycle-button"
              aria-label={formatTemplate(dict.bedside.cycleThemeAria, {
                theme: themeLabels[themeId],
              })}
              onClick={cycleTheme}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-2"
              style={{
                backgroundColor: theme.softBg,
                border: `1px solid ${theme.border}`,
                outlineColor: theme.hex,
              }}
            >
              <Palette className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {formatTemplate(dict.bedside.cycleThemeButton, {
                  theme: themeLabels[themeId],
                })}
              </span>
            </button>

            <button
              type="button"
              data-testid="bedside-exit-button"
              aria-label={dict.bedside.exitAria}
              onClick={onClose}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition focus-visible:outline-2"
              style={{
                backgroundColor: theme.softBg,
                border: `1px solid ${theme.border}`,
                outlineColor: theme.hex,
              }}
            >
              <X className="h-4 w-4 shrink-0" />
              <span>{dict.bedside.exitButton}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
