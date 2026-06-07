/**
 * Data + consent hooks for the Government Statistics surface.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { fetchStatistics, type StatRow } from './statsApi';
import {
  readConsent,
  writeConsent,
  DEFAULT_CONSENT,
  type ConsentLevel,
} from './consent';

/* ── Statistics read hook ── */

export interface StatsDataState {
  rows: StatRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/**
 * Loads every row once (period filtering happens client-side because the full
 * dataset is tiny). Exposes loading / error / refetch for honest async states.
 */
export function useStatsData(): StatsDataState {
  const [rows, setRows] = useState<StatRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchStatistics();
    if (!mounted.current) return;
    if (result.error) {
      setError(result.error);
      setRows([]);
    } else {
      setRows(result.rows);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  return { rows, loading, error, refetch: load };
}

/* ── Consent hook (device-local; see consent.ts scope note) ── */

export interface StatsConsentState {
  /** Currently selected level. */
  level: ConsentLevel;
  /** Persist a new level locally. Toasts the device-local scope honestly. */
  setLevel: (next: ConsentLevel) => void;
  /** True once the stored value has been hydrated from localStorage. */
  ready: boolean;
}

export function useStatsConsent(scopeMessage: string): StatsConsentState {
  const [level, setLevelState] = useState<ConsentLevel>(DEFAULT_CONSENT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLevelState(readConsent());
    setReady(true);
  }, []);

  const setLevel = useCallback(
    (next: ConsentLevel) => {
      setLevelState(next);
      const ok = writeConsent(next);
      if (ok) {
        // Honest: the choice is saved on this device only, not yet server-side.
        toast.success(scopeMessage);
      } else {
        toast.error(scopeMessage);
      }
    },
    [scopeMessage],
  );

  return { level, setLevel, ready };
}
