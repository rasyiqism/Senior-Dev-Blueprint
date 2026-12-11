/**
 * Generic In-Memory Cache with Request Coalescing (Single-Flight) & Stale-While-Revalidate.
 * Prevents cache stampedes (thundering herd) on public endpoints and hot database queries.
 */

export interface CacheOptions {
  /** Default Time-to-Live in milliseconds */
  defaultTtlMs?: number;
  /** Maximum number of entries before oldest are purged */
  maxEntries?: number;
  /** Interval in milliseconds for automatic expired key cleanup (default 30s) */
  cleanupIntervalMs?: number;
}

export interface GetOrComputeOptions {
  /** Override TTL for this specific key in milliseconds */
  ttlMs?: number;
  /** If true, return stale data immediately while computing fresh data in background */
  staleWhileRevalidate?: boolean;
}

export class InMemoryCache<T = any> {
  private store = new Map<string, { data: T; expiresAt: number }>();
  private inflight = new Map<string, Promise<T>>();
  private defaultTtlMs: number;
  private maxEntries: number;
  private cleanupTimer?: NodeJS.Timeout;

  constructor(options: CacheOptions = {}) {
    this.defaultTtlMs = options.defaultTtlMs ?? 15_000;
    this.maxEntries = options.maxEntries ?? 10_000;

    const cleanupInterval = options.cleanupIntervalMs ?? 30_000;
    if (typeof setInterval !== 'undefined') {
      this.cleanupTimer = setInterval(() => this.cleanup(), cleanupInterval);
      if (this.cleanupTimer && typeof this.cleanupTimer.unref === 'function') {
        this.cleanupTimer.unref();
      }
    }
  }

  /**
   * Retrieves an item from the cache if it has not expired.
   */
  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }
    return entry.data;
  }

  /**
   * Retrieves an item from the cache, allowing stale data if present.
   */
  getRaw(key: string): { data: T; isStale: boolean } | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    const isStale = Date.now() > entry.expiresAt;
    return { data: entry.data, isStale };
  }

  /**
   * Stores an item in the cache with a given TTL.
   */
  set(key: string, data: T, ttlMs?: number): void {
    if (this.store.size >= this.maxEntries) {
      // Evict first (oldest) key
      const firstKey = this.store.keys().next().value;
      if (firstKey) this.store.delete(firstKey);
    }
    const duration = ttlMs !== undefined ? ttlMs : this.defaultTtlMs;
    this.store.set(key, {
      data,
      expiresAt: Date.now() + duration
    });
  }

  /**
   * Request coalescing (single-flight) execution.
   * All callers requesting the same key at the same time share ONE compute Promise.
   */
  async singleFlight(key: string, compute: () => Promise<T>): Promise<T> {
    const existing = this.inflight.get(key);
    if (existing) return existing;

    const promise = compute().finally(() => {
      this.inflight.delete(key);
    });

    this.inflight.set(key, promise);
    return promise;
  }

  /**
   * Return cached data when fresh. On miss/expiry, run a single-flight computation.
   * Supports the `staleWhileRevalidate` option.
   */
  async getOrCompute(
    key: string,
    compute: () => Promise<T>,
    options: GetOrComputeOptions = {}
  ): Promise<T> {
    const raw = this.getRaw(key);
    const ttl = options.ttlMs !== undefined ? options.ttlMs : this.defaultTtlMs;

    // 1. Cache HIT (Fresh)
    if (raw && !raw.isStale) {
      return raw.data;
    }

    // 2. Cache HIT but Stale (Stale-While-Revalidate)
    if (raw && raw.isStale && options.staleWhileRevalidate) {
      // Run a background refresh via single-flight without blocking the return
      this.singleFlight(key, async () => {
        try {
          const fresh = await compute();
          this.set(key, fresh, ttl);
          return fresh;
        } catch (e) {
          console.warn(`[Cache] Background SWR refresh failed for key "${key}":`, e);
          return raw.data;
        }
      });
      return raw.data;
    }

    // 3. Cache MISS or expired without SWR: Single-flight compute & cache
    return this.singleFlight(key, async () => {
      const fresh = await compute();
      this.set(key, fresh, ttl);
      return fresh;
    });
  }

  /**
   * Deletes a specific cache entry by key.
   */
  delete(key: string): boolean {
    this.inflight.delete(key);
    return this.store.delete(key);
  }

  /**
   * Deletes all cache entries whose key starts with the given prefix.
   */
  deleteByPrefix(prefix: string): number {
    let deletedCount = 0;
    for (const key of this.store.keys()) {
      if (key.startsWith(prefix)) {
        this.delete(key);
        deletedCount++;
      }
    }
    return deletedCount;
  }

  /**
   * Clears all cache entries.
   */
  clear(): void {
    this.store.clear();
    this.inflight.clear();
  }

  /**
   * Removes expired entries.
   */
  cleanup(): number {
    const now = Date.now();
    let cleaned = 0;
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.expiresAt) {
        this.store.delete(key);
        cleaned++;
      }
    }
    return cleaned;
  }

  /**
   * Number of entries currently stored.
   */
  get size(): number {
    return this.store.size;
  }
}

/**
 * Factory helper to create a ready-to-use shared cache.
 */
export function createInMemoryCache<T = any>(options?: CacheOptions): InMemoryCache<T> {
  return new InMemoryCache<T>(options);
}
