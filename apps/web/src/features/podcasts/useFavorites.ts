/**
 * Per-device podcast favorites stored in localStorage.
 *
 * Scope note (honest): favorites are intentionally device-local. There is no
 * podcast_favorites table or RLS-backed per-user favorites store in the schema,
 * so syncing across devices is not yet possible. The UI surfaces this honestly
 * ("saved on this device"). A server-backed favorites table is requested in
 * audit/raw/shared-requests-podcasts.md.
 */

import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'imkon.podcasts.favorites.v1';

function readStored(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((v): v is string => typeof v === 'string');
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readStored());
  }, []);

  const persist = useCallback((next: string[]) => {
    setIds(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage may be unavailable (private mode / quota) — keep in-memory only.
    }
  }, []);

  const isFavorite = useCallback((id: string) => ids.includes(id), [ids]);

  const toggleFavorite = useCallback(
    (id: string): boolean => {
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      persist(next);
      return next.includes(id);
    },
    [ids, persist],
  );

  return { ids, isFavorite, toggleFavorite };
}
