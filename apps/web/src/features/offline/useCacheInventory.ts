/**
 * useCacheInventory — real Cache Storage inventory via the Cache API.
 *
 * Enumerates caches.keys(), counts entries per cache, and estimates byte size
 * by reading each cached Response's Content-Length (falling back to reading the
 * blob when the header is absent). Reports honestly:
 *  - unsupported  → Cache API missing
 *  - empty        → API present but no caches exist (the current reality, since
 *                   no service worker populates the cache yet)
 *  - populated    → real cache names, entry counts, and (best-effort) sizes
 *
 * No fabricated content packages — only what the browser actually has.
 */
import { useCallback, useEffect, useState } from 'react';

export interface CacheEntry {
  name: string;
  entryCount: number;
  /** Best-effort byte size; null when it could not be measured. */
  byteSize: number | null;
}

export interface CacheInventoryState {
  supported: boolean;
  loading: boolean;
  caches: CacheEntry[];
  error: string | null;
  refresh: () => void;
}

function isSupported(): boolean {
  return typeof window !== 'undefined' && 'caches' in window;
}

async function measureCache(name: string): Promise<CacheEntry> {
  const cache = await caches.open(name);
  const requests = await cache.keys();
  let byteSize: number | null = 0;

  for (const request of requests) {
    try {
      const response = await cache.match(request);
      if (!response) continue;
      const lengthHeader = response.headers.get('content-length');
      if (lengthHeader) {
        const parsed = parseInt(lengthHeader, 10);
        if (!Number.isNaN(parsed)) {
          byteSize = (byteSize ?? 0) + parsed;
          continue;
        }
      }
      // No header — read the blob to measure (clone to avoid consuming).
      const blob = await response.clone().blob();
      byteSize = (byteSize ?? 0) + blob.size;
    } catch {
      // If any entry can't be measured, mark the total as unknown rather
      // than reporting a misleadingly small number.
      byteSize = null;
      break;
    }
  }

  return { name, entryCount: requests.length, byteSize };
}

export function useCacheInventory(): CacheInventoryState {
  const supported = isSupported();
  const [loading, setLoading] = useState(supported);
  const [entries, setEntries] = useState<CacheEntry[]>([]);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    if (!isSupported()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const names = await caches.keys();
      const measured = await Promise.all(names.map(measureCache));
      setEntries(measured);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'cache_read_failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  return {
    supported,
    loading,
    caches: entries,
    error,
    refresh: () => void run(),
  };
}
