/**
 * Data hooks for the Speakers Bureau.
 *
 * Thin wrappers over speakersApi that own loading/error/empty state so the
 * components can stay declarative. Every value originates from the live DB —
 * no mock data, no fabricated metrics.
 */
import { useCallback, useEffect, useState } from 'react';
import {
  fetchSpeakers,
  fetchSpeakerById,
  fetchTopics,
  fetchMySpeaker,
  fetchMyBookings,
  type SpeakerRow,
  type SpeakerBookingRow,
  type SpeakerFilters,
} from './speakersApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
}

/* ── Directory list (with filters) ── */

export function useSpeakers(filters: SpeakerFilters) {
  const [state, setState] = useState<AsyncState<SpeakerRow[]>>({
    data: [],
    loading: true,
    error: null,
  });

  // Serialize filters so the effect re-runs only on real changes.
  const key = JSON.stringify(filters);

  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchSpeakers(filters);
    setState({ data: res.data, loading: false, error: res.error });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}

/* ── Single speaker ── */

export function useSpeaker(id: string | null) {
  const [state, setState] = useState<AsyncState<SpeakerRow | null>>({
    data: null,
    loading: !!id,
    error: null,
  });

  const load = useCallback(async () => {
    if (!id) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchSpeakerById(id);
    setState({ data: res.data, loading: false, error: res.error });
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}

/* ── Distinct topics for the filter dropdown ── */

export function useSpeakerTopics() {
  const [topics, setTopics] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    void fetchTopics().then((res) => {
      if (!cancelled) setTopics(res.data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return topics;
}

/* ── The signed-in user's own speaker application (honest status) ── */

export function useMySpeaker(userId: string | null) {
  const [state, setState] = useState<AsyncState<SpeakerRow | null>>({
    data: null,
    loading: !!userId,
    error: null,
  });

  const load = useCallback(async () => {
    if (!userId) {
      setState({ data: null, loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchMySpeaker(userId);
    setState({ data: res.data, loading: false, error: res.error });
  }, [userId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}

/* ── The signed-in user's booking requests ── */

export function useMyBookings(requesterId: string | null) {
  const [state, setState] = useState<AsyncState<SpeakerBookingRow[]>>({
    data: [],
    loading: !!requesterId,
    error: null,
  });

  const load = useCallback(async () => {
    if (!requesterId) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetchMyBookings(requesterId);
    setState({ data: res.data, loading: false, error: res.error });
  }, [requesterId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { ...state, refetch: load };
}
