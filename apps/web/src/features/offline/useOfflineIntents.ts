/**
 * useOfflineIntents — persists the user's offline *intentions* to localStorage.
 *
 * Because no service-worker download/precache runtime exists yet, we cannot
 * (and must not pretend to) actually download content. Instead we honestly
 * record which content packages the user *wants* available offline, and which
 * offline settings they prefer. When the real offline runtime ships
 * (see the shared-request for sw.js), these intents become the queue it acts on.
 *
 * Nothing here fabricates progress or success — it stores declared preferences.
 */
import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'imkon_offline_intents';

/** Stable ids for the offline-content packages the platform plans to support. */
export type OfflinePackageId = 'education' | 'health' | 'maps' | 'docs';

/** Stable ids for client-side offline behavior preferences. */
export type OfflineSettingId = 'autoCacheRefresh' | 'lowDataMode' | 'offlineNotices';

export interface OfflineIntents {
  /** Package ids the user has requested be made available offline. */
  packages: OfflinePackageId[];
  /** Offline behavior toggles. */
  settings: Record<OfflineSettingId, boolean>;
}

const DEFAULT_INTENTS: OfflineIntents = {
  packages: [],
  settings: {
    autoCacheRefresh: true,
    lowDataMode: false,
    offlineNotices: true,
  },
};

function loadIntents(): OfflineIntents {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_INTENTS, settings: { ...DEFAULT_INTENTS.settings } };
    const parsed = JSON.parse(raw) as Partial<OfflineIntents>;
    return {
      packages: Array.isArray(parsed.packages)
        ? parsed.packages.filter((p): p is OfflinePackageId =>
            ['education', 'health', 'maps', 'docs'].includes(p as string),
          )
        : [],
      settings: { ...DEFAULT_INTENTS.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return { ...DEFAULT_INTENTS, settings: { ...DEFAULT_INTENTS.settings } };
  }
}

function saveIntents(intents: OfflineIntents) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(intents));
  } catch {
    /* storage full or unavailable — preference simply won't persist */
  }
}

export interface UseOfflineIntents {
  intents: OfflineIntents;
  /** True if the package is in the user's offline wishlist. */
  isPackageQueued: (id: OfflinePackageId) => boolean;
  /** Toggle a package's queued state; returns the new queued value. */
  togglePackage: (id: OfflinePackageId) => boolean;
  /** Set an offline setting toggle. */
  setSetting: (id: OfflineSettingId, value: boolean) => void;
}

export function useOfflineIntents(): UseOfflineIntents {
  const [intents, setIntents] = useState<OfflineIntents>(loadIntents);

  useEffect(() => {
    saveIntents(intents);
  }, [intents]);

  const isPackageQueued = useCallback(
    (id: OfflinePackageId) => intents.packages.includes(id),
    [intents.packages],
  );

  const togglePackage = useCallback((id: OfflinePackageId): boolean => {
    let nextQueued = false;
    setIntents(prev => {
      const has = prev.packages.includes(id);
      nextQueued = !has;
      return {
        ...prev,
        packages: has
          ? prev.packages.filter(p => p !== id)
          : [...prev.packages, id],
      };
    });
    return nextQueued;
  }, []);

  const setSetting = useCallback((id: OfflineSettingId, value: boolean) => {
    setIntents(prev => ({
      ...prev,
      settings: { ...prev.settings, [id]: value },
    }));
  }, []);

  return { intents, isPackageQueued, togglePackage, setSetting };
}
