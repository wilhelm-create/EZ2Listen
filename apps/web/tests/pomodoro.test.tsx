import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  createInitialPomodoroState,
  getCuratedZeroAdStations,
  getSoundscapeStations,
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
  playSingingBowlChime: vi.fn().mockReturnValue(true),
  cancelSleepFadeOut: vi.fn(),
  startSleepFadeOut: vi.fn(),
  subscribe: vi.fn(() => () => {}),
  setMediaSessionNavigationHandlers: vi.fn(),
  updateMediaSessionMetadata: vi.fn(),
  getState: () => ({
    isPlaying: false,
    isBuffering: false,
    dspActive: false,
    adShieldActive: false,
    isPreviewPlaying: false,
    currentTimeSec: 0,
    durationSec: 0,
  }),
};

vi.mock('../src/lib/web-audio-engine', async () => {
  const actual = await vi.importActual<typeof import('../src/lib/web-audio-engine')>(
    '../src/lib/web-audio-engine',
  );
  return {
    ...actual,
    getWebAudioEngine: () => mockEngine,
    playSingingBowlChime: vi.fn((customCtx?: AudioContext | null, dest?: AudioNode | null) => {
      if (customCtx !== undefined) {
        return actual.playSingingBowlChime(customCtx, dest);
      }
      return mockEngine.playSingingBowlChime();
    }),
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

vi.mock('next/script', () => ({
  default: ({
    id,
    type,
    dangerouslySetInnerHTML,
  }: {
    id?: string;
    type?: string;
    dangerouslySetInnerHTML?: { __html: string };
  }) =>
    React.createElement('script', {
      id,
      type,
      dangerouslySetInnerHTML,
    }),
}));

import PomodoroFocusRadioPage, {
  generateMetadata,
} from '../src/app/pomodoro-focus-radio/page';
import { buildPomodoroFocusJsonLd } from '../src/lib/seo/json-ld';
import sitemap from '../src/app/sitemap';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';
import { PomodoroPanel } from '../src/components/PomodoroPanel';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { SITE_BASE_URL } from '../src/lib/i18n/locales';
import { playSingingBowlChime } from '../src/lib/web-audio-engine';
import { POMODORO_DEFAULT_FOCUS_OVERLAY, useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

beforeEach(() => {
  vi.clearAllMocks();
  window.history.replaceState({}, '', '/');
  useWebPlayerStore.setState({
    activeStation: null,
    activeOfflinePackId: null,
    activeMixLayers: [],
    overlayLayers: [],
    overlayVolume: 0.35,
    volume: 0.85,
    muted: false,
    lobbySafeLocked: false,
    pomodoro: createInitialPomodoroState('classic-25-5'),
    pomodoroAutoFocusAmbience: true,
    pomodoroChimeEnabled: true,
    pomodoroPreFocusVolume: null,
    pomodoroPreFocusOverlayVolume: null,
    pomodoroManagedOverlay: false,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe('Offline Web Audio Tibetan Singing Bowl Chime', () => {
  it('synthesizes a gentle ~2.5s multi-partial sine harmonic bell with soft attack and exponential decay', () => {
    const createdOscillators: Array<{
      type: string;
      freq: number;
      startedAt: number;
      stoppedAt: number;
    }> = [];
    const exponentialDecays: number[] = [];

    const mockDestination = {} as AudioDestinationNode;
    const mockCtx = {
      currentTime: 10,
      destination: mockDestination,
      createGain: vi.fn(() => ({
        gain: {
          value: 1,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn((_val: number, endTime: number) => {
            exponentialDecays.push(endTime);
          }),
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      })),
      createOscillator: vi.fn(() => {
        const record = { type: 'sine', freq: 0, startedAt: -1, stoppedAt: -1 };
        createdOscillators.push(record);
        return {
          get type() {
            return record.type;
          },
          set type(val: string) {
            record.type = val;
          },
          frequency: {
            value: 0,
            setValueAtTime: vi.fn((hz: number) => {
              record.freq = hz;
            }),
          },
          connect: vi.fn(),
          start: vi.fn((when: number) => {
            record.startedAt = when;
          }),
          stop: vi.fn((when: number) => {
            record.stoppedAt = when;
          }),
          onended: null,
        };
      }),
    } as unknown as AudioContext;

    const ok = playSingingBowlChime(mockCtx);
    expect(ok).toBe(true);
    expect(createdOscillators.length).toBe(4);
    for (const osc of createdOscillators) {
      expect(osc.type).toBe('sine');
      expect(osc.freq).toBeGreaterThan(200);
      expect(osc.startedAt).toBe(10);
      expect(osc.stoppedAt).toBeGreaterThan(10.8);
      expect(osc.stoppedAt).toBeLessThanOrEqual(12.6);
    }
    // Longest partial decays over 2.5 seconds (10 + 2.5 = 12.5)
    expect(Math.max(...exponentialDecays)).toBeCloseTo(12.5, 2);
  });
});

describe('useWebPlayerStore Pomodoro state & audio automation', () => {
  it('auto-layers 40Hz + Soft Rain and ducks radio in focus, chimes + eases overlay + restores radio on break, and resets cleanly', () => {
    const radioStation = getCuratedZeroAdStations()[0]!;
    useWebPlayerStore.setState({
      activeStation: radioStation,
      isPlaying: true,
      volume: 0.85,
      overlayVolume: 0.35,
      overlayLayers: [],
    });

    // 1. Start Pomodoro (25/5 focus)
    useWebPlayerStore.getState().startPomodoro();
    let state = useWebPlayerStore.getState();
    expect(state.pomodoro.isActive).toBe(true);
    expect(state.pomodoro.isRunning).toBe(true);
    expect(state.pomodoro.phase).toBe('focus');
    expect(state.pomodoro.remainingSeconds).toBe(1500);
    expect(state.overlayLayers).toEqual([...POMODORO_DEFAULT_FOCUS_OVERLAY]);
    expect(state.volume).toBeLessThan(0.85);
    expect(mockEngine.playSingingBowlChime).toHaveBeenCalledTimes(1);
    expect(mockEngine.startOverlay).toHaveBeenCalledWith([...POMODORO_DEFAULT_FOCUS_OVERLAY]);

    // 2. Pause & Resume
    useWebPlayerStore.getState().pausePomodoro();
    expect(useWebPlayerStore.getState().pomodoro.isRunning).toBe(false);
    useWebPlayerStore.getState().tickPomodoro(10);
    expect(useWebPlayerStore.getState().pomodoro.remainingSeconds).toBe(1500);

    useWebPlayerStore.getState().resumePomodoro();
    expect(useWebPlayerStore.getState().pomodoro.isRunning).toBe(true);

    // 3. Tick to completion -> transitions to short_break, plays chime, eases overlay down, restores radio volume!
    useWebPlayerStore.getState().tickPomodoro(1500);
    state = useWebPlayerStore.getState();
    expect(state.pomodoro.phase).toBe('short_break');
    expect(state.pomodoro.remainingSeconds).toBe(300);
    expect(state.pomodoro.completedFocusCycles).toBe(1);
    expect(state.volume).toBe(0.85);
    expect(state.overlayVolume).toBeLessThan(0.35);
    expect(mockEngine.playSingingBowlChime).toHaveBeenCalledTimes(2);
    expect(mockEngine.setVolume).toHaveBeenLastCalledWith(0.85);

    // 4. Skip break -> returns to focus (cycle 2), re-ducks radio & restores focus overlay volume
    useWebPlayerStore.getState().skipPomodoroPhase();
    state = useWebPlayerStore.getState();
    expect(state.pomodoro.phase).toBe('focus');
    expect(state.pomodoro.currentCycleIndex).toBe(2);
    expect(state.volume).toBeLessThan(0.85);
    expect(state.overlayVolume).toBeGreaterThanOrEqual(0.35);
    expect(mockEngine.playSingingBowlChime).toHaveBeenCalledTimes(3);

    // 5. Reset restores baseline radio volume, baseline overlay volume, and clears auto-managed overlay
    useWebPlayerStore.getState().resetPomodoro();
    state = useWebPlayerStore.getState();
    expect(state.pomodoro.isActive).toBe(false);
    expect(state.pomodoro.isRunning).toBe(false);
    expect(state.pomodoro.phase).toBe('focus');
    expect(state.volume).toBe(0.85);
    expect(state.overlayVolume).toBe(0.35);
    expect(state.overlayLayers).toEqual([]);
    expect(mockEngine.stopOverlay).toHaveBeenCalled();
  });
});

describe('PomodoroPanel & WebPlayerShell mobile-first UI + ?pomodoro= deep-links', () => {
  it('renders PomodoroPanel with apple-glass-card, min-h-[44px] touch targets, preset selector, cycle dots, toggles, and Escape/backdrop close', () => {
    const onClose = vi.fn();
    const onSelectPreset = vi.fn();
    const onToggleAmbience = vi.fn();
    const onToggleChime = vi.fn();

    const { container } = render(
      <I18nProvider locale="en">
        <PomodoroPanel
          open={true}
          onClose={onClose}
          pomodoro={{
            ...createInitialPomodoroState('classic-25-5'),
            isActive: true,
            isRunning: true,
            completedFocusCycles: 2,
            currentCycleIndex: 3,
          }}
          autoFocusAmbience={true}
          chimeEnabled={true}
          onStart={() => {}}
          onPause={() => {}}
          onResume={() => {}}
          onReset={() => {}}
          onSkipPhase={() => {}}
          onSelectPreset={onSelectPreset}
          onToggleAutoFocusAmbience={onToggleAmbience}
          onToggleChimeEnabled={onToggleChime}
        />
      </I18nProvider>,
    );

    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    const dialog = screen.getByRole('dialog', { name: 'Focus Pomodoro Audio Timer' });
    expect(dialog).toBeTruthy();
    expect(screen.getByTestId('pomodoro-panel-card').className).toContain('apple-glass-card');
    expect(screen.getByTestId('pomodoro-panel-countdown').textContent).toBe('25:00');

    // Verify 4 cycle dots (2 completed)
    expect(screen.getByTestId('pomodoro-cycle-dot-1').getAttribute('data-completed')).toBe('true');
    expect(screen.getByTestId('pomodoro-cycle-dot-2').getAttribute('data-completed')).toBe('true');
    expect(screen.getByTestId('pomodoro-cycle-dot-3').getAttribute('data-completed')).toBe('false');
    expect(screen.getByTestId('pomodoro-cycle-dot-4').getAttribute('data-completed')).toBe('false');

    // Verify 44px touch targets across controls
    const touchControls = [
      screen.getByRole('button', { name: 'Close Focus Pomodoro Timer' }),
      screen.getByTestId('pomodoro-pause-button'),
      screen.getByTestId('pomodoro-skip-button'),
      screen.getByTestId('pomodoro-reset-button'),
      screen.getByTestId('pomodoro-preset-classic-25-5'),
      screen.getByTestId('pomodoro-preset-deep-50-10'),
      screen.getByTestId('pomodoro-preset-sprint-15-3'),
      screen.getByTestId('pomodoro-preset-custom'),
      screen.getByTestId('pomodoro-toggle-ambience'),
      screen.getByTestId('pomodoro-toggle-chime'),
    ];
    for (const control of touchControls) {
      expect(control.className).toContain('min-h-[44px]');
    }

    fireEvent.click(screen.getByTestId('pomodoro-preset-deep-50-10'));
    expect(onSelectPreset).toHaveBeenCalledWith('deep-50-10');

    fireEvent.click(screen.getByTestId('pomodoro-toggle-ambience'));
    expect(onToggleAmbience).toHaveBeenCalledWith(false);

    fireEvent.click(screen.getByTestId('pomodoro-toggle-chime'));
    expect(onToggleChime).toHaveBeenCalledWith(false);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTestId('pomodoro-panel-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('wires ?pomodoro=50-10 deep-link in WebPlayerShell, ticks live countdown pill every 1s, and re-opens panel on pill tap', () => {
    vi.useFakeTimers();
    const soundscapes = getSoundscapeStations();

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/stations')) {
        return new Response(
          JSON.stringify({ stations: soundscapes, count: soundscapes.length }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({}), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    });

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={soundscapes} initialPomodoroParam="50-10" />
      </I18nProvider>,
    );

    // Deep-link configures Deep Work 50/10 and opens PomodoroPanel automatically
    expect(screen.getByRole('dialog', { name: 'Focus Pomodoro Audio Timer' })).toBeTruthy();
    expect(screen.getByTestId('pomodoro-panel-countdown').textContent).toBe('50:00');

    // Start Pomodoro and close panel
    fireEvent.click(screen.getByTestId('pomodoro-start-button'));
    fireEvent.click(screen.getByRole('button', { name: 'Close Focus Pomodoro Timer' }));
    expect(screen.queryByRole('dialog', { name: 'Focus Pomodoro Audio Timer' })).toBeNull();

    // Compact live countdown pill appears in the player bar and ticks every second
    const livePill = screen.getByTestId('pomodoro-countdown-pill');
    expect(livePill.className).toContain('min-h-[44px]');
    expect(livePill.textContent).toContain('50:00');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByTestId('pomodoro-countdown-pill').textContent).toContain('49:57');

    // One tap on the live countdown pill re-opens PomodoroPanel
    fireEvent.click(screen.getByTestId('pomodoro-countdown-pill'));
    expect(screen.getByRole('dialog', { name: 'Focus Pomodoro Audio Timer' })).toBeTruthy();
    expect(screen.getByTestId('pomodoro-panel-countdown').textContent).toBe('49:57');
  });
});

describe('/pomodoro-focus-radio SSR route, JSON-LD, sitemap & LLM discovery', () => {
  it('exports canonical metadata, WebApplication/HowTo/FAQPage/BreadcrumbList JSON-LD, preset deep-links, and registers in sitemap + llms.txt', async () => {
    const meta = generateMetadata();
    expect(meta.title).toContain('Pomodoro Focus Radio');
    expect(meta.alternates?.canonical).toBe(`${SITE_BASE_URL}/pomodoro-focus-radio`);
    expect(meta.openGraph?.url).toBe(`${SITE_BASE_URL}/pomodoro-focus-radio`);
    expect(meta.twitter).toBeDefined();

    const jsonLd = buildPomodoroFocusJsonLd();
    expect(jsonLd['@context']).toBe('https://schema.org');
    const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;
    expect(graph.some((node) => node['@type'] === 'WebApplication')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'HowTo')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'FAQPage')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);

    const { container } = render(<PomodoroFocusRadioPage />);
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Pomodoro Focus Radio Timer',
    );
    expect(container.querySelectorAll('details').length).toBeGreaterThanOrEqual(4);
    expect(container.innerHTML).toContain('/?pomodoro=25-5&amp;overlay=binaural-40hz:60,soft-rain:40');
    expect(container.innerHTML).toContain('/?pomodoro=50-10&amp;overlay=binaural-40hz:65');

    // Verify sitemap registration
    const sitemapUrls = new Set(sitemap().map((entry) => entry.url));
    expect(sitemapUrls.has(`${SITE_BASE_URL}/pomodoro-focus-radio`)).toBe(true);

    // Verify llms.txt and llms-full.txt registration
    const llmsBody = await getLlmsTxt().text();
    const llmsFullBody = await getLlmsFullTxt().text();
    expect(llmsBody).toContain('https://ez2listen.com/pomodoro-focus-radio');
    expect(llmsFullBody).toContain('/pomodoro-focus-radio');
    expect(llmsFullBody).toContain('?pomodoro=25-5&overlay=binaural-40hz:60,soft-rain:40');
  });
});
