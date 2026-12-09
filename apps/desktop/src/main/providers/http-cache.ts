export interface HttpCacheOptions {
  defaultTtlMs?: number;
  maxEntries?: number;
}

interface CacheEntry<T> {
  value: T;
  fetchedAtMs: number;
  expiresAtMs: number;
}

/**
 * Generic TTL cache with stale-while-error fallback and in-flight deduplication.
 */
export class HttpCache {
  private readonly defaultTtlMs: number;
  private readonly maxEntries: number;
  private readonly store = new Map<string, CacheEntry<unknown>>();
  private readonly inflight = new Map<string, Promise<unknown>>();

  constructor(options: HttpCacheOptions = {}) {
    this.defaultTtlMs = Math.max(0, options.defaultTtlMs ?? 5 * 60 * 1000);
    this.maxEntries = Math.max(1, options.maxEntries ?? 250);
  }

  public get<T>(key: string, nowMs: number = Date.now()): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    if (nowMs > entry.expiresAtMs) {
      return undefined;
    }
    return entry.value as T;
  }

  public getStale<T>(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) {
      return undefined;
    }
    return entry.value as T;
  }

  public set<T>(key: string, value: T, ttlMs?: number, nowMs: number = Date.now()): void {
    const effectiveTtl = ttlMs ?? this.defaultTtlMs;
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= this.maxEntries) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this.store.delete(oldestKey);
      }
    }

    this.store.set(key, {
      value,
      fetchedAtMs: nowMs,
      expiresAtMs: nowMs + Math.max(0, effectiveTtl),
    });
  }

  public delete(key: string): boolean {
    return this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
    this.inflight.clear();
  }

  public size(): number {
    return this.store.size;
  }

  /**
   * Returns fresh cached value if present; otherwise executes `fetcher`
   * (deduplicating concurrent calls for the same key). If `fetcher` rejects
   * and a stale cached entry exists, returns the stale entry (stale-while-error).
   */
  public async getOrFetch<T>(
    key: string,
    fetcher: () => Promise<T>,
    ttlMs?: number,
  ): Promise<T> {
    const fresh = this.get<T>(key);
    if (fresh !== undefined) {
      return fresh;
    }

    const pending = this.inflight.get(key);
    if (pending) {
      return pending as Promise<T>;
    }

    const task: Promise<T> = (async () => {
      try {
        const result = await fetcher();
        this.set(key, result, ttlMs);
        return result;
      } catch (err: unknown) {
        const stale = this.getStale<T>(key);
        if (stale !== undefined) {
          return stale;
        }
        throw err;
      } finally {
        this.inflight.delete(key);
      }
    })();

    this.inflight.set(key, task);
    return task;
  }
}
