/**
 * Data hooks for Oral History.
 * Own loading/error/empty state over oralHistoryApi. All values are real.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  fetchMyRecordings,
  fetchPublicRecordings,
  fetchStats,
  type RecordingRow,
  type OralHistoryStats,
  type PublicFilters,
} from './oralHistoryApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
}

export function useMyRecordings(userId: string | null) {
  const [state, setState] = useState<AsyncState<RecordingRow[]>>({
    data: [],
    loading: !!userId,
    error: null,
  });

  const load = useCallback(async () => {
    if (!userId) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchMyRecordings(userId);
    setState({ data: res.data, loading: false, error: res.error });
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}

export function usePublicRecordings(filters: PublicFilters = {}) {
  const [state, setState] = useState<AsyncState<RecordingRow[]>>({
    data: [],
    loading: true,
    error: null,
  });
  const key = JSON.stringify(filters);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchPublicRecordings(filters);
    setState({ data: res.data, loading: false, error: res.error });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}

export function useOralHistoryStats(userId: string | null) {
  const [stats, setStats] = useState<OralHistoryStats>({ myRecordings: 0, published: 0 });

  const load = useCallback(async () => {
    const res = await fetchStats(userId);
    setStats(res.data);
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { stats, refetch: load };
}
