import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_WAKE_ALARM_CONFIG,
  getCuratedZeroAdStations,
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

import { AlarmModal, AlarmRingingBanner } from '../src/components/AlarmModal';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { WebAudioEngine } from '../src/lib/web-audio-engine';
import { useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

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
  vi.useRealTimers();
  setNavigatorOnline(true);
  cleanup();
});

describe('WebAudioEngine.startSunriseFadeIn', () => {
  it('starts at 0 volume, ramps smoothly toward targetVolumeNormalized, and cancels cleanly on manual volume/pause/stop', () => {
    vi.useFakeTimers();
    const engine = new WebAudioEngine();
    engine.setMuted(true);
    engine.setVolume(0.9);

    engine.startSunriseFadeIn(0.7, 60_000);
    expect(engine.isSunriseFadeActive()).toBe(true);
    expect(engine.getState().muted).toBe(false);
    expect(engine.getState().volume).toBe(0);

    // Midpoint (30s of 60s) -> ~0.35
    vi.advanceTimersByTime(30_000);
    expect(engine.getState().volume).toBeCloseTo(0.35, 2);
    expect(engine.isSunriseFadeActive()).toBe(true);

    // Full duration (60s) -> reaches 0.7 and clears interval
    vi.advanceTimersByTime(30_100);
    expect(engine.getState().volume).toBeCloseTo(0.7, 3);
    expect(engine.isSunriseFadeActive()).toBe(false);

    // Restart fade and verify manual volume change cancels it cleanly
    engine.startSunriseFadeIn(0.8, 180_000);
    expect(engine.isSunriseFadeActive()).toBe(true);
    engine.setVolume(0.5);
    expect(engine.isSunriseFadeActive()).toBe(false);
    expect(engine.getState().volume).toBe(0.5);

    // Restart fade and verify pause() cancels it cleanly
    engine.startSunriseFadeIn(0.8, 180_000);
    expect(engine.isSunriseFadeActive()).toBe(true);
    engine.pause();
    expect(engine.isSunriseFadeActive()).toBe(false);

    engine.destroy();
  });
});

describe('useWebPlayerStore Wake-Up Alarm trigger, 0-MB offline fallback, snooze & dismiss', () => {
  it('triggers scheduled radio alarm with sunrise fade-in and prevents duplicate trigger in the same minute', async () => {
    useWebPlayerStore.getState().updateWakeAlarm({
      enabled: true,
      timeHHMM: '07:30',
      daysOfWeek: [4], // Thursday
      stationId: 'radioparadise:mellow',
      fallbackSoundscapeId: 'mountain-creek',
      fadeInMinutes: 3,
      targetVolume: 75,
    });

    // 07:29 -> does not trigger
    const thu0729 = new Date(2026, 11, 10, 7, 29, 45, 0).getTime();
    await useWebPlayerStore.getState().checkWakeAlarmTick(thu0729);
    expect(useWebPlayerStore.getState().alarmRinging).toBe(false);
    expect(mockEngine.playStation).not.toHaveBeenCalled();

    // 07:30 -> triggers live radio with 3m sunrise fade-in to 0.75
    const thu0730 = new Date(2026, 11, 10, 7, 30, 5, 0).getTime();
    await useWebPlayerStore.getState().checkWakeAlarmTick(thu0730);

    const state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmFallbackActive).toBe(false);
    expect(state.activeStation?.id).toBe('radioparadise:mellow');
    expect(mockEngine.startSunriseFadeIn).toHaveBeenCalledWith(0.75, 180_000);
    expect(mockEngine.playStation).toHaveBeenCalledTimes(1);

    // Dismiss within the same 07:30 minute -> should NOT re-trigger at 07:30:40
    useWebPlayerStore.getState().dismissWakeAlarm();
    expect(useWebPlayerStore.getState().alarmRinging).toBe(false);

    await useWebPlayerStore.getState().checkWakeAlarmTick(thu0730 + 35_000);
    expect(useWebPlayerStore.getState().alarmRinging).toBe(false);
    expect(mockEngine.playStation).toHaveBeenCalledTimes(1);
  });

  it('automatically switches to 0-MB procedural fallback soundscape when navigator.onLine === false or live stream fails', async () => {
    setNavigatorOnline(false);

    useWebPlayerStore.getState().updateWakeAlarm({
      enabled: true,
      timeHHMM: '06:45',
      daysOfWeek: [],
      stationId: 'radioparadise:mellow',
      fallbackSoundscapeId: 'gen-eno-ambient',
      fadeInMinutes: 5,
      targetVolume: 65,
    });

    const morning0645 = new Date(2026, 11, 10, 6, 45, 0, 0).getTime();
    await useWebPlayerStore.getState().checkWakeAlarmTick(morning0645);

    let state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmFallbackActive).toBe(true);
    expect(state.activeStation?.id).toBe('soundscape:gen-eno-ambient');
    expect(state.activeStation?.providerId).toBe('soundscape');
    expect(mockEngine.startSunriseFadeIn).toHaveBeenCalledWith(0.65, 300_000);
    expect(mockEngine.playStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'soundscape:gen-eno-ambient' }),
    );

    // Also verify stream-error fallback when online === true but live radio stream rejects
    useWebPlayerStore.getState().dismissWakeAlarm();
    setNavigatorOnline(true);
    mockEngine.playStation.mockRejectedValueOnce(new Error('Stream unreachable'));

    useWebPlayerStore.getState().updateWakeAlarm({
      fallbackSoundscapeId: 'mountain-creek',
    });
    await useWebPlayerStore.getState().triggerWakeAlarmNow();

    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmFallbackActive).toBe(true);
    expect(state.activeStation?.id).toBe('soundscape:mountain-creek');
    expect(mockEngine.playStation).toHaveBeenLastCalledWith(
      expect.objectContaining({ id: 'soundscape:mountain-creek' }),
    );
  });

  it('supports +10m snooze pause/reschedule and clean dismiss', async () => {
    useWebPlayerStore.getState().updateWakeAlarm({
      enabled: true,
      timeHHMM: '07:00',
      snoozeMinutes: 10,
      targetVolume: 70,
    });

    const baseMs = new Date(2026, 11, 10, 7, 0, 0, 0).getTime();
    await useWebPlayerStore.getState().checkWakeAlarmTick(baseMs);
    expect(useWebPlayerStore.getState().alarmRinging).toBe(true);

    // Snooze +10m
    useWebPlayerStore.getState().snoozeWakeAlarm(baseMs);
    let state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(false);
    expect(state.isPlaying).toBe(false);
    expect(state.alarmSnoozedUntilMs).toBe(baseMs + 10 * 60_000);
    expect(mockEngine.cancelSunriseFadeIn).toHaveBeenCalled();
    expect(mockEngine.pause).toHaveBeenCalled();

    // 5 minutes later -> still snoozed
    await useWebPlayerStore.getState().checkWakeAlarmTick(baseMs + 5 * 60_000);
    expect(useWebPlayerStore.getState().alarmRinging).toBe(false);

    // 10 minutes later -> snooze expires and alarm rings again!
    await useWebPlayerStore.getState().checkWakeAlarmTick(baseMs + 10 * 60_000);
    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(true);
    expect(state.alarmSnoozedUntilMs).toBeNull();

    // Dismiss ("I'm Awake") stops alarm and restores target volume
    useWebPlayerStore.getState().dismissWakeAlarm();
    state = useWebPlayerStore.getState();
    expect(state.alarmRinging).toBe(false);
    expect(state.alarmSnoozedUntilMs).toBeNull();
    expect(state.isPlaying).toBe(false);
    expect(state.volume).toBe(0.7);
  });
});

describe('AlarmModal, AlarmRingingBanner & WebPlayerShell UI', () => {
  it('renders mobile-first AlarmModal with apple-glass-card, min-h-[44px] touch targets, controls, and Escape/backdrop close', () => {
    const onClose = vi.fn();
    const onUpdate = vi.fn();
    const onTestFade = vi.fn();

    const fixedNow = new Date(2026, 11, 10, 6, 0, 0, 0).getTime();
    const { container } = render(
      <I18nProvider locale="en">
        <AlarmModal
          open={true}
          onClose={onClose}
          wakeAlarm={{
            ...DEFAULT_WAKE_ALARM_CONFIG,
            enabled: true,
            timeHHMM: '07:30',
            daysOfWeek: [1, 2, 3, 4, 5],
            fadeInMinutes: 3,
            targetVolume: 70,
          }}
          stations={[...getRadioParadiseStations(), ...getSoundscapeStations()]}
          alarmSnoozedUntilMs={null}
          nowMs={fixedNow}
          onUpdateWakeAlarm={onUpdate}
          onTestFade={onTestFade}
        />
      </I18nProvider>,
    );

    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    const dialog = screen.getByRole('dialog', { name: 'Sunrise Wake-Up Radio Alarm' });
    expect(dialog).toBeTruthy();
    expect(screen.getByTestId('alarm-modal-card').className).toContain('apple-glass-card');
    expect(screen.getByTestId('alarm-offline-fallback-badge').textContent).toContain(
      '0-MB Offline Fallback Ready',
    );
    expect(screen.getByTestId('alarm-next-preview').textContent).toContain('1h 30m');

    // Verify >= 44px touch targets
    const touchTargets = [
      screen.getByRole('button', { name: 'Close Sunrise Wake-Up Alarm' }),
      screen.getByTestId('alarm-enable-switch'),
      screen.getByTestId('alarm-time-input'),
      screen.getByTestId('alarm-day-pill-1'),
      screen.getByTestId('alarm-day-pill-0'),
      screen.getByTestId('alarm-station-select'),
      screen.getByTestId('alarm-fallback-select'),
      screen.getByTestId('alarm-fade-pill-1'),
      screen.getByTestId('alarm-fade-pill-3'),
      screen.getByTestId('alarm-fade-pill-5'),
      screen.getByTestId('alarm-volume-slider'),
      screen.getByTestId('alarm-test-fade-button'),
    ];
    for (const el of touchTargets) {
      expect(el.className).toContain('min-h-[44px]');
    }

    fireEvent.click(screen.getByTestId('alarm-fade-pill-5'));
    expect(onUpdate).toHaveBeenCalledWith({ fadeInMinutes: 5 });

    fireEvent.change(screen.getByTestId('alarm-time-input'), { target: { value: '06:45' } });
    expect(onUpdate).toHaveBeenCalledWith({ timeHHMM: '06:45' });

    fireEvent.click(screen.getByTestId('alarm-day-pill-6'));
    expect(onUpdate).toHaveBeenCalledWith({ daysOfWeek: [1, 2, 3, 4, 5, 6] });

    fireEvent.click(screen.getByTestId('alarm-test-fade-button'));
    expect(onTestFade).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('alarm-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('renders AlarmRingingBanner with 48px+ Snooze 10m and I’m Awake buttons, and opens AlarmModal from WebPlayerShell', () => {
    const onSnooze = vi.fn();
    const onDismiss = vi.fn();
    const fallbackStation = getSoundscapeStations().find((s) => s.id === 'soundscape:mountain-creek')!;

    const { container: bannerContainer } = render(
      <I18nProvider locale="en">
        <AlarmRingingBanner
          open={true}
          wakeAlarm={{ ...DEFAULT_WAKE_ALARM_CONFIG, enabled: true }}
          activeStation={fallbackStation}
          fallbackActive={true}
          onSnooze={onSnooze}
          onDismiss={onDismiss}
        />
      </I18nProvider>,
    );

    expect(bannerContainer.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    expect(screen.getByTestId('alarm-ringing-banner')).toBeTruthy();
    expect(screen.getByTestId('alarm-fallback-active-badge').textContent).toContain(
      '0-MB Offline Fallback Active',
    );

    const snoozeBtn = screen.getByTestId('alarm-snooze-button');
    const dismissBtn = screen.getByTestId('alarm-dismiss-button');
    expect(snoozeBtn.className).toContain('min-h-[48px]');
    expect(dismissBtn.className).toContain('min-h-[48px]');
    expect(snoozeBtn.textContent).toContain('Snooze 10m');
    expect(dismissBtn.textContent).toContain("I'm Awake (Stop)");

    fireEvent.click(snoozeBtn);
    expect(onSnooze).toHaveBeenCalledTimes(1);
    fireEvent.click(dismissBtn);
    expect(onDismiss).toHaveBeenCalledTimes(1);

    cleanup();

    // Verify WebPlayerShell header alarm button opens AlarmModal
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ stations: getSoundscapeStations() }),
      }),
    );

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={getSoundscapeStations()} />
      </I18nProvider>,
    );

    const openAlarmBtn = screen.getByTestId('open-alarm-button');
    expect(openAlarmBtn.className).toContain('min-h-[44px]');
    fireEvent.click(openAlarmBtn);
    expect(screen.getByRole('dialog', { name: 'Sunrise Wake-Up Radio Alarm' })).toBeTruthy();

    vi.unstubAllGlobals();
  });
});
