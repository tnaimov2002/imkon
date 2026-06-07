/**
 * useBuddyData — React data hooks for the Buddy feature.
 *
 * Thin, auth-aware wrappers around buddyApi. Each hook owns its own loading /
 * error state and exposes a refetch. No fabricated data: when there is no auth
 * user or the backend is missing, hooks return honest empty/pending states.
 */
import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchMyMatches,
  fetchPublicProfiles,
  fetchCircles,
  fetchMyMemberships,
  fetchBuddyStats,
  type BuddyMatchRow,
  type PublicProfile,
  type ChapterRow,
  type ChapterMembershipRow,
  type PlatformStat,
} from './buddyApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  backendMissing: boolean;
}

/* ── Matches (the current user's buddy rows) ── */

export interface UseMyMatches extends AsyncState<BuddyMatchRow[]> {
  refetch: () => Promise<void>;
}

export function useMyMatches(): UseMyMatches {
  const { user, isLoading: authLoading } = useAuth();
  const [data, setData] = useState<BuddyMatchRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await fetchMyMatches();
    setData(res.data);
    setError(res.error);
    setBackendMissing(res.backendMissing);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    void load();
  }, [authLoading, load]);

  return { data, loading: loading || authLoading, error, backendMissing, refetch: load };
}

/* ── Public profiles for a set of ids ── */

export function usePublicProfiles(ids: string[]): {
  profiles: Record<string, PublicProfile>;
  loading: boolean;
} {
  const key = Array.from(new Set(ids.filter(Boolean))).sort().join(',');
  const [profiles, setProfiles] = useState<Record<string, PublicProfile>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const list = key ? key.split(',') : [];
    if (list.length === 0) {
      setProfiles({});
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchPublicProfiles(list).then((res) => {
      if (cancelled) return;
      const map: Record<string, PublicProfile> = {};
      for (const p of res.data) map[p.id] = p;
      setProfiles(map);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [key]);

  return { profiles, loading };
}

/* ── Circles + memberships ── */

export interface UseCircles {
  circles: ChapterRow[];
  memberships: ChapterMembershipRow[];
  loading: boolean;
  error: string | null;
  backendMissing: boolean;
  refetch: () => Promise<void>;
}

export function useCircles(): UseCircles {
  const { user, isLoading: authLoading } = useAuth();
  const [circles, setCircles] = useState<ChapterRow[]>([]);
  const [memberships, setMemberships] = useState<ChapterMembershipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const circlesRes = await fetchCircles();
    setCircles(circlesRes.data);
    setBackendMissing(circlesRes.backendMissing);
    if (circlesRes.error) setError(circlesRes.error);

    if (user?.id) {
      const memRes = await fetchMyMemberships(user.id);
      setMemberships(memRes.data);
      if (memRes.error && !circlesRes.error) setError(memRes.error);
    } else {
      setMemberships([]);
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    if (authLoading) return;
    void load();
  }, [authLoading, load]);

  return { circles, memberships, loading: loading || authLoading, error, backendMissing, refetch: load };
}

/* ── Stats ── */

export function useBuddyStats(): AsyncState<PlatformStat[]> {
  const [data, setData] = useState<PlatformStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchBuddyStats().then((res) => {
      if (cancelled) return;
      setData(res.data);
      setError(res.error);
      setBackendMissing(res.backendMissing);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error, backendMissing };
}

/* ── Selector re-exports ── */
/* Selectors live in buddyApi but are commonly imported alongside these hooks; */
/* re-export them here so component imports resolve from a single module. */
export {
  selectActiveMatch,
  selectPendingRequest,
  partnerIdOf,
  readCheckIns,
} from './buddyApi';
