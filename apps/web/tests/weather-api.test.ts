import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const startOverlayMock = vi.fn().mockResolvedValue(undefined);
const stopOverlayMock = vi.fn();
const setOverlayVolumeMock = vi.fn();

vi.mock('../src/lib/web-audio-engine', () => ({
  getWebAudioEngine: () => ({
    playStation: vi.fn().mockResolvedValue(undefined),
    pause: vi.fn(),
    stop: vi.fn(),
    setMuted: vi.fn(),
    setVolume: vi.fn(),
    setEqBands: vi.fn(),
    setEqBandGain: vi.fn(),
    setOverlayVolume: setOverlayVolumeMock,
    startOverlay: startOverlayMock,
    stopOverlay: stopOverlayMock,
    cancelSleepFadeOut: vi.fn(),
    startSleepFadeOut: vi.fn(),
    subscribe: vi.fn(() => () => {}),
    setMediaSessionNavigationHandlers: vi.fn(),
    updateMediaSessionMetadata: vi.fn(),
  }),
  playSingingBowlChime: vi.fn(),
}));

import * as weatherRouteModule from '../src/app/api/weather/route';
import { GET } from '../src/app/api/weather/route';
import {
  getCountryCapitalCoordinates,
  resolveFallbackWeatherCoordinates,
} from '../src/lib/countries';
import {
  WEATHER_CACHE_TTL_MS,
  clearWeatherApiCache,
  resolveWeatherAmbienceForCoarseCoords,
} from '../src/lib/weather-service';
import { useWebPlayerStore } from '../src/lib/web-store';

describe('GET /api/weather and Weather Ambience Store Opt-In', () => {
  const originalFetch = globalThis.fetch;
  const originalGeolocation = navigator.geolocation;

  beforeEach(() => {
    clearWeatherApiCache();
    startOverlayMock.mockClear();
    stopOverlayMock.mockClear();
    setOverlayVolumeMock.mockClear();
    useWebPlayerStore.setState({
      weatherAmbienceEnabled: false,
      weatherAmbienceInfo: null,
      weatherAmbienceLoading: false,
      weatherAmbienceStatus: 'idle',
      overlayLayers: [],
      preferredCountryCode: null,
    });
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    Object.defineProperty(navigator, 'geolocation', {
      value: originalGeolocation,
      configurable: true,
    });
    vi.restoreAllMocks();
  });

  it('strictly exports only HTTP method handler GET from route.ts (Next.js App Router rule)', () => {
    expect(Object.keys(weatherRouteModule)).toEqual(['GET']);
  });

  it('validates missing, non-numeric, and out-of-range lat/lon query parameters with HTTP 400', async () => {
    const invalidUrls = [
      'https://ez2listen.com/api/weather',
      'https://ez2listen.com/api/weather?lat=44.4',
      'https://ez2listen.com/api/weather?lat=abc&lon=26.1',
      'https://ez2listen.com/api/weather?lat=95&lon=26.1',
      'https://ez2listen.com/api/weather?lat=-91&lon=26.1',
      'https://ez2listen.com/api/weather?lat=44.4&lon=181',
      'https://ez2listen.com/api/weather?lat=44.4&lon=-185',
    ];

    for (const url of invalidUrls) {
      const res = await GET(new Request(url));
      expect(res.status, url).toBe(400);
      const body = (await res.json()) as { error?: string };
      expect(typeof body.error).toBe('string');
    }
  });

  it('rounds coordinates to 1 decimal place before calling Open-Meteo, maps WMO recommendation, and sets 15-min Cache-Control', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          current: {
            weather_code: 95,
            temperature_2m: 17.64,
            is_day: 0,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = fetchMock;

    const response = await GET(
      new Request('https://ez2listen.com/api/weather?lat=44.426767&lon=26.102538'),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get('Cache-Control')).toBe('public, max-age=900');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const upstreamUrl = String(fetchMock.mock.calls[0]?.[0]);
    expect(upstreamUrl).toBe(
      'https://api.open-meteo.com/v1/forecast?latitude=44.4&longitude=26.1&current=weather_code,temperature_2m,is_day',
    );
    expect(upstreamUrl).not.toContain('44.426767');
    expect(upstreamUrl).not.toContain('26.102538');

    const json = (await response.json()) as {
      category: string;
      weatherCode: number;
      temperatureC: number;
      isDay: boolean;
      coarseLat: number;
      coarseLon: number;
      cached: boolean;
      layers: Array<{ id: string; gain: number }>;
    };

    expect(json.category).toBe('thunderstorm');
    expect(json.weatherCode).toBe(95);
    expect(json.temperatureC).toBe(17.6);
    expect(json.isDay).toBe(false);
    expect(json.coarseLat).toBe(44.4);
    expect(json.coarseLon).toBe(26.1);
    expect(json.cached).toBe(false);
    expect(json.layers).toEqual([
      { id: 'distant-thunder', gain: 75 },
      { id: 'soft-rain', gain: 60 },
    ]);
  });

  it('caches responses in memory for 15 minutes keyed by coarse 1-decimal coordinates', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          current: {
            weather_code: 61,
            temperature_2m: 12.2,
            is_day: 1,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = fetchMock;

    const first = await GET(
      new Request('https://ez2listen.com/api/weather?lat=48.8566&lon=2.3522'),
    );
    const firstJson = (await first.json()) as { cached: boolean; category: string };
    expect(firstJson.cached).toBe(false);
    expect(firstJson.category).toBe('rain');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Different exact coordinates within the same 1-decimal cell (48.9, 2.4) hit the cache
    const second = await GET(
      new Request('https://ez2listen.com/api/weather?lat=48.9123&lon=2.4411'),
    );
    const secondJson = (await second.json()) as { cached: boolean; category: string };
    expect(secondJson.cached).toBe(true);
    expect(secondJson.category).toBe('rain');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // After 15-min TTL expiry, resolveWeatherAmbienceForCoarseCoords refetches upstream
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          current: {
            weather_code: 0,
            temperature_2m: 20.0,
            is_day: 1,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    const afterExpiry = await resolveWeatherAmbienceForCoarseCoords(
      { lat: 48.9, lon: 2.4 },
      Date.now() + WEATHER_CACHE_TTL_MS + 1000,
    );
    expect(afterExpiry.cached).toBe(false);
    expect(afterExpiry.category).toBe('sunny-day');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('returns HTTP 502 with zero PII logging when Open-Meteo fails', async () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    globalThis.fetch = vi.fn().mockResolvedValue(new Response('Bad Gateway', { status: 502 }));

    const res = await GET(new Request('https://ez2listen.com/api/weather?lat=51.5&lon=-0.1'));
    expect(res.status).toBe(502);
    expect(consoleErrorSpy).not.toHaveBeenCalled();
  });

  it('toggles store opt-in, falls back to country capital coarse coordinates when geolocation is denied, and clears overlay on opt-out', async () => {
    expect(getCountryCapitalCoordinates('RO')).toEqual({ lat: 44.4, lon: 26.1 });
    expect(resolveFallbackWeatherCoordinates('JP', 'RO')).toEqual({ lat: 35.7, lon: 139.7 });

    // Simulate geolocation permission denied -> falls back to preferredCountryCode ('RO' -> 44.4, 26.1)
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (
          _success: PositionCallback,
          error?: PositionErrorCallback | null,
        ) => {
          error?.({
            code: 1,
            message: 'User denied Geolocation',
            PERMISSION_DENIED: 1,
            POSITION_UNAVAILABLE: 2,
            TIMEOUT: 3,
          } as GeolocationPositionError);
        },
      },
      configurable: true,
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          category: 'snow',
          weatherCode: 73,
          temperatureC: -1.5,
          isDay: false,
          label: 'Snow & Hearth',
          layers: [
            { id: 'warm-fireplace', gain: 75 },
            { id: 'mountain-creek', gain: 40 },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = fetchMock;

    useWebPlayerStore.getState().setPreferredCountryCode('RO');
    expect(useWebPlayerStore.getState().weatherAmbienceEnabled).toBe(false);

    // Opt in
    await useWebPlayerStore.getState().toggleWeatherAmbienceSync('RO');

    const activeState = useWebPlayerStore.getState();
    expect(activeState.weatherAmbienceEnabled).toBe(true);
    expect(activeState.weatherAmbienceLoading).toBe(false);
    expect(activeState.weatherAmbienceInfo?.category).toBe('snow');
    expect(activeState.overlayLayers).toEqual([
      { id: 'warm-fireplace', gain: 75 },
      { id: 'mountain-creek', gain: 40 },
    ]);
    expect(startOverlayMock).toHaveBeenCalledWith([
      { id: 'warm-fireplace', gain: 75 },
      { id: 'mountain-creek', gain: 40 },
    ]);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('/api/weather?lat=44.4&lon=26.1');

    // Opt out
    await useWebPlayerStore.getState().toggleWeatherAmbienceSync('RO');
    const disabledState = useWebPlayerStore.getState();
    expect(disabledState.weatherAmbienceEnabled).toBe(false);
    expect(disabledState.weatherAmbienceInfo).toBeNull();
    expect(disabledState.overlayLayers).toEqual([]);
    expect(stopOverlayMock).toHaveBeenCalled();
  });

  it('rounds browser geolocation coordinates immediately to 1 decimal place before calling /api/weather', async () => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (success: PositionCallback) => {
          success({
            coords: {
              latitude: 46.947974,
              longitude: 7.447447,
              accuracy: 25,
              altitude: null,
              altitudeAccuracy: null,
              heading: null,
              speed: null,
              toJSON: () => ({}),
            },
            timestamp: Date.now(),
            toJSON: () => ({}),
          } as GeolocationPosition);
        },
      },
      configurable: true,
    });

    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          category: 'clear-night',
          weatherCode: 0,
          temperatureC: 16.2,
          isDay: false,
          label: 'Clear Night Crickets',
          layers: [{ id: 'summer-crickets', gain: 65 }],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    globalThis.fetch = fetchMock;

    await useWebPlayerStore.getState().toggleWeatherAmbienceSync('CH');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe('/api/weather?lat=46.9&lon=7.4');
    expect(useWebPlayerStore.getState().overlayLayers).toEqual([
      { id: 'summer-crickets', gain: 65 },
    ]);
    expect(useWebPlayerStore.getState().weatherAmbienceStatus).toBe('active');
  });

  it('degrades gracefully when offline (navigator.onLine === false) or when /api/weather fails without crashing', async () => {
    const originalOnLineDescriptor = Object.getOwnPropertyDescriptor(navigator, 'onLine');
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network down'));
    globalThis.fetch = fetchMock;

    Object.defineProperty(navigator, 'onLine', {
      value: false,
      configurable: true,
    });

    try {
      await useWebPlayerStore.getState().toggleWeatherAmbienceSync('RO');
      const offlineState = useWebPlayerStore.getState();
      expect(offlineState.weatherAmbienceEnabled).toBe(true);
      expect(offlineState.weatherAmbienceLoading).toBe(false);
      expect(offlineState.weatherAmbienceStatus).toBe('offline');
      expect(offlineState.weatherAmbienceInfo).toBeNull();
      // Should not even attempt network fetch while offline
      expect(fetchMock).not.toHaveBeenCalled();

      // Now simulate online but /api/weather failing
      Object.defineProperty(navigator, 'onLine', {
        value: true,
        configurable: true,
      });
      await useWebPlayerStore.getState().refreshWeatherAmbience('RO');
      const errorState = useWebPlayerStore.getState();
      expect(errorState.weatherAmbienceLoading).toBe(false);
      expect(errorState.weatherAmbienceStatus).toBe('error');
      expect(errorState.weatherAmbienceInfo).toBeNull();
    } finally {
      if (originalOnLineDescriptor) {
        Object.defineProperty(navigator, 'onLine', originalOnLineDescriptor);
      } else {
        Object.defineProperty(navigator, 'onLine', {
          value: true,
          configurable: true,
        });
      }
    }
  });
});
