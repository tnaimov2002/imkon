/**
 * Oila data hooks — thin React wrappers over oilaApi.ts.
 *
 * Each hook is user-scoped via useAuth(), exposes loading/error/data and a
 * refetch, and never fabricates data. Reads run only when a user is present.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchMembers,
  fetchEvents,
  fetchMessages,
  fetchResources,
  fetchInvites,
  fetchStats,
  type FamilyMemberRow,
  type FamilyEventRow,
  type FamilyMessageRow,
  type FamilyResourceItem,
  type DelegationRow,
  type OilaStats,
} from './oilaApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

function useUserResource<T>(
  loader: (userId: string) => Promise<{ data: T; error: string | null }>,
  empty: T,
): AsyncState<T> {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [data, setData] = useState<T>(empty);
  const [loading, setLoading] = useState<boolean>(Boolean(userId));
  const [error, setError] = useState<string | null>(null);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const refetch = useCallback(async () => {
    if (!userId) {
      setData(empty);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await loaderRef.current(userId);
    setData(res.data);
    setError(res.error);
    setLoading(false);
    // `empty` is a stable literal supplied by callers; intentionally excluded.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  return { data, loading, error, refetch };
}

export function useFamilyMembers(): AsyncState<FamilyMemberRow[]> {
  return useUserResource<FamilyMemberRow[]>(fetchMembers, []);
}

export function useFamilyEvents(): AsyncState<FamilyEventRow[]> {
  return useUserResource<FamilyEventRow[]>(fetchEvents, []);
}

export function useFamilyMessages(): AsyncState<FamilyMessageRow[]> {
  return useUserResource<FamilyMessageRow[]>(fetchMessages, []);
}

export function useFamilyResources(): AsyncState<FamilyResourceItem[]> {
  return useUserResource<FamilyResourceItem[]>(fetchResources, []);
}

export function useFamilyInvites(): AsyncState<DelegationRow[]> {
  return useUserResource<DelegationRow[]>(fetchInvites, []);
}

const EMPTY_STATS: OilaStats = {
  members: 0,
  upcomingEvents: 0,
  resources: 0,
  messages: 0,
  pendingInvites: 0,
};

export function useOilaStats(): AsyncState<OilaStats> {
  return useUserResource<OilaStats>(fetchStats, EMPTY_STATS);
}
