import {
  mapWeatherToSoundscapes,
  roundCoarseCoordinates,
  type CoarseCoordinates,
  type WeatherAmbienceRecommendation,
} from '@ez2listen/core';

export const WEATHER_CACHE_TTL_MS = 15 * 60 * 1000;
export const WEATHER_FETCH_TIMEOUT_MS = 4500;
const MAX_WEATHER_CACHE_ENTRIES = 500;

export interface WeatherApiPayload extends WeatherAmbienceRecommendation {
  coarseLat: number;
  coarseLon: number;
  cached: boolean;
  fetchedAtIso: string;
}

interface CachedWeatherEntry {
  recommendation: WeatherAmbienceRecommendation;
  coarse: CoarseCoordinates;
  fetchedAtIso: string;
  expiresAtMs: number;
}

interface OpenMeteoCurrentPayload {
  current?: {
    weather_code?: unknown;
    temperature_2m?: unknown;
    is_day?: unknown;
  };
}

const weatherCache = new Map<string, CachedWeatherEntry>();

export function clearWeatherApiCache(): void {
  weatherCache.clear();
}

export function buildCoarseWeatherCacheKey(coarse: CoarseCoordinates): string {
  return `${coarse.lat.toFixed(1)},${coarse.lon.toFixed(1)}`;
}

export function parseAndValidateWeatherCoords(
  rawLat: string | null,
  rawLon: string | null,
): { ok: true; coarse: CoarseCoordinates; cacheKey: string } | { ok: false; error: string } {
  if (rawLat === null || rawLon === null) {
    return { ok: false, error: 'Missing required query parameters: lat and lon' };
  }

  const trimmedLat = rawLat.trim();
  const trimmedLon = rawLon.trim();
  if (trimmedLat.length === 0 || trimmedLon.length === 0) {
    return { ok: false, error: 'Missing required query parameters: lat and lon' };
  }

  const parsedLat = Number(trimmedLat);
  const parsedLon = Number(trimmedLon);
  if (!Number.isFinite(parsedLat) || !Number.isFinite(parsedLon)) {
    return { ok: false, error: 'Invalid coordinates: lat and lon must be finite numbers' };
  }

  if (parsedLat < -90 || parsedLat > 90) {
    return { ok: false, error: 'Invalid latitude: must be between -90 and 90' };
  }

  if (parsedLon < -180 || parsedLon > 180) {
    return { ok: false, error: 'Invalid longitude: must be between -180 and 180' };
  }

  const coarse = roundCoarseCoordinates(parsedLat, parsedLon);
  return {
    ok: true,
    coarse,
    cacheKey: buildCoarseWeatherCacheKey(coarse),
  };
}

function pruneWeatherCache(nowMs: number): void {
  if (weatherCache.size < MAX_WEATHER_CACHE_ENTRIES) {
    return;
  }
  for (const [key, entry] of weatherCache.entries()) {
    if (entry.expiresAtMs <= nowMs) {
      weatherCache.delete(key);
    }
  }
  if (weatherCache.size >= MAX_WEATHER_CACHE_ENTRIES) {
    const oldestKey = weatherCache.keys().next().value;
    if (oldestKey !== undefined) {
      weatherCache.delete(oldestKey);
    }
  }
}

export async function resolveWeatherAmbienceForCoarseCoords(
  coarse: CoarseCoordinates,
  nowMs = Date.now(),
): Promise<WeatherApiPayload> {
  const cacheKey = buildCoarseWeatherCacheKey(coarse);
  const hit = weatherCache.get(cacheKey);
  if (hit && hit.expiresAtMs > nowMs) {
    return {
      ...hit.recommendation,
      coarseLat: hit.coarse.lat,
      coarseLon: hit.coarse.lon,
      cached: true,
      fetchedAtIso: hit.fetchedAtIso,
    };
  }

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => {
    controller.abort();
  }, WEATHER_FETCH_TIMEOUT_MS);

  try {
    const upstreamUrl = `https://api.open-meteo.com/v1/forecast?latitude=${coarse.lat}&longitude=${coarse.lon}&current=weather_code,temperature_2m,is_day`;
    const response = await fetch(upstreamUrl, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Upstream weather status error');
    }

    const body = (await response.json()) as OpenMeteoCurrentPayload;
    const current = body?.current;
    const weatherCode = current?.weather_code;
    const temperature2m = current?.temperature_2m;
    const isDayRaw = current?.is_day;

    if (
      typeof weatherCode !== 'number' ||
      !Number.isFinite(weatherCode) ||
      typeof temperature2m !== 'number' ||
      !Number.isFinite(temperature2m)
    ) {
      throw new Error('Invalid upstream weather payload');
    }

    const isDay = isDayRaw === 1 || isDayRaw === true;
    const recommendation = mapWeatherToSoundscapes({
      weatherCode,
      temperatureC: temperature2m,
      isDay,
    });
    const fetchedAtIso = new Date(nowMs).toISOString();

    pruneWeatherCache(nowMs);
    weatherCache.set(cacheKey, {
      recommendation,
      coarse,
      fetchedAtIso,
      expiresAtMs: nowMs + WEATHER_CACHE_TTL_MS,
    });

    return {
      ...recommendation,
      coarseLat: coarse.lat,
      coarseLon: coarse.lon,
      cached: false,
      fetchedAtIso,
    };
  } finally {
    clearTimeout(timeoutHandle);
  }
}
