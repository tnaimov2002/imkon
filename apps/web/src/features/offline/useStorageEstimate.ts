/**
 * useStorageEstimate — real on-device storage usage via the StorageManager API
 * (navigator.storage.estimate()). No fabricated quotas or fake gauges: when the
 * API is unsupported the hook returns a clear `supported: false` state so the UI
 * can show an honest "not available" message instead of inventing numbers.
 */
import { useCallback, useEffect, useState } from 'react';

export interface StorageEstimateState {
  /** StorageManager.estimate() is available in this browser. */
  supported: boolean;
  /** True while the first estimate is loading. */
  loading: boolean;
  /** Bytes currently used by this origin, or null if unknown. */
  usage: number | null;
  /** Total bytes available to this origin, or null if unknown. */
  quota: number | null;
  /** Fraction used (0–1), or null if either value is unknown. */
  ratio: number | null;
  /** Set if the estimate call threw. */
  error: string | null;
  /** Re-run the estimate (e.g. after the user changes downloads). */
  refresh: () => void;
}

function isSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.storage &&
    typeof navigator.storage.estimate === 'function'
  );
}

export function useStorageEstimate(): StorageEstimateState {
  const supported = isSupported();
  const [loading, setLoading] = useState(supported);
  const [usage, setUsage] = useState<number | null>(null);
  const [quota, setQuota] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = useCallback(async () => {
    if (!isSupported()) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const estimate = await navigator.storage.estimate();
      setUsage(typeof estimate.usage === 'number' ? estimate.usage : null);
      setQuota(typeof estimate.quota === 'number' ? estimate.quota : null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'estimate_failed');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void run();
  }, [run]);

  const ratio =
    usage !== null && quota !== null && quota > 0 ? usage / quota : null;

  return {
    supported,
    loading,
    usage,
    quota,
    ratio,
    error,
    refresh: () => void run(),
  };
}
