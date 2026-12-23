import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import {
  createEmptyPassportStats,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
} from '@ez2listen/core';

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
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
    setHeadphoneCrossfeed: vi.fn(),
    setTubeWarmth: vi.fn(),
    startOverlay: vi.fn().mockResolvedValue(undefined),
    stopOverlay: vi.fn(),
    setOverlayVolume: vi.fn(),
    playSoundscapeMix: vi.fn().mockResolvedValue(undefined),
    updateSoundscapeMixLayerVolumes: vi.fn(),
    stopSoundscapeMix: vi.fn(),
    playAnalogTunerBurst: vi.fn().mockReturnValue(true),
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
  }),
}));

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => React.createElement('a', { href, ...rest }, children),
}));

import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

const GREEN_CLASS_REGEX =
  /\b(?:bg|text|border|ring|from|to|via|fill|stroke)-(?:green|emerald|lime|teal)-\d{2,3}\b/i;

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');
  useWebPlayerStore.setState({
    lobbySafeLocked: false,
    activeStation: null,
    activeMixLayers: [],
    activeMixName: null,
    overlayLayers: [],
    sleepTimerMinutes: null,
    sleepEndsAtMs: null,
    preferredCountryCode: null,
    listeningPassport: {
      ...createEmptyPassportStats(new Date(2026, 11, 20, 12, 0, 0)),
      totalListeningMinutes: 120,
      countryMinutes: { RO: 24, CH: 5 },
    },
  });

  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/passport/recommendations')) {
        return new Response(
          JSON.stringify({
            countryCode: 'RO',
            countryName: 'Romania',
            guide: {
              countryCode: 'RO',
              region: 'Europe',
              signatureGenres: ['Muzică Populară', 'Folclor Românesc'],
              editorialTagline: 'Authentic Romanian folk heritage.',
              curatedStationHints: [],
              representativeTags: ['folclor'],
              localMusicTags: ['populara'],
            },
            stations: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ stations: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }),
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('WebPlayerShell 3-Section Segmented Pill (Genres, Passport & Folk, 0-MB Studio)', () => {
  const catalog = [
    ...getSoundscapeStations(),
    ...getRadioParadiseStations(),
    ...getCuratedZeroAdStations(),
  ];

  it('defaults to clean Genre Search without WorldLocalRadioSection or soundscape categories', () => {
    const { container } = render(
      <I18nProvider locale="en">
        <WebPlayerShell
          initialStations={catalog}
          initialDetectedCountryCode="RO"
        />
      </I18nProvider>,
    );

    expect(screen.getByTestId('shell-section-tabs')).toBeTruthy();
    expect(screen.getByTestId('mobile-section-tabs')).toBeTruthy();

    // Radio-only genres visible; Sleep & Rain / Travel & Flight / Local Radio excluded
    expect(screen.getByRole('button', { name: /Chill & Lo-Fi/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /Jazz & Lounge/i })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Sleep & Rain/i })).toBeNull();
    expect(screen.queryByRole('button', { name: /Travel & Flight/i })).toBeNull();
    expect(screen.queryByTestId('world-local-radio-section')).toBeNull();
    expect(screen.getByTestId('teleport-controls')).toBeTruthy();

    // No green classes in Genre Search view
    expect(container.querySelector('main')?.innerHTML ?? '').not.toMatch(GREEN_CLASS_REGEX);
  });

  it('switches cleanly to Passport & Folk (with Folklore default tab + stamps) and Passport overview/duel/leaderboard', async () => {
    const { container } = render(
      <I18nProvider locale="ro">
        <WebPlayerShell
          initialStations={catalog}
          initialDetectedCountryCode="RO"
        />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByTestId('section-tab-passport'));

    expect(screen.getByTestId('virtual-passport-section')).toBeTruthy();
    expect(screen.getByTestId('world-local-radio-section')).toBeTruthy();
    expect(screen.getByTestId('folklore-stamp-status').textContent).toContain('24m ștampilat');
    expect(screen.getByTestId('folklore-region-ALL')).toBeTruthy();
    expect(screen.getByTestId('folklore-region-Europe')).toBeTruthy();
    expect(screen.queryByTestId('country-sort-tourism')).toBeNull();
    expect(screen.queryByTestId('country-sort-population')).toBeNull();
    expect(screen.queryByTestId('country-sort-alphabetical')).toBeNull();

    // Alphabetical ordering and listened country differentiation
    const countryList = screen.getByTestId('world-country-list');
    const firstCountryBtn = countryList.querySelector('button');
    expect(firstCountryBtn?.getAttribute('data-testid')).toBe('world-country-btn-AL');
    expect(screen.getByTestId('world-country-btn-RO').getAttribute('data-listened')).toBe('true');
    expect(screen.getByTestId('world-country-btn-CH').getAttribute('data-listened')).toBe('true');
    expect(screen.getByTestId('world-country-btn-AL').getAttribute('data-listened')).toBe('false');

    // Switch to Passport & Badges tab
    fireEvent.click(screen.getByTestId('passport-section-tab-overview'));
    expect(screen.queryByTestId('world-local-radio-section')).toBeNull();
    expect(screen.getByRole('heading', { name: /Insigne/i })).toBeTruthy();

    // Zero green classes in Passport & Folk view
    expect(container.querySelector('main')?.innerHTML ?? '').not.toMatch(GREEN_CLASS_REGEX);
  });

  it('switches to 0-MB Studio via desktop or mobile tabs, renders 4 generative engines, mixer, and Sleep Timer', () => {
    const { container } = render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={catalog} />
      </I18nProvider>,
    );

    fireEvent.click(screen.getByTestId('mobile-section-tab-studio'));

    expect(screen.getByTestId('generated-studio-section')).toBeTruthy();
    expect(screen.getByTestId('studio-engine-gen-eno-ambient')).toBeTruthy();
    expect(screen.getByTestId('studio-engine-gen-lofi-rhodes')).toBeTruthy();
    expect(screen.getByTestId('studio-engine-gen-deep-space')).toBeTruthy();
    expect(screen.getByTestId('studio-engine-gen-singing-bowls')).toBeTruthy();

    // Sleep timer button updates store
    fireEvent.click(screen.getByTestId('studio-sleep-30'));
    expect(useWebPlayerStore.getState().sleepTimerMinutes).toBe(30);

    // Zero green classes in 0-MB Studio view
    expect(container.querySelector('main')?.innerHTML ?? '').not.toMatch(GREEN_CLASS_REGEX);
  });

  it('lands directly in 0-MB Studio and disables other sections when ?preset=lobby-safe is active', () => {
    render(
      <I18nProvider locale="en">
        <WebPlayerShell
          initialStations={getSoundscapeStations()}
          initialPreset="lobby-safe"
        />
      </I18nProvider>,
    );

    expect(screen.getByTestId('generated-studio-section')).toBeTruthy();
    expect((screen.getByTestId('section-tab-genres') as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByTestId('section-tab-passport') as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByTestId('section-tab-studio') as HTMLButtonElement).disabled).toBe(false);
  });
});
