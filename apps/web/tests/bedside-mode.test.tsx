import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  DEFAULT_WAKE_ALARM_CONFIG,
  getRadioParadiseStations,
  getSoundscapeStations,
  sanitizeWakeAlarmConfig,
} from '@ez2listen/core';

const mockEngine = {
  playStation: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn(),
  resume: vi.fn().mockResolvedValue(undefined),
  stop: vi.fn(),
  setMuted: vi.fn(),
  setVolume: vi.fn(),
  setCrossfadeMs: vi.fn(),
  setStationGainDb: vi.fn(),
  setEqBands: vi.fn(),
  setEqBandGain: vi.fn(),
  startOverlay: vi.fn().mockResolvedValue(undefined),
  stopOverlay: vi.fn(),
  setOverlayVolume: vi.fn(),
  startSunriseFadeIn: vi.fn(),
  cancelSunriseFadeIn: vi.fn(),
  armAlarmFallback: vi.fn(),
  disarmAlarmFallback: vi.fn(),
  playSingingBowlChime: vi.fn().mockReturnValue(true),
  cancelSleepFadeOut: vi.fn(),
  startSleepFadeOut: vi.fn(),
  subscribe: vi.fn(() => () => {}),
  setMediaSessionNavigationHandlers: vi.fn(),
  updateMediaSessionMetadata: vi.fn(),
  getState: vi.fn(() => ({
    status: 'playing' as const,
    isPlaying: true,
    isBuffering: false,
    dspActive: false,
    adShieldActive: false,
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  })),
};

vi.mock('../src/lib/web-audio-engine', async () => {
  const actual = await vi.importActual<typeof import('../src/lib/web-audio-engine')>(
    '../src/lib/web-audio-engine',
  );
  return {
    ...actual,
    getWebAudioEngine: () => mockEngine,
  };
});

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import {
  BEDSIDE_BRIGHTNESS_STORAGE_KEY,
  BEDSIDE_THEMES,
  BEDSIDE_THEME_STORAGE_KEY,
  BedsideModeOverlay,
  computeBedsidePixelDrift,
} from '../src/components/BedsideModeOverlay';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { parseBedsideFlag, useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgb(${r}, ${g}, ${b})`;
}

interface MockWakeLockSentinel {
  released: boolean;
  release: ReturnType<typeof vi.fn>;
  addEventListener: ReturnType<typeof vi.fn>;
  triggerReleaseEvent: () => void;
}

function createMockWakeLockSentinel(): MockWakeLockSentinel {
  const listeners = new Set<() => void>();
  const sentinel: MockWakeLockSentinel = {
    released: false,
    release: vi.fn(async () => {
      sentinel.released = true;
      for (const listener of listeners) {
        listener();
      }
    }),
    addEventListener: vi.fn((type: string, cb: () => void) => {
      if (type === 'release') {
        listeners.add(cb);
      }
    }),
    triggerReleaseEvent: () => {
      sentinel.released = true;
      for (const listener of listeners) {
        listener();
      }
    },
  };
  return sentinel;
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  useWebPlayerStore.setState({
    stations: [...getSoundscapeStations(), ...getRadioParadiseStations()],
    activeStation: null,
    nowPlaying: null,
    isPlaying: false,
    isBuffering: false,
    sleepTimerMinutes: null,
    sleepTimerEndsAt: null,
    sleepEndsAtMs: null,
    wakeAlarm: sanitizeWakeAlarmConfig(DEFAULT_WAKE_ALARM_CONFIG),
    alarmRinging: false,
    alarmSnoozedUntilMs: null,
    alarmFallbackActive: false,
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Object.defineProperty(window.navigator, 'wakeLock', {
    configurable: true,
    value: undefined,
  });
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    value: 'visible',
  });
  window.history.replaceState({}, '', '/');
  cleanup();
});

describe('BedsideModeOverlay pure OLED nightstand clock & controls', () => {
  it('renders pure #000000 OLED dialog, tabular-nums clock ticking every second, sleep/alarm badges, and station/track pill', () => {
    vi.useFakeTimers();
    const startDate = new Date(2026, 11, 10, 23, 45, 8, 0);
    vi.setSystemTime(startDate);

    const station = getRadioParadiseStations()[0]!;
    const { container } = render(
      <I18nProvider locale="en">
        <BedsideModeOverlay
          open={true}
          onClose={vi.fn()}
          activeStation={station}
          nowPlaying={{
            stationId: station.id,
            title: 'Midnight Ambient Drift',
            artist: 'Brian Eno',
            canonicalKey: 'brian-eno::midnight-ambient-drift',
            updatedAt: startDate.toISOString(),
          }}
          isPlaying={true}
          sleepEndsAtMs={startDate.getTime() + 15 * 60_000}
          wakeAlarm={{
            ...DEFAULT_WAKE_ALARM_CONFIG,
            enabled: true,
            timeHHMM: '07:30',
          }}
          onTogglePlayPause={vi.fn()}
          onAddSleepMinutes={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    const dialog = screen.getByRole('dialog', { name: 'Bedside OLED Nightstand Clock' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.className).toContain('fixed');
    expect(dialog.className).toContain('inset-0');
    expect(dialog.className).toContain('z-50');
    expect(dialog.className).toContain('bg-black');
    expect(dialog.style.backgroundColor).toBe('rgb(0, 0, 0)');

    const hhmm = screen.getByTestId('bedside-clock-hhmm');
    const seconds = screen.getByTestId('bedside-clock-seconds');
    const ampm = screen.getByTestId('bedside-clock-ampm');
    expect(hhmm.className).toContain('tabular-nums');
    expect(hhmm.textContent).toBe('23:45');
    expect(seconds.textContent).toBe(':08');
    expect(ampm.textContent).toBe('PM');

    // Advance 2 seconds -> clock updates every second
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByTestId('bedside-clock-seconds').textContent).toBe(':10');

    // Sleep countdown badge & Wake Alarm 07:30 badge
    expect(screen.getByTestId('bedside-sleep-badge').textContent).toContain('Sleep 14:58');
    expect(screen.getByTestId('bedside-alarm-badge').textContent).toContain('Alarm 07:30');

    // Cleanly truncated Now Playing pill
    const primary = screen.getByTestId('bedside-now-playing-primary');
    const secondary = screen.getByTestId('bedside-now-playing-secondary');
    expect(primary.className).toContain('truncate');
    expect(secondary.className).toContain('truncate');
    expect(primary.textContent).toBe('Midnight Ambient Drift');
    expect(secondary.textContent).toContain('Brian Eno');
    expect(secondary.textContent).toContain(station.name);
  });

  it('switches between Amber (#f59e0b), Night Red (#ef4444), and Dim White (#cbd5e1) themes and persists brightness dimmer (25%-100%)', () => {
    render(
      <I18nProvider locale="en">
        <BedsideModeOverlay
          open={true}
          onClose={vi.fn()}
          activeStation={null}
          nowPlaying={null}
          isPlaying={false}
          sleepEndsAtMs={null}
          wakeAlarm={DEFAULT_WAKE_ALARM_CONFIG}
          onTogglePlayPause={vi.fn()}
          onAddSleepMinutes={vi.fn()}
        />
      </I18nProvider>,
    );

    const overlay = screen.getByTestId('bedside-mode-overlay');
    const dimmerWrapper = screen.getByTestId('bedside-dimmer-wrapper');
    const slider = screen.getByTestId('bedside-brightness-slider') as HTMLInputElement;

    // Default theme is Amber (#f59e0b)
    expect(overlay.getAttribute('data-bedside-theme')).toBe('amber');
    expect(overlay.style.color).toBe(hexToRgbString(BEDSIDE_THEMES.amber.hex));

    // Switch via direct Night Red pill (#ef4444)
    fireEvent.click(screen.getByTestId('bedside-theme-red'));
    expect(overlay.getAttribute('data-bedside-theme')).toBe('red');
    expect(overlay.style.color).toBe(hexToRgbString('#ef4444'));
    expect(window.localStorage.getItem(BEDSIDE_THEME_STORAGE_KEY)).toBe('red');

    // Cycle via big 48px+ Theme button -> Dim White (#cbd5e1) -> Amber (#f59e0b)
    const cycleBtn = screen.getByTestId('bedside-theme-cycle-button');
    expect(cycleBtn.className).toContain('min-h-[48px]');
    expect(cycleBtn.className).toContain('min-w-[48px]');

    fireEvent.click(cycleBtn);
    expect(overlay.getAttribute('data-bedside-theme')).toBe('white');
    expect(overlay.style.color).toBe(hexToRgbString('#cbd5e1'));
    expect(window.localStorage.getItem(BEDSIDE_THEME_STORAGE_KEY)).toBe('white');

    fireEvent.click(cycleBtn);
    expect(overlay.getAttribute('data-bedside-theme')).toBe('amber');
    expect(overlay.style.color).toBe(hexToRgbString('#f59e0b'));

    // Brightness dimmer slider (25% - 100%)
    expect(slider.min).toBe('25');
    expect(slider.max).toBe('100');
    fireEvent.change(slider, { target: { value: '30' } });
    expect(dimmerWrapper.style.opacity).toBe('0.3');
    expect(screen.getByTestId('bedside-brightness-value').textContent).toBe('30%');
    expect(window.localStorage.getItem(BEDSIDE_BRIGHTNESS_STORAGE_KEY)).toBe('30');
  });

  it('triggers +15m Sleep, Play/Pause, Exit, and Escape close with >= 48px touch targets', () => {
    const onClose = vi.fn();
    const onTogglePlayPause = vi.fn();
    const onAddSleepMinutes = vi.fn();

    render(
      <I18nProvider locale="en">
        <BedsideModeOverlay
          open={true}
          onClose={onClose}
          activeStation={getSoundscapeStations()[0]!}
          nowPlaying={null}
          isPlaying={false}
          sleepEndsAtMs={null}
          wakeAlarm={DEFAULT_WAKE_ALARM_CONFIG}
          onTogglePlayPause={onTogglePlayPause}
          onAddSleepMinutes={onAddSleepMinutes}
        />
      </I18nProvider>,
    );

    const addSleepBtn = screen.getByTestId('bedside-add-sleep-button');
    const playPauseBtn = screen.getByTestId('bedside-play-pause-button');
    const themeBtn = screen.getByTestId('bedside-theme-cycle-button');
    const exitBtn = screen.getByTestId('bedside-exit-button');

    for (const btn of [addSleepBtn, playPauseBtn, themeBtn, exitBtn]) {
      expect(btn.className).toContain('min-h-[48px]');
      expect(btn.className).toContain('min-w-[48px]');
    }

    fireEvent.click(addSleepBtn);
    expect(onAddSleepMinutes).toHaveBeenCalledWith(15);

    fireEvent.click(playPauseBtn);
    expect(onTogglePlayPause).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(exitBtn);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('applies deterministic 60s anti-burn-in pixel drift and disables drift when prefers-reduced-motion is active', () => {
    const t0 = 0;
    const t60 = 60_000;
    expect(computeBedsidePixelDrift(t0, false)).toEqual({ x: 0, y: 0 });
    expect(computeBedsidePixelDrift(t60, false)).toEqual({ x: 4, y: -3 });
    expect(computeBedsidePixelDrift(t60, true)).toEqual({ x: 0, y: 0 });

    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );

    vi.useFakeTimers();
    vi.setSystemTime(new Date(60_000));

    render(
      <I18nProvider locale="en">
        <BedsideModeOverlay
          open={true}
          onClose={vi.fn()}
          activeStation={null}
          nowPlaying={null}
          isPlaying={false}
          sleepEndsAtMs={null}
          wakeAlarm={DEFAULT_WAKE_ALARM_CONFIG}
          onTogglePlayPause={vi.fn()}
          onAddSleepMinutes={vi.fn()}
        />
      </I18nProvider>,
    );

    expect(screen.getByTestId('bedside-drift-container').style.transform).toBe(
      'translate3d(0px, 0px, 0)',
    );
  });

  it('acquires Screen Wake Lock on open, re-acquires on visibilitychange, and releases cleanly on unmount', async () => {
    const sentinel1 = createMockWakeLockSentinel();
    const sentinel2 = createMockWakeLockSentinel();
    const requestMock = vi
      .fn()
      .mockResolvedValueOnce(sentinel1)
      .mockResolvedValueOnce(sentinel2);

    Object.defineProperty(window.navigator, 'wakeLock', {
      configurable: true,
      value: { request: requestMock },
    });

    const { unmount } = render(
      <I18nProvider locale="en">
        <BedsideModeOverlay
          open={true}
          onClose={vi.fn()}
          activeStation={null}
          nowPlaying={null}
          isPlaying={false}
          sleepEndsAtMs={null}
          wakeAlarm={DEFAULT_WAKE_ALARM_CONFIG}
          onTogglePlayPause={vi.fn()}
          onAddSleepMinutes={vi.fn()}
        />
      </I18nProvider>,
    );

    await waitFor(() => {
      expect(requestMock).toHaveBeenCalledWith('screen');
      expect(screen.getByTestId('bedside-wakelock-badge')).toBeTruthy();
    });

    // Simulate OS releasing wake lock when tab hides, then re-acquiring when tab becomes visible
    act(() => {
      sentinel1.triggerReleaseEvent();
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        value: 'visible',
      });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await waitFor(() => {
      expect(requestMock).toHaveBeenCalledTimes(2);
    });

    unmount();
    expect(sentinel2.release).toHaveBeenCalledTimes(1);
  });
});

describe('WebPlayerShell Bedside trigger button & ?bedside=1 deep-link', () => {
  it('parses ?bedside=1 and ?bedside=true flags accurately', () => {
    expect(parseBedsideFlag('1')).toBe(true);
    expect(parseBedsideFlag('true')).toBe(true);
    expect(parseBedsideFlag('TRUE')).toBe(true);
    expect(parseBedsideFlag('0')).toBe(false);
    expect(parseBedsideFlag(null)).toBe(false);
    expect(parseBedsideFlag(undefined)).toBe(false);
  });

  it('opens Bedside OLED mode automatically via ?bedside=1 deep-link and wires +15m Sleep and Play/Pause to store', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ stations: getSoundscapeStations() }),
      }),
    );

    window.history.replaceState({}, '', '/?bedside=1');

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={getSoundscapeStations()} />
      </I18nProvider>,
    );

    // Bedside trigger button in WebPlayerShell has min-h-[44px]
    const triggerBtn = screen.getByTestId('open-bedside-button');
    expect(triggerBtn.className).toContain('min-h-[44px]');

    // Deep-link ?bedside=1 opens the pure OLED dialog automatically
    const dialog = await screen.findByRole('dialog', {
      name: 'Bedside OLED Nightstand Clock',
    });
    expect(dialog).toBeTruthy();

    // Tap +15m Sleep inside Bedside OLED mode -> updates store sleep timer (+15m -> +30m)
    fireEvent.click(screen.getByTestId('bedside-add-sleep-button'));
    const firstEndsAt = useWebPlayerStore.getState().sleepEndsAtMs;
    expect(firstEndsAt).not.toBeNull();
    expect(useWebPlayerStore.getState().sleepTimerMinutes).toBeCloseTo(15, 1);

    fireEvent.click(screen.getByTestId('bedside-add-sleep-button'));
    const secondEndsAt = useWebPlayerStore.getState().sleepEndsAtMs;
    expect(secondEndsAt).not.toBeNull();
    expect((secondEndsAt ?? 0) - (firstEndsAt ?? 0)).toBeGreaterThanOrEqual(14 * 60_000);

    // Tap Play inside Bedside OLED mode -> triggers playback via store
    fireEvent.click(screen.getByTestId('bedside-play-pause-button'));
    await waitFor(() => {
      expect(mockEngine.playStation).toHaveBeenCalled();
    });

    // Escape closes the overlay, and clicking the Bedside button re-opens it
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('bedside-mode-overlay')).toBeNull();

    fireEvent.click(triggerBtn);
    expect(screen.getByTestId('bedside-mode-overlay')).toBeTruthy();
  });
});
