import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  advancePomodoroPhase,
  createInitialPomodoroState,
  formatPomodoroCountdown,
  getCuratedZeroAdStations,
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

import FocusPomodoroRadioPage, {
  generateMetadata,
} from '../src/app/focus-pomodoro-radio/page';
import {
  FOCUS_POMODORO_CANONICAL_URL,
  buildFocusPomodoroJsonLd,
} from '../src/lib/seo/json-ld';
import sitemap from '../src/app/sitemap';
import { GET as getLlmsTxt } from '../src/app/llms.txt/route';
import { GET as getLlmsFullTxt } from '../src/app/llms-full.txt/route';
import { PomodoroTimerModal } from '../src/components/PomodoroTimerModal';
import { I18nProvider } from '../src/lib/i18n/context';
import { SITE_BASE_URL } from '../src/lib/i18n/locales';
import {
  POMODORO_DEFAULT_FOCUS_OVERLAY,
  POMODORO_FOCUS_SOUNDSCAPE_PROFILES,
  useWebPlayerStore,
} from '../src/lib/web-store';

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
    pomodoroFocusLayers: [...POMODORO_DEFAULT_FOCUS_OVERLAY],
    pomodoroPreFocusVolume: null,
    pomodoroPreFocusOverlayVolume: null,
    pomodoroManagedOverlay: false,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Pomodoro timer state transitions & formatting', () => {
  it('formats remaining seconds cleanly and cycles idle -> focus -> short_break -> ... -> long_break', () => {
    expect(formatPomodoroCountdown(1500)).toBe('25:00');
    expect(formatPomodoroCountdown(65)).toBe('01:05');
    expect(formatPomodoroCountdown(0)).toBe('00:00');

    let state = createInitialPomodoroState('classic-25-5');
    expect(state.isActive).toBe(false);
    expect(state.phase).toBe('focus');
    expect(state.currentCycleIndex).toBe(1);

    // Cycle 1 focus -> short_break
    state = advancePomodoroPhase({ ...state, isActive: true });
    expect(state.phase).toBe('short_break');
    expect(state.completedFocusCycles).toBe(1);

    // short_break -> Cycle 2 focus
    state = advancePomodoroPhase(state);
    expect(state.phase).toBe('focus');
    expect(state.currentCycleIndex).toBe(2);

    // Cycle 2 -> short_break -> Cycle 3 -> short_break -> Cycle 4 -> long_break
    state = advancePomodoroPhase(state); // 2 -> sb
    state = advancePomodoroPhase(state); // sb -> 3
    state = advancePomodoroPhase(state); // 3 -> sb
    state = advancePomodoroPhase(state); // sb -> 4
    expect(state.phase).toBe('focus');
    expect(state.currentCycleIndex).toBe(4);

    state = advancePomodoroPhase(state); // 4 -> long_break
    expect(state.phase).toBe('long_break');
    expect(state.completedFocusCycles).toBe(4);
    expect(state.remainingSeconds).toBe(state.config.longBreakMinutes * 60);
  });
});

describe('useWebPlayerStore chosen focus soundscape & audio transitions', () => {
  it('persists chosen focus soundscape, ducks radio on focus, restores on break, and updates live overlay when switched mid-focus', () => {
    const radioStation = getCuratedZeroAdStations()[0]!;
    const brownRainProfile = POMODORO_FOCUS_SOUNDSCAPE_PROFILES.find(
      (p) => p.id === 'brown-rain',
    )!;
    const lofiProfile = POMODORO_FOCUS_SOUNDSCAPE_PROFILES.find(
      (p) => p.id === 'lofi-rhodes',
    )!;

    useWebPlayerStore.setState({
      activeStation: radioStation,
      isPlaying: true,
      volume: 0.85,
      overlayVolume: 0.35,
      overlayLayers: [],
    });

    // Choose Brown Noise + Rain before starting
    useWebPlayerStore.getState().setPomodoroFocusLayers(brownRainProfile.layers);
    expect(useWebPlayerStore.getState().pomodoroFocusLayers).toEqual([...brownRainProfile.layers]);

    // Start Pomodoro -> ducks radio, starts Brown Noise + Rain overlay, plays chime
    useWebPlayerStore.getState().startPomodoro();
    let state = useWebPlayerStore.getState();
    expect(state.volume).toBeLessThan(0.85);
    expect(state.overlayLayers).toEqual([...brownRainProfile.layers]);
    expect(mockEngine.startOverlay).toHaveBeenCalledWith([...brownRainProfile.layers]);
    expect(mockEngine.playSingingBowlChime).toHaveBeenCalledTimes(1);

    // Switch soundscape mid-focus to Lo-Fi Rhodes Study -> live overlay updates immediately
    useWebPlayerStore.getState().setPomodoroFocusLayers(lofiProfile.layers);
    state = useWebPlayerStore.getState();
    expect(state.pomodoroFocusLayers).toEqual([...lofiProfile.layers]);
    expect(state.overlayLayers).toEqual([...lofiProfile.layers]);
    expect(mockEngine.startOverlay).toHaveBeenLastCalledWith([...lofiProfile.layers]);

    // Skip to break -> chimes & restores radio volume to 0.85, eases overlay
    useWebPlayerStore.getState().skipPomodoroPhase();
    state = useWebPlayerStore.getState();
    expect(state.pomodoro.phase).toBe('short_break');
    expect(state.volume).toBe(0.85);
    expect(mockEngine.setVolume).toHaveBeenLastCalledWith(0.85);
    expect(mockEngine.playSingingBowlChime).toHaveBeenCalledTimes(2);
  });
});

describe('PomodoroTimerModal mobile-first UI, soundscape profiles & transition feedback', () => {
  it('renders 44px touch targets, safe-area bottom padding, zero green classes, soundscape presets, and transition status', () => {
    const onSelectFocusLayers = vi.fn();

    const { container, rerender } = render(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(PomodoroTimerModal, {
          open: true,
          onClose: () => {},
          pomodoro: {
            ...createInitialPomodoroState('classic-25-5'),
            isActive: true,
            isRunning: true,
            phase: 'focus',
          },
          autoFocusAmbience: true,
          chimeEnabled: true,
          focusLayers: POMODORO_DEFAULT_FOCUS_OVERLAY,
          onSelectFocusLayers,
          onStart: () => {},
          onPause: () => {},
          onResume: () => {},
          onReset: () => {},
          onSkipPhase: () => {},
          onSelectPreset: () => {},
          onToggleAutoFocusAmbience: () => {},
          onToggleChimeEnabled: () => {},
        }),
      ),
    );

    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);

    const card = screen.getByTestId('pomodoro-panel-card');
    expect(card.className).toContain('apple-glass-card');
    expect(card.className).toContain('overflow-x-hidden');
    expect(card.className).toContain('rounded-t-2xl');
    expect(card.className).toContain('pb-[max(1rem,env(safe-area-inset-bottom))]');

    // Verify transition feedback banner in focus phase
    const statusEl = screen.getByTestId('pomodoro-audio-transition-status');
    expect(statusEl.textContent).toContain('Focus Audio Active');

    // Verify all 6 focus soundscape profile buttons have 44px touch targets
    for (const profile of POMODORO_FOCUS_SOUNDSCAPE_PROFILES) {
      const btn = screen.getByTestId(`pomodoro-soundscape-profile-${profile.id}`);
      expect(btn.className).toContain('min-h-[44px]');
    }

    fireEvent.click(screen.getByTestId('pomodoro-soundscape-profile-lofi-rhodes'));
    expect(onSelectFocusLayers).toHaveBeenCalledWith([
      { id: 'gen-lofi-rhodes', gain: 70 },
    ]);

    // Guide link routes to /focus-pomodoro-radio
    const guideLink = screen.getByRole('link', { name: /Guide/i });
    expect(guideLink.getAttribute('href')).toBe('/focus-pomodoro-radio');
    expect(guideLink.className).toContain('min-h-[44px]');

    // Break phase transition status
    rerender(
      React.createElement(
        I18nProvider,
        { locale: 'en' },
        React.createElement(PomodoroTimerModal, {
          open: true,
          onClose: () => {},
          pomodoro: {
            ...createInitialPomodoroState('classic-25-5'),
            isActive: true,
            isRunning: true,
            phase: 'short_break',
          },
          autoFocusAmbience: true,
          chimeEnabled: true,
          focusLayers: POMODORO_DEFAULT_FOCUS_OVERLAY,
          onSelectFocusLayers,
          onStart: () => {},
          onPause: () => {},
          onResume: () => {},
          onReset: () => {},
          onSkipPhase: () => {},
          onSelectPreset: () => {},
          onToggleAutoFocusAmbience: () => {},
          onToggleChimeEnabled: () => {},
        }),
      ),
    );
    expect(screen.getByTestId('pomodoro-audio-transition-status').textContent).toContain(
      'Break Audio Restored',
    );
  });
});

describe('/focus-pomodoro-radio SSR route, JSON-LD, sitemap & LLM discovery', () => {
  it('exports canonical metadata, WebApplication/HowTo/FAQPage/BreadcrumbList JSON-LD, deep-links, and registers in sitemap + llms.txt', async () => {
    const meta = generateMetadata();
    expect(meta.title).toContain('Focus Pomodoro Radio');
    expect(meta.alternates?.canonical).toBe(FOCUS_POMODORO_CANONICAL_URL);
    expect(meta.openGraph?.url).toBe(`${SITE_BASE_URL}/focus-pomodoro-radio`);
    expect(meta.twitter).toBeDefined();

    const jsonLd = buildFocusPomodoroJsonLd();
    expect(jsonLd['@context']).toBe('https://schema.org');
    const graph = jsonLd['@graph'] as Array<Record<string, unknown>>;
    expect(graph.some((node) => node['@type'] === 'WebApplication')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'HowTo')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'FAQPage')).toBe(true);
    expect(graph.some((node) => node['@type'] === 'BreadcrumbList')).toBe(true);

    const { container } = render(React.createElement(FocusPomodoroRadioPage));
    expect(container.innerHTML).not.toMatch(GREEN_CLASS_REGEX);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toContain(
      'Focus Pomodoro Radio',
    );
    expect(container.querySelectorAll('details').length).toBeGreaterThanOrEqual(4);
    expect(container.innerHTML).toContain('/?pomodoro=25-5&amp;overlay=binaural-40hz:60,soft-rain:35');
    expect(container.innerHTML).toContain('/?pomodoro=50-10&amp;overlay=binaural-40hz:65,pink-noise:35');

    const sitemapUrls = new Set(sitemap().map((entry) => entry.url));
    expect(sitemapUrls.has(`${SITE_BASE_URL}/focus-pomodoro-radio`)).toBe(true);

    const llmsBody = await getLlmsTxt().text();
    const llmsFullBody = await getLlmsFullTxt().text();
    expect(llmsBody).toContain('https://ez2listen.com/focus-pomodoro-radio');
    expect(llmsFullBody).toContain('/focus-pomodoro-radio');
  });
});
