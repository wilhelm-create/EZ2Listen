'use client';

import { useEffect, useMemo, useState } from 'react';
import type { NowPlayingApiResponse, NowPlayingTrack, ProviderId, Station } from '@ez2listen/core';

export const FAST_CARD_METADATA_PROVIDERS: ReadonlySet<ProviderId> = new Set<ProviderId>([
  'radioparadise',
  'somafm',
  'fip',
  'francemusique',
  'swiss',
  'nts',
]);

export const DEFAULT_LIVE_CARD_TTL_MS = 45_000;
export const DEFAULT_LIVE_CARD_MAX_CACHE_ENTRIES = 120;
export const DEFAULT_LIVE_CARD_MAX_CONCURRENT = 2;
export const DEFAULT_LIVE_CARD_BATCH_SIZE = 4;
export const DEFAULT_LIVE_CARD_MIN_INTERVAL_MS = 250;
export const DEFAULT_LIVE_CARD_TIMEOUT_MS = 5_000;
export const DEFAULT_LIVE_CARD_POLL_INTERVAL_MS = 50_000;
export const DEFAULT_LIVE_CARD_MAX_STATIONS_PER_POLL = 20;
export const DEFAULT_LIVE_CARD_RATE_LIMIT_COOLDOWN_MS = 15_000;
export const DEFAULT_LIVE_CARD_PREVIEW_MAX_LENGTH = 72;

export interface LiveCardTrackPreview {
  stationId: string;
  preview: string;
  artist: string;
  title: string;
  updatedAtMs: number;
}

interface LiveCardCacheEntry {
  stationId: string;
  data: LiveCardTrackPreview | null;
  fetchedAtMs: number;
}

export interface LiveCardMetadataClientOptions {
  ttlMs?: number;
  maxCacheEntries?: number;
  maxConcurrent?: number;
  batchSize?: number;
  maxStationsPerPoll?: number;
  minRequestIntervalMs?: number;
  requestTimeoutMs?: number;
  fetcher?: typeof fetch;
  now?: () => number;
  isActive?: () => boolean;
}

export interface UseLiveCardMetadataOptions {
  enabled?: boolean;
  pollIntervalMs?: number;
  client?: LiveCardMetadataClient;
}

function normalizeWhitespace(value: string | null | undefined): string {
  return (value ?? '').replace(/\s+/g, ' ').trim();
}

export function isFastCardMetadataProvider(providerId: ProviderId): boolean {
  return FAST_CARD_METADATA_PROVIDERS.has(providerId);
}

export function isEligibleLiveCardStation(station: Station): boolean {
  return isFastCardMetadataProvider(station.providerId) && station.streams.length > 0;
}

export function dedupeEligibleStations(stations: readonly Station[]): Station[] {
  const seen = new Set<string>();
  const result: Station[] = [];
  for (const station of stations) {
    if (!isEligibleLiveCardStation(station) || seen.has(station.id)) continue;
    seen.add(station.id);
    result.push(station);
  }
  return result;
}

export function formatLiveTrackPreview(
  track: Pick<NowPlayingTrack, 'artist' | 'title'> | null | undefined,
  maxLength = DEFAULT_LIVE_CARD_PREVIEW_MAX_LENGTH,
): string | null {
  if (!track) return null;
  const artist = normalizeWhitespace(track.artist);
  const title = normalizeWhitespace(track.title);

  let combined = '';
  if (artist && title) {
    combined = `${artist} — ${title}`;
  } else if (title) {
    combined = title;
  } else if (artist) {
    combined = artist;
  } else {
    return null;
  }

  if (maxLength > 1 && combined.length > maxLength) {
    return `${combined.slice(0, maxLength - 1).trimEnd()}…`;
  }
  return combined;
}

export const formatLiveCardTrackPreview = formatLiveTrackPreview;

export function formatLiveCardTrackLabel(
  track: Pick<NowPlayingTrack, 'artist' | 'title'> | null | undefined,
  maxLength = DEFAULT_LIVE_CARD_PREVIEW_MAX_LENGTH,
): string | null {
  return formatLiveTrackPreview(track, maxLength);
}

export function isClientActiveForPolling(): boolean {
  if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
    return false;
  }
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  return true;
}

function buildNowPlayingUrl(station: Station): string {
  const params = new URLSearchParams({
    stationId: station.id,
    providerId: station.providerId,
  });
  const primaryStream = station.streams[0]?.url;
  if (primaryStream && primaryStream.startsWith('https://')) {
    params.set('streamUrl', primaryStream);
  }
  if (station.name) {
    params.set('stationName', station.name);
  }
  return `/api/now-playing?${params.toString()}`;
}

export class LiveCardMetadataClient {
  private readonly ttlMs: number;
  private readonly maxCacheEntries: number;
  private readonly maxConcurrent: number;
  private readonly batchSize: number;
  private readonly maxStationsPerPoll: number;
  private readonly minRequestIntervalMs: number;
  private readonly requestTimeoutMs: number;
  private readonly fetcher: typeof fetch;
  private readonly now: () => number;
  private readonly isActive: () => boolean;

  private readonly cache = new Map<string, LiveCardCacheEntry>();
  private readonly inFlight = new Map<string, Promise<LiveCardTrackPreview | null>>();
  private readonly inFlightControllers = new Map<string, AbortController>();
  private readonly pendingQueue: Station[] = [];
  private readonly pendingIds = new Set<string>();
  private readonly listeners = new Set<() => void>();

  private activeFetches = 0;
  private lastDispatchMs = 0;
  private rateLimitUntilMs = 0;
  private pumpTimer: ReturnType<typeof setTimeout> | null = null;
  private paused = false;

  constructor(options: LiveCardMetadataClientOptions = {}) {
    this.ttlMs = Math.max(1_000, options.ttlMs ?? DEFAULT_LIVE_CARD_TTL_MS);
    this.maxCacheEntries = Math.max(10, options.maxCacheEntries ?? DEFAULT_LIVE_CARD_MAX_CACHE_ENTRIES);
    this.maxConcurrent = Math.max(1, options.maxConcurrent ?? DEFAULT_LIVE_CARD_MAX_CONCURRENT);
    this.batchSize = Math.max(1, options.batchSize ?? DEFAULT_LIVE_CARD_BATCH_SIZE);
    this.maxStationsPerPoll = Math.max(
      1,
      options.maxStationsPerPoll ?? DEFAULT_LIVE_CARD_MAX_STATIONS_PER_POLL,
    );
    this.minRequestIntervalMs = Math.max(0, options.minRequestIntervalMs ?? DEFAULT_LIVE_CARD_MIN_INTERVAL_MS);
    this.requestTimeoutMs = Math.max(500, options.requestTimeoutMs ?? DEFAULT_LIVE_CARD_TIMEOUT_MS);
    this.fetcher = options.fetcher ?? globalThis.fetch.bind(globalThis);
    this.now = options.now ?? (() => Date.now());
    this.isActive = options.isActive ?? isClientActiveForPolling;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      if (this.pumpTimer !== null) {
        clearTimeout(this.pumpTimer);
        this.pumpTimer = null;
      }
      for (const controller of this.inFlightControllers.values()) {
        controller.abort();
      }
      this.inFlightControllers.clear();
      return;
    }
    this.schedulePump(0);
  }

  getCachedPreview(stationId: string): LiveCardTrackPreview | null {
    const entry = this.cache.get(stationId);
    if (!entry) return null;
    if (this.now() - entry.fetchedAtMs >= this.ttlMs) {
      this.cache.delete(stationId);
      return null;
    }
    return entry.data;
  }

  getSnapshot(stationIds: readonly string[]): Record<string, LiveCardTrackPreview> {
    const result: Record<string, LiveCardTrackPreview> = {};
    for (const id of stationIds) {
      const preview = this.getCachedPreview(id);
      if (preview) {
        result[id] = preview;
      }
    }
    return result;
  }

  getCacheSize(): number {
    return this.cache.size;
  }

  clear(): void {
    this.cache.clear();
    this.pendingQueue.length = 0;
    this.pendingIds.clear();
    if (this.pumpTimer !== null) {
      clearTimeout(this.pumpTimer);
      this.pumpTimer = null;
    }
  }

  requestStations(stations: readonly Station[]): void {
    let added = false;
    let queuedCount = 0;
    for (const station of stations) {
      if (queuedCount >= this.maxStationsPerPoll) break;
      if (!isEligibleLiveCardStation(station)) continue;
      if (this.getCachedPreview(station.id) !== null) continue;
      if (this.cache.has(station.id)) {
        // Fresh null entry still within TTL
        const raw = this.cache.get(station.id);
        if (raw && this.now() - raw.fetchedAtMs < this.ttlMs) continue;
      }
      if (this.inFlight.has(station.id) || this.pendingIds.has(station.id)) continue;
      this.pendingQueue.push(station);
      this.pendingIds.add(station.id);
      queuedCount += 1;
      added = true;
    }

    if (added && !this.paused && this.isActive()) {
      this.schedulePump(0);
    }
  }

  getRateLimitUntilMs(): number {
    return this.rateLimitUntilMs;
  }

  async flushPendingForTest(): Promise<void> {
    while (this.pendingQueue.length > 0 || this.inFlight.size > 0) {
      this.pump();
      if (this.inFlight.size > 0) {
        await Promise.allSettled(Array.from(this.inFlight.values()));
      } else if (this.pendingQueue.length > 0) {
        const nowMs = this.now();
        const waitMs = Math.max(
          0,
          this.lastDispatchMs + this.minRequestIntervalMs - nowMs,
          this.rateLimitUntilMs - nowMs,
        );
        await new Promise((resolve) => setTimeout(resolve, waitMs + 1));
      }
    }
  }

  private schedulePump(delayMs: number): void {
    if (this.pumpTimer !== null || this.paused || !this.isActive()) return;
    if (this.pendingQueue.length === 0) return;

    const rateLimitWaitMs = Math.max(0, this.rateLimitUntilMs - this.now());
    const effectiveDelayMs = Math.max(0, delayMs, rateLimitWaitMs);

    this.pumpTimer = setTimeout(() => {
      this.pumpTimer = null;
      this.pump();
    }, effectiveDelayMs);
  }

  private pump(): void {
    if (this.paused || !this.isActive()) return;

    const nowMs = this.now();
    if (this.rateLimitUntilMs > nowMs) {
      this.schedulePump(this.rateLimitUntilMs - nowMs);
      return;
    }

    let dispatchedInBatch = 0;
    while (
      this.pendingQueue.length > 0 &&
      this.activeFetches < this.maxConcurrent &&
      dispatchedInBatch < this.batchSize
    ) {
      const elapsed = this.now() - this.lastDispatchMs;
      if (this.lastDispatchMs > 0 && elapsed < this.minRequestIntervalMs) {
        this.schedulePump(this.minRequestIntervalMs - elapsed);
        return;
      }

      const station = this.pendingQueue.shift();
      if (!station) break;
      this.pendingIds.delete(station.id);

      if (this.inFlight.has(station.id)) continue;

      this.lastDispatchMs = this.now();
      dispatchedInBatch += 1;
      this.startFetch(station);
    }

    if (this.pendingQueue.length > 0 && this.activeFetches < this.maxConcurrent) {
      this.schedulePump(this.minRequestIntervalMs);
    }
  }

  private startFetch(station: Station): void {
    this.activeFetches += 1;
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    if (controller) {
      this.inFlightControllers.set(station.id, controller);
    }

    const promise = this.fetchStationMetadata(station, controller)
      .then((result) => {
        if (!result.aborted) {
          this.setCacheEntry(station.id, result.preview);
          this.emit();
        }
        return result.preview;
      })
      .catch(() => {
        if (!this.paused) {
          this.setCacheEntry(station.id, null);
        }
        return null;
      })
      .finally(() => {
        this.activeFetches = Math.max(0, this.activeFetches - 1);
        this.inFlight.delete(station.id);
        this.inFlightControllers.delete(station.id);
        if (this.pendingQueue.length > 0 && !this.paused && this.isActive()) {
          const elapsed = this.now() - this.lastDispatchMs;
          const delay = elapsed < this.minRequestIntervalMs ? this.minRequestIntervalMs - elapsed : 0;
          this.schedulePump(delay);
        }
      });

    this.inFlight.set(station.id, promise);
  }

  private async fetchStationMetadata(
    station: Station,
    externalController: AbortController | null,
  ): Promise<{ preview: LiveCardTrackPreview | null; aborted: boolean }> {
    let timedOut = false;
    const timeoutId = externalController
      ? setTimeout(() => {
          timedOut = true;
          externalController.abort();
        }, this.requestTimeoutMs)
      : null;

    try {
      const response = await this.fetcher(buildNowPlayingUrl(station), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: externalController?.signal,
      });
      if (response.status === 429) {
        const retryAfterRaw = response.headers.get('Retry-After');
        const retrySeconds = retryAfterRaw
          ? Number.parseInt(retryAfterRaw.trim(), 10)
          : Number.NaN;
        const cooldownMs =
          Number.isFinite(retrySeconds) && retrySeconds > 0
            ? Math.min(60_000, Math.max(1_000, retrySeconds * 1_000))
            : DEFAULT_LIVE_CARD_RATE_LIMIT_COOLDOWN_MS;
        this.rateLimitUntilMs = Math.max(this.rateLimitUntilMs, this.now() + cooldownMs);
        return { preview: null, aborted: false };
      }
      if (!response.ok) return { preview: null, aborted: false };

      const payload = (await response.json()) as Partial<NowPlayingApiResponse> | null;
      if (!payload || payload.isAdBreak || !payload.track) {
        return { preview: null, aborted: false };
      }

      const preview = formatLiveTrackPreview(payload.track);
      if (!preview) return { preview: null, aborted: false };

      return {
        preview: {
          stationId: station.id,
          preview,
          artist: normalizeWhitespace(payload.track.artist),
          title: normalizeWhitespace(payload.track.title),
          updatedAtMs: this.now(),
        },
        aborted: false,
      };
    } catch {
      const aborted = Boolean(externalController?.signal.aborted && !timedOut && this.paused);
      return { preview: null, aborted };
    } finally {
      if (timeoutId !== null) {
        clearTimeout(timeoutId);
      }
    }
  }

  private setCacheEntry(stationId: string, data: LiveCardTrackPreview | null): void {
    const nowMs = this.now();
    this.cache.set(stationId, {
      stationId,
      data,
      fetchedAtMs: nowMs,
    });
    this.evictExpiredAndOverflow(nowMs);
  }

  private evictExpiredAndOverflow(nowMs: number): void {
    for (const [key, entry] of this.cache.entries()) {
      if (nowMs - entry.fetchedAtMs >= this.ttlMs) {
        this.cache.delete(key);
      }
    }

    if (this.cache.size <= this.maxCacheEntries) return;

    const entries = Array.from(this.cache.entries()).sort(
      (a, b) => a[1].fetchedAtMs - b[1].fetchedAtMs,
    );
    const excess = this.cache.size - this.maxCacheEntries;
    for (let i = 0; i < excess; i += 1) {
      const target = entries[i];
      if (target) {
        this.cache.delete(target[0]);
      }
    }
  }
}

let sharedClient: LiveCardMetadataClient | null = null;

export function createLiveCardMetadataClient(
  options?: LiveCardMetadataClientOptions,
): LiveCardMetadataClient {
  return new LiveCardMetadataClient(options);
}

export function getLiveCardMetadataClient(): LiveCardMetadataClient {
  if (!sharedClient) {
    sharedClient = new LiveCardMetadataClient();
  }
  return sharedClient;
}

export function useLiveCardMetadata(
  stations: readonly Station[],
  options: UseLiveCardMetadataOptions = {},
): Readonly<Record<string, LiveCardTrackPreview>> {
  const {
    enabled = true,
    pollIntervalMs = DEFAULT_LIVE_CARD_POLL_INTERVAL_MS,
    client: providedClient,
  } = options;

  const client = providedClient ?? getLiveCardMetadataClient();

  const eligibleStations = useMemo(
    () => stations.filter((station) => isEligibleLiveCardStation(station)),
    [stations],
  );

  const stationIdsKey = useMemo(
    () => eligibleStations.map((station) => station.id).join('|'),
    [eligibleStations],
  );

  const stationIds = useMemo(
    () => eligibleStations.map((station) => station.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stationIdsKey],
  );

  const [previews, setPreviews] = useState<Record<string, LiveCardTrackPreview>>(() =>
    enabled ? client.getSnapshot(stationIds) : {},
  );

  useEffect(() => {
    if (!enabled || eligibleStations.length === 0) {
      setPreviews({});
      return;
    }

    const syncSnapshot = (): void => {
      setPreviews(client.getSnapshot(stationIds));
    };

    const unsubscribe = client.subscribe(syncSnapshot);

    const handleActivityChange = (): void => {
      const active = isClientActiveForPolling();
      client.setPaused(!active);
      if (active) {
        client.requestStations(eligibleStations);
      }
    };

    handleActivityChange();
    syncSnapshot();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleActivityChange);
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('online', handleActivityChange);
      window.addEventListener('offline', handleActivityChange);
    }

    const intervalId = setInterval(() => {
      if (!isClientActiveForPolling()) return;
      client.requestStations(eligibleStations);
    }, Math.max(5_000, pollIntervalMs));

    return () => {
      unsubscribe();
      clearInterval(intervalId);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleActivityChange);
      }
      if (typeof window !== 'undefined') {
        window.removeEventListener('online', handleActivityChange);
        window.removeEventListener('offline', handleActivityChange);
      }
    };
  }, [client, eligibleStations, enabled, pollIntervalMs, stationIds]);

  return previews;
}
