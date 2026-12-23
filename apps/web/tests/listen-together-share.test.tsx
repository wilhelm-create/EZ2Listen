import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  getCuratedZeroAdStations,
  getRadioParadiseStations,
  getSoundscapeStations,
  type NowPlayingTrack,
  type Station,
} from '@ez2listen/core';

let engineListener: ((state: Record<string, unknown>) => void) | null = null;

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
  subscribe: vi.fn((listener: (state: Record<string, unknown>) => void) => {
    engineListener = listener;
    return () => {
      if (engineListener === listener) {
        engineListener = null;
      }
    };
  }),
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

import { GET as getStationsRoute } from '../src/app/api/stations/route';
import { generateMetadata as generateHomeMetadata } from '../src/app/(site)/page';
import { generateMetadata as generateLocaleHomeMetadata } from '../src/app/[locale]/page';
import { WebPlayerShell } from '../src/components/WebPlayerShell';
import { WebShareModal } from '../src/components/WebShareModal';
import { I18nProvider } from '../src/lib/i18n/context';
import { resolveSharedStation } from '../src/lib/resolve-shared-station';
import { useWebPlayerStore } from '../src/lib/web-store';

const ALL_STATIONS: Station[] = [
  ...getSoundscapeStations(),
  ...getRadioParadiseStations(),
  ...getCuratedZeroAdStations(),
];
const RP_MAIN = ALL_STATIONS.find((s) => s.id === 'radioparadise:main')!;
const RB_UUID = '96200d0b-0601-11e8-ae97-52543be04c81';
const RB_STATION: Station = {
  id: `radiobrowser:${RB_UUID}`,
  providerId: 'radiobrowser',
  remoteId: RB_UUID,
  name: 'Bucuresti FM Demo',
  countryCode: 'RO',
  adFreeTier: 'unverified_commercial',
  tags: ['pop', 'romania'],
  streams: [
    {
      url: 'https://stream.example.com/bucuresti.mp3',
      protocol: 'icecast',
      codec: 'MP3',
      bitrateKbps: 128,
      label: 'MP3 128 kbps',
    },
  ],
};
const SAMPLE_TRACK: NowPlayingTrack = {
  canonicalKey: 'massive attack::teardrop',
  title: 'Teardrop',
  artist: 'Massive Attack',
  rawStreamTitle: 'Massive Attack - Teardrop',
  stationId: RP_MAIN.id,
  stationName: RP_MAIN.name,
  providerId: RP_MAIN.providerId,
  startedAtIso: '2026-12-23T10:00:00.000Z',
};

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
  window.history.replaceState({}, '', '/');

  vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (url.includes(`/byuuid/${RB_UUID}`)) {
      return new Response(
        JSON.stringify([
          {
            stationuuid: RB_UUID,
            name: RB_STATION.name,
            url_resolved: RB_STATION.streams[0]!.url,
            codec: 'MP3',
            bitrate: 128,
            countrycode: 'RO',
            tags: 'pop,romania',
          },
        ]),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.includes('/api/stations?id=')) {
      const parsed = new URL(url, 'https://ez2listen.com');
      const id = parsed.searchParams.get('id');
      if (id === RB_STATION.id || id === RB_UUID) {
        return new Response(
          JSON.stringify({ station: RB_STATION, stations: [RB_STATION], count: 1 }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ station: null, stations: [], count: 0 }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      });
    }
    if (url.includes('/api/stations')) {
      return new Response(
        JSON.stringify({ stations: ALL_STATIONS, count: ALL_STATIONS.length }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.includes('/api/now-playing')) {
      return new Response(
        JSON.stringify({
          stationId: RP_MAIN.id,
          track: SAMPLE_TRACK,
          isAdBreak: false,
          source: 'provider',
          cachedAtIso: new Date().toISOString(),
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      );
    }
    if (url.includes('/api/passport/recommendations')) {
      return new Response(
        JSON.stringify({
          countryCode: 'RO',
          countryName: 'Romania',
          genres: [],
          stations: [],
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
    autoplayBlocked: false,
    streamErrorPrompt: null,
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

describe('Listen Together resolver and /api/stations?id=', () => {
  it('resolves curated stations, soundscapes, Romania fallbacks, and RadioBrowser UUIDs', async () => {
    const rp = await resolveSharedStation('radioparadise:main');
    expect(rp?.id).toBe('radioparadise:main');

    const sc = await resolveSharedStation('brown-noise', { lobbySafeOnly: true });
    expect(sc?.id).toBe('soundscape:brown-noise');

    const blockedInLobby = await resolveSharedStation('radioparadise:main', {
      lobbySafeOnly: true,
    });
    expect(blockedInLobby).toBeNull();

    const ro = await resolveSharedStation('radiobrowser:ro-cultural');
    expect(ro?.name).toBe('Radio România Cultural');

    const rb = await resolveSharedStation(`radiobrowser:${RB_UUID}`, {
      fetchImpl: globalThis.fetch,
    });
    expect(rb?.id).toBe(RB_STATION.id);
    expect(rb?.name).toBe(RB_STATION.name);

    // Regression check: shared slugs ('jazz') must resolve strictly by canonical ID first
    const swissJazz = await resolveSharedStation('swiss:jazz');
    expect(swissJazz?.id).toBe('swiss:jazz');
    const fipJazz = await resolveSharedStation('fip:jazz');
    expect(fipJazz?.id).toBe('fip:jazz');
  });

  it('returns matching station or null via GET /api/stations?id=...', async () => {
    const foundRes = await getStationsRoute(
      new Request('https://ez2listen.com/api/stations?id=radioparadise:main'),
    );
    const foundBody = (await foundRes.json()) as { station: Station | null; count: number };
    expect(foundBody.count).toBe(1);
    expect(foundBody.station?.id).toBe('radioparadise:main');

    const rbRes = await getStationsRoute(
      new Request(`https://ez2listen.com/api/stations?id=${encodeURIComponent(RB_STATION.id)}`),
    );
    const rbBody = (await rbRes.json()) as { station: Station | null; count: number };
    expect(rbBody.count).toBe(1);
    expect(rbBody.station?.id).toBe(RB_STATION.id);

    const missingRes = await getStationsRoute(
      new Request('https://ez2listen.com/api/stations?id=nonexistent-station-xyz'),
    );
    const missingBody = (await missingRes.json()) as { station: Station | null; count: number };
    expect(missingBody.count).toBe(0);
    expect(missingBody.station).toBeNull();
  });
});

describe('WebShareModal Listen Together experience (RO)', () => {
  it('renders Romanian Listen Together message, builds ?station=...&together=1, copies link & invite, supports navigator.share, and defaults Host QR OFF', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const shareFn = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    Object.defineProperty(navigator, 'share', {
      value: shareFn,
      configurable: true,
    });

    render(
      <I18nProvider locale="ro">
        <WebShareModal
          open
          onClose={vi.fn()}
          track={SAMPLE_TRACK}
          station={RP_MAIN}
        />
      </I18nProvider>,
    );

    const expectedStationParam = RP_MAIN.id;
    const expectedQuery = `?station=${expectedStationParam}&together=1`;

    const dialog = screen.getByRole('dialog');
    expect(dialog.textContent).toContain('Ascultăm împreună aceeași muzică');
    expect(dialog.textContent).toContain('Teardrop');
    expect(dialog.textContent).toContain(expectedQuery);

    const checkbox = screen.getByRole('checkbox') as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    fireEvent.click(screen.getByTestId('copy-direct-station-link'));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        expect.stringContaining(`/ro${expectedQuery}`),
      );
    });

    fireEvent.click(screen.getByTestId('copy-listen-together-invite'));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(
        expect.stringContaining('Ascultăm împreună aceeași muzică'),
      );
    });

    fireEvent.click(screen.getByTestId('native-share-link-button'));
    await waitFor(() => {
      expect(shareFn).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining(`/ro${expectedQuery}`),
          text: expect.stringContaining('Ascultăm împreună aceeași muzică'),
        }),
      );
    });
  });
});

describe('WebPlayerShell Listen Together arrival, autoplay block, and dock share button', () => {
  it('auto-tunes shared station once, displays Listen Together banner + live track, and exposes dock share button', async () => {
    window.history.replaceState({}, '', '/?station=radioparadise:main&together=1');

    render(
      <I18nProvider locale="ro">
        <WebPlayerShell
          initialStations={ALL_STATIONS}
          initialSharedStation={RP_MAIN}
          initialSharedNowPlaying={SAMPLE_TRACK}
          initialTogetherMode
        />
      </I18nProvider>,
    );

    await waitFor(() => {
      expect(engineMocks.playStation).toHaveBeenCalledTimes(1);
    });
    expect(engineMocks.playStation).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'radioparadise:main' }),
    );

    const banner = screen.getByTestId('listen-together-banner');
    expect(banner.textContent).toContain('Ascultăm împreună aceeași muzică');
    expect(banner.textContent).toContain('Massive Attack — Teardrop');

    const dockShareBtn = screen.getByTestId('dock-share-button');
    expect(dockShareBtn).toBeTruthy();
  });

  it('shows one-tap Listen Together button without streamErrorPrompt when autoplay is blocked', async () => {
    render(
      <I18nProvider locale="ro">
        <WebPlayerShell
          initialStations={ALL_STATIONS}
          initialStationParam={RB_STATION.id}
          initialSharedStation={RB_STATION}
          initialSharedNowPlaying={{
            ...SAMPLE_TRACK,
            stationId: RB_STATION.id,
            stationName: RB_STATION.name,
          }}
          initialTogetherMode
        />
      </I18nProvider>,
    );

    await waitFor(() => {
      expect(engineMocks.playStation).toHaveBeenCalledTimes(1);
    });

    act(() => {
      engineListener?.({
        status: 'paused',
        isPlaying: false,
        isBuffering: false,
        autoplayBlocked: true,
        dspActive: false,
        adShieldActive: false,
        activeStationId: RB_STATION.id,
        activeStreamUrl: RB_STATION.streams[0]!.url,
        volume: 0.85,
        muted: false,
        stationGainDb: 0,
        crossfadeMs: 0,
        crossfeedPreset: 'off',
        warmthMode: 'off',
        isPreviewPlaying: false,
        currentTimeSec: 0,
        durationSec: 0,
      });
    });

    expect(useWebPlayerStore.getState().autoplayBlocked).toBe(true);
    expect(useWebPlayerStore.getState().streamErrorPrompt).toBeNull();

    const playBtn = screen.getByTestId('listen-together-play-btn');
    expect(playBtn.textContent).toContain('Ascultă acum împreună');

    fireEvent.click(playBtn);
    await waitFor(() => {
      expect(engineMocks.playStation).toHaveBeenCalledTimes(2);
    });
  });

  it('returns Listen Together dynamic metadata for ?station=... and defaults when omitted', async () => {
    const defaultMeta = await generateHomeMetadata({ searchParams: Promise.resolve({}) });
    expect(JSON.stringify(defaultMeta.openGraph?.images)).not.toContain(
      '/api/og/listen-together',
    );

    const sharedEnMeta = await generateHomeMetadata({
      searchParams: Promise.resolve({ station: 'radioparadise:main', together: '1' }),
    });
    expect(String(sharedEnMeta.openGraph?.title)).toContain(RP_MAIN.name);
    expect(JSON.stringify(sharedEnMeta.openGraph?.images)).toContain(
      '/api/og/listen-together?station=',
    );

    const sharedRoMeta = await generateLocaleHomeMetadata({
      params: Promise.resolve({ locale: 'ro' }),
      searchParams: Promise.resolve({ station: 'radioparadise:main', together: '1' }),
    });
    expect(String(sharedRoMeta.openGraph?.title)).toContain('Ascultăm împreună');
    expect(String(sharedRoMeta.description)).toContain('Ascultăm împreună aceeași muzică');
    expect(JSON.stringify(sharedRoMeta.openGraph?.images)).toContain('locale=ro');
  });
});
