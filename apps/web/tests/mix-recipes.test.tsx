import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  CURATED_MIX_RECIPES,
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  type SoundscapeMixLayer,
  type Station,
} from '@ez2listen/core';

const engineMocks = vi.hoisted(() => ({
  playStation: vi.fn().mockResolvedValue(undefined),
  playSoundscapeMix: vi.fn().mockResolvedValue(undefined),
  updateSoundscapeMixLayerVolumes: vi.fn(),
  startOverlay: vi.fn().mockResolvedValue(undefined),
  stopOverlay: vi.fn(),
  setOverlayVolume: vi.fn(),
  stop: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn().mockResolvedValue(undefined),
  setMuted: vi.fn(),
  setVolume: vi.fn(),
  setEqBands: vi.fn(),
  setEqBandGain: vi.fn(),
  cancelSleepFadeOut: vi.fn(),
  startSleepFadeOut: vi.fn(),
  subscribe: vi.fn(() => () => {}),
  setMediaSessionNavigationHandlers: vi.fn(),
  updateMediaSessionMetadata: vi.fn(),
  getLiveFrequencyData: vi.fn(() => null),
  getFrequencyData: vi.fn(() => new Uint8Array(64)),
}));

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => engineMocks,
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

import { MixBuilderModal } from '../src/components/MixBuilderModal';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { I18nProvider } from '../src/lib/i18n/context';
import { useWebPlayerStore } from '../src/lib/web-store';

const ALL_STATIONS: Station[] = [
  ...getSoundscapeStations(),
  ...getRadioParadiseStations(),
  ...getCuratedZeroAdStations(),
];

const FIP_STATION = ALL_STATIONS.find((s) => s.id === 'fip:live')!;
const SWISS_JAZZ_STATION = ALL_STATIONS.find((s) => s.id === 'swiss:jazz')!;

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes('/api/stations')) {
      return new Response(
        JSON.stringify({ stations: ALL_STATIONS, count: ALL_STATIONS.length }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.includes('/api/geo')) {
      return new Response(
        JSON.stringify({ countryCode: 'RO', source: 'geo-header' }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.includes('/api/now-playing')) {
      return new Response(
        JSON.stringify({
          stationId: 'fip:live',
          track: null,
          isAdBreak: false,
          source: 'none',
          cachedAtIso: new Date().toISOString(),
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    return new Response(JSON.stringify({ stations: [] }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  });

  useWebPlayerStore.setState({
    stations: ALL_STATIONS,
    activeStation: null,
    nowPlaying: null,
    isPlaying: false,
    isBuffering: false,
    activeMixLayers: [],
    activeMixName: null,
    overlayLayers: [],
    overlayVolume: 0.35,
    lobbySafeLocked: false,
    customStations: [],
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('MixBuilderModal Curated Recipes grid, Copy Share Link, and inline SVG QR', () => {
  it('renders all 7 Curated Recipes in a mobile-first apple-glass-card grid with >=44px touch targets', () => {
    const onPlayMix = vi.fn();

    render(
      <I18nProvider locale="en">
        <MixBuilderModal
          open
          onClose={vi.fn()}
          activeMixLayers={[{ id: 'brown-noise', gain: 80 }]}
          activeMixName="Custom Mix"
          isPlayingMix={false}
          onPlayMix={onPlayMix}
          onUpdateLayerVolumes={vi.fn()}
          onStopMix={vi.fn()}
        />
      </I18nProvider>,
    );

    const grid = screen.getByTestId('curated-recipes-grid');
    expect(grid.className).toContain('grid-cols-1');
    expect(grid.className).toContain('sm:grid-cols-2');

    for (const recipe of CURATED_MIX_RECIPES) {
      const card = screen.getByTestId(`curated-recipe-${recipe.id}`);
      expect(card.textContent).toContain(recipe.name);
      expect(card.className).toContain('apple-glass-card');
      expect(card.className).toContain('min-h-[44px]');
      expect(card.className).toContain('min-w-0');
    }

    // Tap pure 0-MB recipe: Tokyo Midnight Study
    fireEvent.click(screen.getByTestId('curated-recipe-tokyo-midnight-study'));
    expect(onPlayMix).toHaveBeenCalledWith(
      [
        { id: 'binaural-40hz', gain: 55 },
        { id: 'soft-rain', gain: 40 },
        { id: 'gen-lofi-rhodes', gain: 70 },
      ],
      'Tokyo Midnight Study',
    );

    expect(screen.getByTestId('mix-share-url-code').textContent).toBe(
      'https://ez2listen.com/?mix=binaural-40hz:55,soft-rain:40,gen-lofi-rhodes:70',
    );
  });

  it('plays station + overlay when tapping a station-paired recipe and shares ?station=...&overlay=... via Copy + SVG QR', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const onPlayMix = vi.fn();
    const onPlayRecipeWithStation = vi.fn();

    render(
      <I18nProvider locale="en">
        <MixBuilderModal
          open
          onClose={vi.fn()}
          activeMixLayers={[]}
          activeMixName={null}
          isPlayingMix={false}
          stations={ALL_STATIONS}
          onPlayMix={onPlayMix}
          onPlayRecipeWithStation={onPlayRecipeWithStation}
          onUpdateLayerVolumes={vi.fn()}
          onStopMix={vi.fn()}
        />
      </I18nProvider>,
    );

    // Tap Rainy Paris Café (paired with FIP — Live)
    fireEvent.click(screen.getByTestId('curated-recipe-rainy-paris-cafe'));

    expect(onPlayRecipeWithStation).toHaveBeenCalledTimes(1);
    expect(onPlayRecipeWithStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fip:live' }),
      [
        { id: 'cozy-bistro', gain: 65 },
        { id: 'soft-rain', gain: 55 },
      ],
      'Rainy Paris Café',
    );

    const expectedShareUrl =
      'https://ez2listen.com/?station=fip:live&overlay=cozy-bistro:65,soft-rain:55';
    expect(screen.getByTestId('mix-share-url-code').textContent).toBe(expectedShareUrl);

    // Copy Share Link button
    const copyButton = screen.getByTestId('copy-mix-share-link');
    expect(copyButton.className).toContain('min-h-[44px]');
    fireEvent.click(copyButton);
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expectedShareUrl);
    });

    // Inline toggleable scannable SVG QR code
    expect(screen.queryByTestId('mix-share-qr-svg')).toBeNull();
    const qrToggle = screen.getByTestId('toggle-mix-qr-button');
    expect(qrToggle.getAttribute('aria-expanded')).toBe('false');

    fireEvent.click(qrToggle);
    expect(qrToggle.getAttribute('aria-expanded')).toBe('true');

    const qrSvg = screen.getByTestId('mix-share-qr-svg');
    expect(qrSvg.tagName.toLowerCase()).toBe('svg');
    expect(qrSvg.getAttribute('data-qr-url')).toBe(expectedShareUrl);
    expect(Number(qrSvg.getAttribute('data-qr-modules'))).toBeGreaterThanOrEqual(29);
    const pathEl = qrSvg.querySelector('path');
    expect(pathEl?.getAttribute('d')?.length).toBeGreaterThan(100);

    // Toggle off hides QR cleanly
    fireEvent.click(qrToggle);
    expect(screen.queryByTestId('mix-share-qr-svg')).toBeNull();
  });

  it('automatically reflects an already-active live station + ambience overlay in Share Link and QR', () => {
    const activeOverlay: SoundscapeMixLayer[] = [
      { id: 'warm-fireplace', gain: 70 },
      { id: 'mountain-creek', gain: 45 },
    ];

    render(
      <I18nProvider locale="en">
        <MixBuilderModal
          open
          onClose={vi.fn()}
          activeMixLayers={[]}
          activeMixName={null}
          isPlayingMix={false}
          activeStation={SWISS_JAZZ_STATION}
          overlayLayers={activeOverlay}
          stations={ALL_STATIONS}
          onPlayMix={vi.fn()}
          onUpdateLayerVolumes={vi.fn()}
          onStopMix={vi.fn()}
        />
      </I18nProvider>,
    );

    const expectedUrl =
      'https://ez2listen.com/?station=swiss:jazz&overlay=warm-fireplace:70,mountain-creek:45';
    expect(screen.getByTestId('mix-share-url-code').textContent).toBe(expectedUrl);

    fireEvent.click(screen.getByTestId('toggle-mix-qr-button'));
    expect(screen.getByTestId('mix-share-qr-svg').getAttribute('data-qr-url')).toBe(expectedUrl);
  });
});

describe('WebPlayerShell ?station=...&overlay=... initial load auto-application', () => {
  it('automatically applies both the station and ambience overlay layers from SSR initialStationParam + initialOverlayParam', async () => {
    render(
      <I18nProvider locale="en">
        <WebPlayerShell
          initialStations={ALL_STATIONS}
          initialStationParam="fip:live"
          initialOverlayParam="soft-rain:65,cozy-bistro:35"
        />
      </I18nProvider>,
    );

    await waitFor(() => {
      const state = useWebPlayerStore.getState();
      expect(state.activeStation?.id).toBe('fip:live');
      expect(state.overlayLayers).toEqual([
        { id: 'soft-rain', gain: 65 },
        { id: 'cozy-bistro', gain: 35 },
      ]);
    });

    expect(engineMocks.startOverlay).toHaveBeenCalledWith([
      { id: 'soft-rain', gain: 65 },
      { id: 'cozy-bistro', gain: 35 },
    ]);
    expect(engineMocks.playStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fip:live', name: FIP_STATION.name }),
    );
  });

  it('parses ?station=...&overlay=... from window.location.search on client load and applies station + overlay', async () => {
    window.history.replaceState(
      {},
      '',
      '/?station=radioparadise:mellow&overlay=vinyl-crackle:60,cozy-bistro:45',
    );

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={ALL_STATIONS} />
      </I18nProvider>,
    );

    await waitFor(() => {
      const state = useWebPlayerStore.getState();
      expect(state.activeStation?.id).toBe('radioparadise:mellow');
      expect(state.overlayLayers).toEqual([
        { id: 'vinyl-crackle', gain: 60 },
        { id: 'cozy-bistro', gain: 45 },
      ]);
    });

    expect(engineMocks.startOverlay).toHaveBeenCalledWith([
      { id: 'vinyl-crackle', gain: 60 },
      { id: 'cozy-bistro', gain: 45 },
    ]);
    expect(engineMocks.playStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'radioparadise:mellow' }),
    );
  });

  it('parses ?recipe=<id> from window.location.search on client load and applies curated station + overlay', async () => {
    window.history.replaceState({}, '', '/?recipe=rainy-paris-cafe');

    render(
      <I18nProvider locale="en">
        <WebPlayerShell initialStations={ALL_STATIONS} />
      </I18nProvider>,
    );

    await waitFor(() => {
      const state = useWebPlayerStore.getState();
      expect(state.activeStation?.id).toBe('fip:live');
      expect(state.overlayLayers).toEqual([
        { id: 'cozy-bistro', gain: 65 },
        { id: 'soft-rain', gain: 55 },
      ]);
    });

    expect(engineMocks.startOverlay).toHaveBeenCalledWith([
      { id: 'cozy-bistro', gain: 65 },
      { id: 'soft-rain', gain: 55 },
    ]);
    expect(engineMocks.playStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'fip:live' }),
    );
  });
});
