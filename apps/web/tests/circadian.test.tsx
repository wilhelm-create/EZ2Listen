import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  DEFAULT_CIRCADIAN_SLOTS,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  sanitizeCircadianSlots,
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

import { CircadianScheduleModal } from '../src/components/CircadianScheduleModal';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

const allStations = [
  ...getSoundscapeStations(),
  ...getRadioParadiseStations(),
  ...getCuratedZeroAdStations(),
];

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ stations: allStations }),
    }),
  );

  useWebPlayerStore.setState({
    stations: allStations,
    activeStation: null,
    nowPlaying: null,
    isPlaying: false,
    isBuffering: false,
    volume: 0.85,
    muted: false,
    crossfadeMs: 1200,
    overlayLayers: [],
    overlayVolume: 0.35,
    lobbySafeLocked: false,
    alarmRinging: false,
    circadianEnabled: false,
    circadianSlots: sanitizeCircadianSlots(DEFAULT_CIRCADIAN_SLOTS),
    circadianPausedSlotId: null,
    circadianLastAppliedSlotId: null,
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  cleanup();
});

describe('useWebPlayerStore Circadian Auto-Mood transitions & manual override pause', () => {
  it('does not auto-switch while paused or disabled, and smoothly transitions across all 4 slots when playing', async () => {
    const store = useWebPlayerStore.getState();

    // Disabled -> no-op even when playing
    useWebPlayerStore.setState({ isPlaying: true });
    await store.checkCircadianScheduleTick(new Date(2026, 11, 10, 7, 15, 0));
    expect(mockEngine.playStation).not.toHaveBeenCalled();

    // Enabled but paused -> no-op
    store.setCircadianEnabled(true);
    useWebPlayerStore.setState({ isPlaying: false });
    await store.checkCircadianScheduleTick(new Date(2026, 11, 10, 7, 15, 0));
    expect(mockEngine.playStation).not.toHaveBeenCalled();

    // Start playing -> 07:15 applies Morning (swiss:jazz + cozy-bistro:35) with smooth crossfade
    useWebPlayerStore.setState({ isPlaying: true, crossfadeMs: 0 });
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 7, 15, 0));

    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:jazz');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'cozy-bistro', gain: 35 }]);
    expect(useWebPlayerStore.getState().circadianLastAppliedSlotId).toBe('morning');
    expect(mockEngine.setCrossfadeMs).toHaveBeenCalledWith(1500);
    expect(mockEngine.startOverlay).toHaveBeenCalledWith([{ id: 'cozy-bistro', gain: 35 }]);

    // Repeated tick inside same Morning slot (08:45) does not re-trigger playStation
    mockEngine.playStation.mockClear();
    mockEngine.startOverlay.mockClear();
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 8, 45, 0));
    expect(mockEngine.playStation).not.toHaveBeenCalled();
    expect(mockEngine.startOverlay).not.toHaveBeenCalled();

    // 10:05 -> transitions to Focus (swiss:classic + binaural-40hz:40)
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 10, 5, 0));
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:classic');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'binaural-40hz', gain: 40 }]);
    expect(useWebPlayerStore.getState().circadianLastAppliedSlotId).toBe('focus');

    // 18:30 -> transitions to Evening (fip:live, clears overlay)
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 18, 30, 0));
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('fip:live');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([]);
    expect(mockEngine.stopOverlay).toHaveBeenCalled();
    expect(useWebPlayerStore.getState().circadianLastAppliedSlotId).toBe('evening');

    // 22:15 & 02:30 -> transitions to Night (soundscape:gen-eno-ambient + soft-rain:45) across midnight
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 22, 15, 0));
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('soundscape:gen-eno-ambient');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'soft-rain', gain: 45 }]);
    expect(useWebPlayerStore.getState().circadianLastAppliedSlotId).toBe('night');

    mockEngine.playStation.mockClear();
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 11, 2, 30, 0));
    expect(mockEngine.playStation).not.toHaveBeenCalled();
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('soundscape:gen-eno-ambient');
  });

  it('pauses auto-switching for the current slot when user manually picks a different station and resumes automatically in the next slot', async () => {
    useWebPlayerStore.getState().setCircadianEnabled(true);
    useWebPlayerStore.setState({ isPlaying: true });

    // 07:30 -> Morning slot applied (swiss:jazz)
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 7, 30, 0));
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:jazz');
    expect(useWebPlayerStore.getState().circadianPausedSlotId).toBeNull();

    // User manually picks Radio Paradise Rock Mix at 08:00
    const rockStation = allStations.find((s) => s.id === 'radioparadise:rock')!;
    expect(rockStation).toBeDefined();
    await useWebPlayerStore.getState().playStation(rockStation);

    expect(useWebPlayerStore.getState().activeStation?.id).toBe('radioparadise:rock');
    expect(useWebPlayerStore.getState().circadianPausedSlotId).toBe('morning');

    // Subsequent ticks within Morning (08:30, 09:55) stay paused on user's manual station
    mockEngine.playStation.mockClear();
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 8, 30, 0));
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 9, 55, 0));
    expect(mockEngine.playStation).not.toHaveBeenCalled();
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('radioparadise:rock');
    expect(useWebPlayerStore.getState().circadianPausedSlotId).toBe('morning');

    // Time crosses into Focus slot (10:00) -> clears manual pause and auto-switches to swiss:classic
    await useWebPlayerStore.getState().checkCircadianScheduleTick(new Date(2026, 11, 10, 10, 0, 0));
    expect(useWebPlayerStore.getState().circadianPausedSlotId).toBeNull();
    expect(useWebPlayerStore.getState().circadianLastAppliedSlotId).toBe('focus');
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:classic');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'binaural-40hz', gain: 40 }]);
  });

  it('supports updateCircadianSlot, applyCircadianSlotNow, and resetCircadianDefaults', async () => {
    const store = useWebPlayerStore.getState();

    store.updateCircadianSlot('evening', {
      startHour: 17,
      endHour: 23,
      stationId: 'radioparadise:mellow',
      overlayLayers: [{ id: 'vinyl-crackle', gain: 30 }],
    });

    const updatedEvening = useWebPlayerStore
      .getState()
      .circadianSlots.find((s) => s.id === 'evening');
    expect(updatedEvening).toMatchObject({
      id: 'evening',
      startHour: 17,
      endHour: 23,
      stationId: 'radioparadise:mellow',
      overlayLayers: [{ id: 'vinyl-crackle', gain: 30 }],
    });

    await useWebPlayerStore
      .getState()
      .applyCircadianSlotNow('evening', new Date(2026, 11, 10, 19, 0, 0));
    expect(useWebPlayerStore.getState().isPlaying).toBe(true);
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('radioparadise:mellow');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'vinyl-crackle', gain: 30 }]);

    useWebPlayerStore.getState().resetCircadianDefaults();
    expect(useWebPlayerStore.getState().circadianSlots).toEqual(DEFAULT_CIRCADIAN_SLOTS);
    expect(useWebPlayerStore.getState().circadianPausedSlotId).toBeNull();
  });
});

describe('CircadianScheduleModal & WebPlayerShell UI', () => {
  it('renders mobile-first dialog, 24h timeline bar, 4 editable slot cards, Apply Now, Reset Defaults, and Escape/backdrop close', () => {
    const onClose = vi.fn();
    const onToggleEnabled = vi.fn();
    const onUpdateSlot = vi.fn();
    const onApplySlotNow = vi.fn();
    const onResetDefaults = vi.fn();

    const { container } = render(
      <I18nProvider locale="en">
        <CircadianScheduleModal
          open={true}
          onClose={onClose}
          circadianEnabled={true}
          circadianSlots={DEFAULT_CIRCADIAN_SLOTS}
          circadianPausedSlotId={null}
          stations={allStations}
          nowDate={new Date(2026, 11, 10, 23, 30, 0)}
          onToggleEnabled={onToggleEnabled}
          onUpdateSlot={onUpdateSlot}
          onApplySlotNow={onApplySlotNow}
          onResetDefaults={onResetDefaults}
        />
      </I18nProvider>,
    );

    const dialog = screen.getByRole('dialog');
    expect(dialog).toBeTruthy();
    const modalCardClass = screen.getByTestId('circadian-modal-card').className;
    expect(modalCardClass).toContain('apple-glass-card');
    expect(modalCardClass).toContain('pb-[max(1rem,env(safe-area-inset-bottom))]');
    expect(modalCardClass).toContain('sm:pb-6');
    expect(screen.getByTestId('circadian-slot-card-morning').className).toContain('min-w-0');
    expect(screen.getByTestId('circadian-master-switch').innerHTML).toContain(
      'motion-reduce:transition-none',
    );
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    // 24-hour timeline bar highlights Night (22..6) at 23:30 including overnight wrap hours 0..5 and 22..23
    expect(screen.getByTestId('circadian-timeline')).toBeTruthy();
    expect(screen.getByTestId('circadian-current-hour-marker')).toBeTruthy();
    expect(screen.getByTestId('circadian-timeline-hour-2').getAttribute('data-slot-id')).toBe(
      'night',
    );
    expect(screen.getByTestId('circadian-timeline-hour-2').getAttribute('data-active-slot')).toBe(
      'true',
    );
    expect(screen.getByTestId('circadian-timeline-hour-8').getAttribute('data-slot-id')).toBe(
      'morning',
    );
    expect(screen.getByTestId('circadian-timeline-hour-14').getAttribute('data-slot-id')).toBe(
      'focus',
    );
    expect(screen.getByTestId('circadian-timeline-hour-20').getAttribute('data-slot-id')).toBe(
      'evening',
    );
    expect(screen.getByTestId('circadian-timeline-hour-23').getAttribute('data-slot-id')).toBe(
      'night',
    );

    // Master switch & 4 slot cards
    fireEvent.click(screen.getByTestId('circadian-master-switch'));
    expect(onToggleEnabled).toHaveBeenCalledWith(false);

    for (const slotId of ['morning', 'focus', 'evening', 'night'] as const) {
      expect(screen.getByTestId(`circadian-slot-card-${slotId}`)).toBeTruthy();
      expect(
        screen.getByTestId(`circadian-slot-apply-${slotId}`).className,
      ).toContain('min-h-[44px]');
    }
    expect(screen.getByTestId('circadian-slot-card-night').getAttribute('data-active')).toBe(
      'true',
    );

    // Edit Morning start/end hour, station, overlay, and toggle
    fireEvent.change(screen.getByTestId('circadian-slot-start-morning'), {
      target: { value: '7' },
    });
    expect(onUpdateSlot).toHaveBeenCalledWith('morning', { startHour: 7 });

    fireEvent.change(screen.getByTestId('circadian-slot-end-morning'), {
      target: { value: '11' },
    });
    expect(onUpdateSlot).toHaveBeenCalledWith('morning', { endHour: 11 });

    fireEvent.change(screen.getByTestId('circadian-slot-station-evening'), {
      target: { value: 'radioparadise:mellow' },
    });
    expect(onUpdateSlot).toHaveBeenCalledWith('evening', { stationId: 'radioparadise:mellow' });

    fireEvent.change(screen.getByTestId('circadian-slot-overlay-evening'), {
      target: { value: 'soft-rain:45' },
    });
    expect(onUpdateSlot).toHaveBeenCalledWith('evening', {
      overlayLayers: [{ id: 'soft-rain', gain: 45 }],
    });

    fireEvent.change(screen.getByTestId('circadian-slot-overlay-morning'), {
      target: { value: '' },
    });
    expect(onUpdateSlot).toHaveBeenCalledWith('morning', { overlayLayers: [] });

    fireEvent.click(screen.getByTestId('circadian-slot-toggle-focus'));
    expect(onUpdateSlot).toHaveBeenCalledWith('focus', { enabled: false });

    // Apply Now & Reset Defaults
    fireEvent.click(screen.getByTestId('circadian-slot-apply-morning'));
    expect(onApplySlotNow).toHaveBeenCalledWith('morning');

    fireEvent.click(screen.getByTestId('circadian-reset-defaults-button'));
    expect(onResetDefaults).toHaveBeenCalledTimes(1);

    // Escape & backdrop close
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('circadian-modal-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('integrates trigger button, active slot badge, and 30s playback tick interval in WebPlayerShell', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 10, 9, 59, 45, 0));

    useWebPlayerStore.setState({
      isPlaying: true,
      activeStation: allStations.find((s) => s.id === 'radioparadise:main') ?? null,
    });

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={allStations} />
      </I18nProvider>,
    );

    const triggerBtn = screen.getByTestId('open-circadian-button');
    expect(triggerBtn.className).toContain('min-h-[44px]');
    fireEvent.click(triggerBtn);

    expect(screen.getByTestId('circadian-modal-card')).toBeTruthy();

    // Toggle Master Auto-Mood ON at 09:59:45 -> immediately applies Morning (swiss:jazz)
    await act(async () => {
      fireEvent.click(screen.getByTestId('circadian-master-switch'));
    });

    expect(useWebPlayerStore.getState().circadianEnabled).toBe(true);
    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:jazz');
    expect(screen.getByTestId('circadian-active-pill-badge').textContent).toBe('Morning');

    // Advance 30s across the 10:00 boundary (to 10:00:15) -> 30s ticker auto-switches to Focus (swiss:classic)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(useWebPlayerStore.getState().activeStation?.id).toBe('swiss:classic');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([{ id: 'binaural-40hz', gain: 40 }]);
  });

  it('activates circadian auto-mood and opens modal on ?circadian=1 deep-link', () => {
    window.history.replaceState({}, '', '/?circadian=1');

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={allStations} />
      </I18nProvider>,
    );

    expect(useWebPlayerStore.getState().circadianEnabled).toBe(true);
    expect(screen.getByTestId('circadian-modal-card')).toBeTruthy();

    window.history.replaceState({}, '', '/');
  });
});
