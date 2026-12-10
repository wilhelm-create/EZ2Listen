import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import type { NowPlayingApiResponse, ProviderId, Station } from '@ez2listen/core';
import {
  createLiveCardMetadataClient,
  dedupeEligibleStations,
  FAST_CARD_METADATA_PROVIDERS,
  formatLiveCardTrackLabel,
  formatLiveCardTrackPreview,
  formatLiveTrackPreview,
  isEligibleLiveCardStation,
  isFastCardMetadataProvider,
  useLiveCardMetadata,
  type LiveCardTrackPreview,
} from '../src/lib/live-card-metadata';

function makeStation(
  id: string,
  providerId: ProviderId,
  overrides: Partial<Station> = {},
): Station {
  return {
    id,
    providerId,
    remoteId: id,
    slug: id.replace(/:/g, '-'),
    name: `Station ${id}`,
    adFreeTier: 'verified_zero_ads',
    tags: ['music'],
    streams: [
      {
        url: `https://stream.example.com/${encodeURIComponent(id)}.mp3`,
        codec: 'MP3',
        bitrateKbps: 192,
      },
    ],
    ...overrides,
  };
}

function makeNowPlayingResponse(
  stationId: string,
  providerId: ProviderId,
  artist: string,
  title: string,
  isAdBreak = false,
): Response {
  const body: NowPlayingApiResponse = {
    stationId,
    track: isAdBreak
      ? null
      : {
          canonicalKey: `${artist.toLowerCase()}::${title.toLowerCase()}`,
          artist,
          title,
          rawStreamTitle: `${artist} - ${title}`,
          stationId,
          stationName: `Station ${stationId}`,
          providerId,
          startedAtIso: '2026-12-10T12:00:00.000Z',
        },
    isAdBreak,
    source: 'json',
    cachedAtIso: '2026-12-10T12:00:00.000Z',
  };

  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('live-card-metadata pure helpers', () => {
  it('identifies fast-metadata providers and eligible stations with streams', () => {
    const expectedFast: ProviderId[] = [
      'radioparadise',
      'somafm',
      'fip',
      'francemusique',
      'swiss',
      'nts',
    ];
    for (const provider of expectedFast) {
      expect(FAST_CARD_METADATA_PROVIDERS.has(provider)).toBe(true);
      expect(isFastCardMetadataProvider(provider)).toBe(true);
      expect(isEligibleLiveCardStation(makeStation(`s:${provider}`, provider))).toBe(true);
    }

    expect(isFastCardMetadataProvider('soundscape')).toBe(false);
    expect(isFastCardMetadataProvider('radiobrowser')).toBe(false);
    expect(isFastCardMetadataProvider('custom')).toBe(false);
    expect(
      isEligibleLiveCardStation(
        makeStation('radioparadise:empty', 'radioparadise', { streams: [] }),
      ),
    ).toBe(false);
  });

  it('dedupes eligible stations while preserving order', () => {
    const s1 = makeStation('radioparadise:main', 'radioparadise');
    const s2 = makeStation('somafm:groovesalad', 'somafm');
    const ineligible = makeStation('soundscape:rain', 'soundscape');

    const result = dedupeEligibleStations([s1, ineligible, s2, s1, s2]);
    expect(result.map((s) => s.id)).toEqual(['radioparadise:main', 'somafm:groovesalad']);
  });

  it('formats Artist — Title previews and truncates cleanly', () => {
    expect(formatLiveTrackPreview({ artist: '  Boards   of Canada ', title: ' Roygbiv ' })).toBe(
      'Boards of Canada — Roygbiv',
    );
    expect(formatLiveCardTrackPreview({ artist: 'Khruangbin', title: 'Time' })).toBe(
      'Khruangbin — Time',
    );
    expect(formatLiveCardTrackLabel({ artist: '', title: 'Only Title' })).toBe('Only Title');
    expect(formatLiveCardTrackLabel({ artist: 'Only Artist', title: '' })).toBe('Only Artist');
    expect(formatLiveCardTrackLabel({ artist: '', title: '' })).toBeNull();
    expect(formatLiveCardTrackLabel(null)).toBeNull();

    const truncated = formatLiveTrackPreview(
      { artist: 'Very Long Artist Name', title: 'Very Long Track Title Beyond Limit' },
      20,
    );
    expect(truncated).not.toBeNull();
    expect((truncated ?? '').length).toBeLessThanOrEqual(20);
    expect(truncated?.endsWith('…')).toBe(true);
  });
});

describe('LiveCardMetadataClient caching, batching, concurrency & fallback', () => {
  it('dedupes repeated station requests and serves cached results within TTL', async () => {
    let nowMs = 1_000_000;
    const fetcher = vi.fn(async () =>
      makeNowPlayingResponse('radioparadise:main', 'radioparadise', 'Nils Frahm', 'Says'),
    );

    const client = createLiveCardMetadataClient({
      ttlMs: 45_000,
      minRequestIntervalMs: 0,
      fetcher,
      now: () => nowMs,
      isActive: () => true,
    });

    const rp = makeStation('radioparadise:main', 'radioparadise');
    client.requestStations([rp, rp, rp]);
    client.requestStations([rp]);
    await client.flushPendingForTest();

    expect(fetcher).toHaveBeenCalledTimes(1);
    const snapshot = client.getSnapshot(['radioparadise:main']);
    expect(snapshot['radioparadise:main']?.preview).toBe('Nils Frahm — Says');

    // Within TTL: no additional fetch
    nowMs += 20_000;
    client.requestStations([rp]);
    await client.flushPendingForTest();
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Past TTL: refreshes
    nowMs += 30_000;
    client.requestStations([rp]);
    await client.flushPendingForTest();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('bounds concurrency and forwards streamUrl for swiss stations', async () => {
    let inFlightCount = 0;
    let maxObservedConcurrency = 0;
    const requestedUrls: string[] = [];

    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      requestedUrls.push(url);
      inFlightCount += 1;
      maxObservedConcurrency = Math.max(maxObservedConcurrency, inFlightCount);
      await new Promise((resolve) => setTimeout(resolve, 15));
      inFlightCount -= 1;

      const parsed = new URL(url, 'https://ez2listen.com');
      const stationId = parsed.searchParams.get('stationId') ?? 'unknown';
      const providerId = (parsed.searchParams.get('providerId') ?? 'custom') as ProviderId;
      return makeNowPlayingResponse(stationId, providerId, 'Artist', `Track ${stationId}`);
    });

    const client = createLiveCardMetadataClient({
      maxConcurrent: 2,
      batchSize: 4,
      minRequestIntervalMs: 0,
      fetcher,
      isActive: () => true,
    });

    const stations = [
      makeStation('swiss:jazz', 'swiss', {
        streams: [{ url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128', codec: 'MP3', bitrateKbps: 128 }],
      }),
      makeStation('somafm:groovesalad', 'somafm'),
      makeStation('fip:live', 'fip'),
      makeStation('nts:1', 'nts'),
      makeStation('francemusique:main', 'francemusique'),
    ];

    client.requestStations(stations);
    await client.flushPendingForTest();

    expect(fetcher).toHaveBeenCalledTimes(5);
    expect(maxObservedConcurrency).toBeLessThanOrEqual(2);
    expect(requestedUrls[0]).toContain('providerId=swiss');
    expect(requestedUrls[0]).toContain(
      encodeURIComponent('https://stream.srg-ssr.ch/m/rsj/mp3_128'),
    );
  });

  it('evicts oldest entries when maxCacheEntries is exceeded', async () => {
    let nowMs = 10_000;
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const parsed = new URL(
        typeof input === 'string' ? input : input.toString(),
        'https://ez2listen.com',
      );
      const stationId = parsed.searchParams.get('stationId') ?? 'unknown';
      return makeNowPlayingResponse(stationId, 'somafm', 'Artist', stationId);
    });

    const client = createLiveCardMetadataClient({
      maxCacheEntries: 10,
      minRequestIntervalMs: 0,
      maxConcurrent: 1,
      fetcher: async (input) => {
        nowMs += 10;
        return fetcher(input);
      },
      now: () => nowMs,
      isActive: () => true,
    });

    const stations = Array.from({ length: 12 }, (_, idx) =>
      makeStation(`somafm:ch-${idx}`, 'somafm'),
    );
    client.requestStations(stations);
    await client.flushPendingForTest();

    expect(client.getCacheSize()).toBeLessThanOrEqual(10);
  });

  it('handles HTTP errors, network failures, invalid JSON, and ad breaks gracefully', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('somafm%3Afail')) {
        throw new Error('Network down');
      }
      if (url.includes('fip%3Ahttp500')) {
        return new Response('Server error', { status: 500 });
      }
      if (url.includes('nts%3Aad')) {
        return makeNowPlayingResponse('nts:ad', 'nts', 'Ad', 'Sponsor', true);
      }
      if (url.includes('swiss%3Abadjson')) {
        return new Response('not-json', { status: 200 });
      }
      return makeNowPlayingResponse('radioparadise:main', 'radioparadise', 'Tycho', 'Awake');
    });

    const client = createLiveCardMetadataClient({
      minRequestIntervalMs: 0,
      fetcher,
      isActive: () => true,
    });

    client.requestStations([
      makeStation('somafm:fail', 'somafm'),
      makeStation('fip:http500', 'fip'),
      makeStation('nts:ad', 'nts'),
      makeStation('swiss:badjson', 'swiss'),
      makeStation('radioparadise:main', 'radioparadise'),
    ]);

    await client.flushPendingForTest();

    const snap = client.getSnapshot([
      'somafm:fail',
      'fip:http500',
      'nts:ad',
      'swiss:badjson',
      'radioparadise:main',
    ]);

    expect(snap['somafm:fail']).toBeUndefined();
    expect(snap['fip:http500']).toBeUndefined();
    expect(snap['nts:ad']).toBeUndefined();
    expect(snap['swiss:badjson']).toBeUndefined();
    expect(snap['radioparadise:main']?.preview).toBe('Tycho — Awake');
  });

  it('pauses and aborts in-flight requests when hidden, then resumes when visible', async () => {
    let visibilityState: DocumentVisibilityState = 'hidden';
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibilityState,
    });

    const fetcher = vi.fn(async () =>
      makeNowPlayingResponse('radioparadise:main', 'radioparadise', 'Four Tet', 'Lush'),
    );

    const client = createLiveCardMetadataClient({
      minRequestIntervalMs: 0,
      fetcher,
    });

    const stations = [makeStation('radioparadise:main', 'radioparadise')];
    let latestPreviews: Readonly<Record<string, LiveCardTrackPreview>> = {};

    function Probe(): React.ReactElement {
      latestPreviews = useLiveCardMetadata(stations, { client, pollIntervalMs: 60_000 });
      return React.createElement('div', null, latestPreviews['radioparadise:main']?.preview ?? 'idle');
    }

    render(React.createElement(Probe));

    // Hidden initially -> must not poll
    await new Promise((resolve) => setTimeout(resolve, 25));
    expect(fetcher).not.toHaveBeenCalled();

    // Tab becomes visible -> resumes and fetches
    await act(async () => {
      visibilityState = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
      await client.flushPendingForTest();
    });

    await waitFor(() => {
      expect(fetcher).toHaveBeenCalledTimes(1);
      expect(latestPreviews['radioparadise:main']?.preview).toBe('Four Tet — Lush');
    });
  });

  it('caps queued stations per poll cycle via maxStationsPerPoll', async () => {
    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      const parsed = new URL(
        typeof input === 'string' ? input : input.toString(),
        'https://ez2listen.com',
      );
      const stationId = parsed.searchParams.get('stationId') ?? 'unknown';
      return makeNowPlayingResponse(stationId, 'somafm', 'Artist', stationId);
    });

    const client = createLiveCardMetadataClient({
      maxStationsPerPoll: 3,
      minRequestIntervalMs: 0,
      fetcher,
      isActive: () => true,
    });

    const stations = Array.from({ length: 6 }, (_, idx) =>
      makeStation(`somafm:cap-${idx}`, 'somafm'),
    );
    client.requestStations(stations);
    await client.flushPendingForTest();

    expect(fetcher).toHaveBeenCalledTimes(3);
  });

  it('applies global HTTP 429 cooldown backoff respecting Retry-After', async () => {
    let nowMs = 50_000;
    let callCount = 0;

    const fetcher = vi.fn(async (input: RequestInfo | URL) => {
      callCount += 1;
      const parsed = new URL(
        typeof input === 'string' ? input : input.toString(),
        'https://ez2listen.com',
      );
      const stationId = parsed.searchParams.get('stationId') ?? 'unknown';
      if (callCount === 1) {
        return new Response('Rate limited', {
          status: 429,
          headers: { 'Retry-After': '10' },
        });
      }
      return makeNowPlayingResponse(stationId, 'radioparadise', 'Bonobo', 'Cirrus');
    });

    const client = createLiveCardMetadataClient({
      maxConcurrent: 1,
      batchSize: 1,
      minRequestIntervalMs: 0,
      fetcher,
      now: () => nowMs,
      isActive: () => true,
    });

    client.requestStations([
      makeStation('radioparadise:one', 'radioparadise'),
      makeStation('radioparadise:two', 'radioparadise'),
    ]);

    // Trigger first fetch which returns 429 with Retry-After: 10s
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(client.getRateLimitUntilMs()).toBe(60_000);

    // Before cooldown expires, second station must not be fetched
    nowMs = 55_000;
    client.requestStations([makeStation('radioparadise:two', 'radioparadise')]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(fetcher).toHaveBeenCalledTimes(1);

    // After cooldown expires, second station is fetched cleanly
    nowMs = 60_500;
    client.setPaused(false);
    await client.flushPendingForTest();
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(client.getSnapshot(['radioparadise:two'])['radioparadise:two']?.preview).toBe(
      'Bonobo — Cirrus',
    );
  });
});
