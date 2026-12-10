import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_WAKE_ALARM_CONFIG,
  getRadioParadiseStations,
  getSoundscapeStations,
} from '@ez2listen/core';
import {
  BEDSIDE_CLOCK_FORMAT_STORAGE_KEY,
  BEDSIDE_THEMES,
  BEDSIDE_THEME_STORAGE_KEY,
  BedsideClockOverlay,
  DEFAULT_BEDSIDE_BRIGHTNESS,
  MAX_BEDSIDE_BRIGHTNESS,
  MIN_BEDSIDE_BRIGHTNESS,
  clampBedsideBrightness,
  computeBedsidePixelDrift,
  computeNextSleepExtensionMinutes,
  formatBedsideClockParts,
  formatBedsideSleepCountdown,
  isValidBedsideClockFormat,
  isValidBedsideTheme,
} from '../src/components/BedsideClockOverlay';
import { I18nProvider } from '../src/lib/i18n/context';

function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe('BedsideClockOverlay pure helpers', () => {
  it('formats 24h and 12h digital clock parts accurately across midnight and noon', () => {
    const lateNight = new Date(2026, 11, 10, 23, 45, 9, 0).getTime();
    const afterMidnight = new Date(2026, 11, 10, 0, 5, 3, 0).getTime();
    const noonish = new Date(2026, 11, 10, 12, 30, 59, 0).getTime();

    expect(formatBedsideClockParts(lateNight, '24h')).toEqual({
      hhmm: '23:45',
      seconds: ':09',
      ampm: 'PM',
    });
    expect(formatBedsideClockParts(lateNight, '12h')).toEqual({
      hhmm: '11:45',
      seconds: ':09',
      ampm: 'PM',
    });

    expect(formatBedsideClockParts(afterMidnight, '24h')).toEqual({
      hhmm: '00:05',
      seconds: ':03',
      ampm: 'AM',
    });
    expect(formatBedsideClockParts(afterMidnight, '12h')).toEqual({
      hhmm: '12:05',
      seconds: ':03',
      ampm: 'AM',
    });

    expect(formatBedsideClockParts(noonish, '12h')).toEqual({
      hhmm: '12:30',
      seconds: ':59',
      ampm: 'PM',
    });
  });

  it('validates dim OLED color tokens and clock format identifiers', () => {
    expect(BEDSIDE_THEMES.amber.hex).toBe('#f59e0b');
    expect(BEDSIDE_THEMES.red.hex).toBe('#ef4444');
    expect(BEDSIDE_THEMES.white.hex).toBe('#cbd5e1');

    expect(isValidBedsideTheme('amber')).toBe(true);
    expect(isValidBedsideTheme('red')).toBe(true);
    expect(isValidBedsideTheme('white')).toBe(true);
    expect(isValidBedsideTheme('green')).toBe(false);
    expect(isValidBedsideTheme(null)).toBe(false);

    expect(isValidBedsideClockFormat('24h')).toBe(true);
    expect(isValidBedsideClockFormat('12h')).toBe(true);
    expect(isValidBedsideClockFormat('military')).toBe(false);
    expect(isValidBedsideClockFormat(null)).toBe(false);
  });

  it('clamps brightness between 25% and 100% and handles non-finite inputs', () => {
    expect(clampBedsideBrightness(0)).toBe(MIN_BEDSIDE_BRIGHTNESS);
    expect(clampBedsideBrightness(24.4)).toBe(25);
    expect(clampBedsideBrightness(63.6)).toBe(64);
    expect(clampBedsideBrightness(150)).toBe(MAX_BEDSIDE_BRIGHTNESS);
    expect(clampBedsideBrightness(Number.NaN)).toBe(DEFAULT_BEDSIDE_BRIGHTNESS);
    expect(clampBedsideBrightness(Number.POSITIVE_INFINITY)).toBe(DEFAULT_BEDSIDE_BRIGHTNESS);
  });

  it('formats active sleep countdown and computes +15m sleep extension minutes', () => {
    const now = 1_700_000_000_000;
    expect(formatBedsideSleepCountdown(null, now)).toBeNull();
    expect(formatBedsideSleepCountdown(now - 1000, now)).toBeNull();
    expect(formatBedsideSleepCountdown(now + 15 * 60_000 - 2000, now)).toBe('14:58');

    expect(computeNextSleepExtensionMinutes(null, 15, now)).toBe(15);
    expect(computeNextSleepExtensionMinutes(now - 5000, 15, now)).toBe(15);
    expect(computeNextSleepExtensionMinutes(now + 10 * 60_000, 15, now)).toBe(25);
    expect(computeNextSleepExtensionMinutes(now + 10 * 60_000, 0, now)).toBe(0);
  });

  it('computes anti-burn-in pixel drift and returns zero offset under reduced motion', () => {
    expect(computeBedsidePixelDrift(0, false)).toEqual({ x: 0, y: 0 });
    expect(computeBedsidePixelDrift(60_000, false)).toEqual({ x: 4, y: -3 });
    expect(computeBedsidePixelDrift(120_000, false)).toEqual({ x: 6, y: 2 });
    expect(computeBedsidePixelDrift(120_000, true)).toEqual({ x: 0, y: 0 });
    expect(computeBedsidePixelDrift(Number.NaN, false)).toEqual({ x: 0, y: 0 });
  });
});

describe('BedsideClockOverlay component & controls', () => {
  it('renders #000000 OLED overlay with safe-area padding, toggles 24H/12H format, and persists in localStorage', () => {
    vi.useFakeTimers();
    const startDate = new Date(2026, 11, 10, 23, 45, 12, 0);
    vi.setSystemTime(startDate);

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(BedsideClockOverlay, {
          open: true,
          onClose: vi.fn(),
          activeStation: getRadioParadiseStations()[0] ?? null,
          nowPlaying: null,
          isPlaying: true,
          sleepEndsAtMs: null,
          wakeAlarm: DEFAULT_WAKE_ALARM_CONFIG,
          onTogglePlayPause: vi.fn(),
          onAddSleepMinutes: vi.fn(),
        }),
      ),
    );

    const dialog = screen.getByTestId('bedside-mode-overlay');
    expect(dialog.style.backgroundColor).toBe(hexToRgbString('#000000'));
    expect(dialog.className).toContain('overflow-y-auto');
    expect(dialog.className).toContain('overflow-x-hidden');
    expect(dialog.className).toContain('overscroll-contain');

    const dimmerWrapper = screen.getByTestId('bedside-dimmer-wrapper');
    expect(dimmerWrapper.style.paddingTop).toContain('env(safe-area-inset-top)');
    expect(dimmerWrapper.style.paddingBottom).toContain('env(safe-area-inset-bottom)');
    expect(dimmerWrapper.style.paddingLeft).toContain('env(safe-area-inset-left)');
    expect(dimmerWrapper.style.paddingRight).toContain('env(safe-area-inset-right)');

    const formatBtn = screen.getByTestId('bedside-clock-format-button');
    expect(formatBtn.className).toContain('min-h-[44px]');
    expect(formatBtn.className).toContain('min-w-[44px]');
    expect(formatBtn.textContent).toBe('24H');
    expect(screen.getByTestId('bedside-clock-hhmm').textContent).toBe('23:45');

    fireEvent.click(formatBtn);
    expect(formatBtn.textContent).toBe('12H');
    expect(screen.getByTestId('bedside-clock-hhmm').textContent).toBe('11:45');
    expect(screen.getByTestId('bedside-clock-ampm').textContent).toBe('PM');
    expect(window.localStorage.getItem(BEDSIDE_CLOCK_FORMAT_STORAGE_KEY)).toBe('12h');

    fireEvent.click(formatBtn);
    expect(formatBtn.textContent).toBe('24H');
    expect(screen.getByTestId('bedside-clock-hhmm').textContent).toBe('23:45');
    expect(window.localStorage.getItem(BEDSIDE_CLOCK_FORMAT_STORAGE_KEY)).toBe('24h');
  });

  it('displays soundscape mix and radio+ambience overlay labels cleanly in bedside mode', () => {
    const station = getRadioParadiseStations()[0]!;
    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(BedsideClockOverlay, {
          open: true,
          onClose: vi.fn(),
          activeStation: station,
          nowPlaying: null,
          overlayLayers: [{ id: 'soft-rain', volume: 0.6 }],
          isPlaying: true,
          sleepEndsAtMs: null,
          wakeAlarm: DEFAULT_WAKE_ALARM_CONFIG,
          onTogglePlayPause: vi.fn(),
          onAddSleepMinutes: vi.fn(),
        }),
      ),
    );

    expect(screen.getByTestId('bedside-now-playing-primary').textContent).toBe(station.name);
    expect(screen.getByTestId('bedside-now-playing-secondary').textContent).toContain('+ Soft Rain');
  });

  it('handles theme selection, +15m sleep, Play/Pause, Exit button, and Escape key exit', () => {
    const onClose = vi.fn();
    const onTogglePlayPause = vi.fn();
    const onAddSleepMinutes = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(BedsideClockOverlay, {
          open: true,
          onClose,
          activeStation: getSoundscapeStations()[0] ?? null,
          nowPlaying: null,
          isPlaying: false,
          sleepEndsAtMs: null,
          wakeAlarm: DEFAULT_WAKE_ALARM_CONFIG,
          onTogglePlayPause,
          onAddSleepMinutes,
        }),
      ),
    );

    fireEvent.click(screen.getByTestId('bedside-theme-red'));
    expect(screen.getByTestId('bedside-mode-overlay').style.color).toBe(
      hexToRgbString('#ef4444'),
    );
    expect(window.localStorage.getItem(BEDSIDE_THEME_STORAGE_KEY)).toBe('red');

    fireEvent.click(screen.getByTestId('bedside-add-sleep-button'));
    expect(onAddSleepMinutes).toHaveBeenCalledWith(15);

    fireEvent.click(screen.getByTestId('bedside-play-pause-button'));
    expect(onTogglePlayPause).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('bedside-exit-button'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
