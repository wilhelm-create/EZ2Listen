import type { Station, StreamEndpoint } from '@ez2listen/core';

const HEALTH_CACHE_TTL_MS = 5 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 2800;
const PROBE_CONCURRENCY = 40;
const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

interface CachedProbe {
  ok: boolean;
  expiresAtMs: number;
}

const urlHealthCache = new Map<string, CachedProbe>();

export function clearStationHealthCache(): void {
  urlHealthCache.clear();
}

function isErrorHtmlContentType(contentType: string | null): boolean {
  if (!contentType) return false;
  const lower = contentType.toLowerCase();
  return lower.includes('text/html') || lower.includes('application/xhtml+xml');
}

async function probeEndpointUrl(
  url: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  bypassCache: boolean,
): Promise<boolean> {
  if (!bypassCache) {
    const cached = urlHealthCache.get(url);
    if (cached && cached.expiresAtMs > Date.now()) {
      return cached.ok;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let ok = false;

  try {
    const res = await fetchImpl(url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': BROWSER_UA,
        Range: 'bytes=0-256',
      },
    });
    const contentType = res.headers.get('content-type');
    ok = (res.status === 200 || res.status === 206) && !isErrorHtmlContentType(contentType);
  } catch {
    ok = false;
  } finally {
    clearTimeout(timer);
    try {
      controller.abort();
    } catch {
      // Ignore abort errors after reading status/headers.
    }
  }

  if (!bypassCache) {
    urlHealthCache.set(url, {
      ok,
      expiresAtMs: Date.now() + HEALTH_CACHE_TTL_MS,
    });
  }

  return ok;
}

async function resolveOnlineStation(
  station: Station,
  fetchImpl: typeof fetch,
  timeoutMs: number,
  bypassCache: boolean,
): Promise<Station | null> {
  if (
    station.providerId === 'soundscape' ||
    station.streams.every((stream) => stream.protocol === 'procedural')
  ) {
    return station;
  }

  const onlineStreams: StreamEndpoint[] = [];
  for (const endpoint of station.streams) {
    if (endpoint.protocol === 'procedural') {
      onlineStreams.push(endpoint);
      continue;
    }
    const isUp = await probeEndpointUrl(endpoint.url, fetchImpl, timeoutMs, bypassCache);
    if (isUp) {
      onlineStreams.push(endpoint);
    }
  }

  if (onlineStreams.length === 0) {
    return null;
  }

  return {
    ...station,
    streams: onlineStreams,
  };
}

export interface FilterOnlineStationsOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  bypassCache?: boolean;
}

/**
 * Probes station stream URLs in parallel (with a 5-minute per-URL cache) and
 * returns only stations that have at least one live working endpoint.
 * Procedural soundscapes are always considered online.
 */
export async function filterOnlineStations(
  stations: readonly Station[],
  options: FilterOnlineStationsOptions = {},
): Promise<Station[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const bypassCache = options.bypassCache ?? false;

  const results: Array<Station | null> = new Array(stations.length).fill(null);
  let cursor = 0;

  const workerCount = Math.min(PROBE_CONCURRENCY, Math.max(1, stations.length));
  const workers = Array.from({ length: workerCount }, async () => {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= stations.length) break;
      const station = stations[idx];
      if (!station) continue;
      results[idx] = await resolveOnlineStation(station, fetchImpl, timeoutMs, bypassCache);
    }
  });

  await Promise.all(workers);
  return results.filter((item): item is Station => item !== null);
}
