import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_WAKE_ALARM_CONFIG,
  SUNRISE_FADE_FLOOR,
  WAKE_ALARM_FADE_MINUTES_OPTIONS,
  computeNextAlarmTimestamp,
  computeSunriseFadeGain,
  computeSunriseFadeWithFloor,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  sanitizeWakeAlarmConfig,
  type WakeAlarmConfig,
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

import {
  AlarmModal as ReexportedAlarmModal,
  AlarmRingingBanner as ReexportedAlarmRingingBanner,
} from '../src/components/AlarmModal';
import {
  AlarmModal,
  AlarmRingingBanner,
  WakeUpAlarmModal,
  WakeUpAlarmRingingBanner,
} from '../src/components/WakeUpAlarmModal';
import { I18nProvider } from '../src/lib/i18n/context';
import { parseAlarmDeepLink, useWebPlayerStore } from '../src/lib/web-store';

function setNavigatorOnline(online: boolean): void {
  Object.defineProperty(window.navigator, 'onLine', {
    configurable: true,
    get: () => online,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  setNavigatorOnline(true);
  mockEngine.playStation.mockResolvedValue(undefined);
  mockEngine.getState.mockReturnValue({
    status: 'playing',
    isPlaying: true,
    isBuffering: false,
    dspActive: false,
    adShieldActive: false,
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  });
  useWebPlayerStore.setState({
    stations: [...getSoundscapeStations(), ...getRadioParadiseStations(), ...getCuratedZeroAdStations()],
    activeStation: null,
    isPlaying: false,
    isBuffering: false,
    volume: 0.85,
    muted: false,
    lobbySafeLocked: false,
    wakeAlarm: sanitizeWakeAlarmConfig(DEFAULT_WAKE_ALARM_CONFIG),
    alarmRinging: false,
    alarmSnoozedUntilMs: null,
    alarmFallbackActive: false,
    lastAlarmTriggeredMinuteKey: null,
  });
});

afterEach(() => {
  setNavigatorOnline(true);
  cleanup();
});

describe('Feature #8: Sunrise Fade-In Wake-Up Radio Alarm', () => {
  it('computes next-occurrence timestamp across midnight, year boundary, and repeat days', () => {
    const disabled: WakeAlarmConfig = { ...DEFAULT_WAKE_ALARM_CONFIG, enabled: false };
    expect(computeNextAlarmTimestamp(disabled, new Date(2026, 11, 10, 6, 0).getTime())).toBeNull();

    const daily0730: WakeAlarmConfig = {
      ...DEFAULT_WAKE_ALARM_CONFIG,
      enabled: true,
      timeHHMM: '07:30',
      daysOfWeek: [],
    };
    const lateNight = new Date(2026, 11, 10, 23, 50, 0, 0).getTime();
    expect(computeNextAlarmTimestamp(daily0730, lateNight)).toBe(
      new Date(2026, 11, 11, 7, 30, 0, 0).getTime(),
    );

    const newYearsEve = new Date(2026, 11, 31, 23, 59, 0, 0).getTime();
    expect(
      computeNextAlarmTimestamp({ ...daily0730, timeHHMM: '00:05' }, newYearsEve),
    ).toBe(new Date(2027, 0, 1, 0, 5, 0, 0).getTime());

    const friday0900 = new Date(2026, 11, 11, 9, 0, 0, 0).getTime();
    expect(
      computeNextAlarmTimestamp({ ...daily0730, daysOfWeek: [1, 3, 5] }, friday0900),
    ).toBe(new Date(2026, 11, 14, 7, 30, 0, 0).getTime());
  });

  it('computes sunrise fade-in curve and 0.02 audible start floor monotonically', () => {
    const durationMs = 120_000; // 2 minutes
    expect(computeSunriseFadeGain(0, durationMs, 0.8)).toBe(0);
    expect(computeSunriseFadeGain(durationMs / 2, durationMs, 0.8)).toBeCloseTo(0.4, 5);
    expect(computeSunriseFadeGain(durationMs, durationMs, 0.8)).toBe(0.8);

    expect(SUNRISE_FADE_FLOOR).toBe(0.02);
    expect(computeSunriseFadeWithFloor(0, durationMs, 1)).toBe(0);
    const earlyGain = computeSunriseFadeWithFloor(1, durationMs, 1);
    expect(earlyGain).toBeGreaterThanOrEqual(0.02);
    expect(earlyGain).toBeLessThan(0.05);
    expect(computeSunriseFadeWithFloor(durationMs, durationMs, 1)).toBe(1);

    expect(WAKE_ALARM_FADE_MINUTES_OPTIONS).toEqual([1, 2, 3, 5, 10]);
    expect(sanitizeWakeAlarmConfig({ fadeInMinutes: 2 }).fadeInMinutes).toBe(2);
    expect(sanitizeWakeAlarmConfig({ fadeInMinutes: 10 }).fadeInMinutes).toBe(10);
  });

  it('triggers 0-MB procedural fallback when offline or stream fails, and supports snooze & dismiss', async () => {
    setNavigatorOnline(false);
    useWebPlayerStore.getState().updateWakeAlarm({
      enabled: true,
      timeHHMM: '06:30',
      stationId: 'radioparadise:mellow',
      fallbackSoundscapeId: 'soft-rain',
      fadeInMinutes: 10,
      targetVolume: 80,
      snoozeMinutes: 10,
    });

    const triggerMs = new Date(2026, 11, 10, 6, 30, 0, 0).getTime();
    await useWebPlayerStore.getState().checkWakeAlarmTick(triggerMs);

    let state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmFallbackActive).toBe(true);
    expect(state.activeStation?.id).toBe('soundscape:soft-rain');
    expect(mockEngine.startSunriseFadeIn).toHaveBeenCalledWith(0.8, 600_000);

    useWebPlayerStore.getState().snoozeWakeAlarm(triggerMs);
    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(false);
    expect(state.alarmSnoozedUntilMs).toBe(triggerMs + 600_000);

    // Online stream failure fallback
    setNavigatorOnline(true);
    mockEngine.playStation.mockRejectedValueOnce(new Error('Network timeout'));
    await useWebPlayerStore.getState().triggerWakeAlarmNow();
    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmFallbackActive).toBe(true);
    expect(state.activeStation?.id).toBe('soundscape:soft-rain');

    useWebPlayerStore.getState().dismissWakeAlarm();
    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(false);
    expect(state.alarmSnoozedUntilMs).toBeNull();
    expect(state.volume).toBe(0.8);
  });

  it('parses ?alarm=1 and ?alarm=HH:MM deep-links safely', () => {
    expect(parseAlarmDeepLink(null)).toEqual({ open: false });
    expect(parseAlarmDeepLink('1')).toEqual({ open: true });
    expect(parseAlarmDeepLink('7:05')).toEqual({ open: true, timeHHMM: '07:05' });
    expect(parseAlarmDeepLink('99:99')).toEqual({ open: false });
  });

  it('maintains WakeUpAlarmModal / AlarmModal parity, 44px targets, safe-area, reduced-motion, PWA note, and Escape/backdrop close', () => {
    expect(AlarmModal).toBe(WakeUpAlarmModal);
    expect(ReexportedAlarmModal).toBe(WakeUpAlarmModal);
    expect(AlarmRingingBanner).toBe(WakeUpAlarmRingingBanner);
    expect(ReexportedAlarmRingingBanner).toBe(WakeUpAlarmRingingBanner);

    const onClose = vi.fn();
    const onUpdate = vi.fn();
    const onTestFade = vi.fn();

    render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WakeUpAlarmModal, {
          open: true,
          onClose,
          wakeAlarm: {
            ...DEFAULT_WAKE_ALARM_CONFIG,
            enabled: true,
            fadeInMinutes: 2,
          },
          stations: [...getRadioParadiseStations(), ...getSoundscapeStations()],
          alarmSnoozedUntilMs: null,
          nowMs: new Date(2026, 11, 10, 6, 0, 0, 0).getTime(),
          onUpdateWakeAlarm: onUpdate,
          onTestFade,
        }),
      ),
    );

    const card = screen.getByTestId('alarm-modal-card');
    expect(card.className).toContain('rounded-t-3xl');
    expect(card.className).toContain('sm:rounded-3xl');
    expect(card.className).toContain('overflow-x-hidden');
    expect(card.className).toContain('env(safe-area-inset-bottom)');

    const pwaCallout = screen.getByTestId('alarm-pwa-keep-open-callout');
    expect(pwaCallout.textContent).toContain('Keep this tab or installed PWA open overnight');

    for (const mins of [1, 2, 3, 5, 10] as const) {
      const pill = screen.getByTestId(`alarm-fade-pill-${mins}`);
      expect(pill.className).toContain('min-h-[44px]');
    }

    fireEvent.click(screen.getByTestId('alarm-fade-pill-10'));
    expect(onUpdate).toHaveBeenCalledWith({ fadeInMinutes: 10 });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('alarm-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);

    cleanup();

    const { container } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(WakeUpAlarmRingingBanner, {
          open: true,
          wakeAlarm: { ...DEFAULT_WAKE_ALARM_CONFIG, enabled: true },
          activeStation: getSoundscapeStations()[0]!,
          fallbackActive: true,
          onSnooze: vi.fn(),
          onDismiss: vi.fn(),
        }),
      ),
    );

    expect(container.innerHTML).toContain('motion-reduce:animate-none');
    expect(screen.getByTestId('alarm-snooze-button').className).toContain('min-h-[48px]');
    expect(screen.getByTestId('alarm-dismiss-button').className).toContain('min-h-[48px]');
  });
});
