/**
 * Bolalar data hooks (read + write side).
 *
 * Thin React wrappers over bolalarApi that expose loading/error/empty so every
 * screen renders honest async states. Children & milestones are user/parent-scoped
 * via useAuth; facilities, institutions, resources, groups are public catalogs;
 * forum is public-read + authed write.
 */

import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchChildren,
  fetchMilestones,
  fetchFacilities,
  fetchInstitutions,
  fetchParentResources,
  fetchForumPosts,
  fetchSupportGroups,
  fetchMyMemberships,
  type ChildProfileRow,
  type ChildMilestoneRow,
  type FacilityRow,
  type InstitutionRow,
  type ParentResourceRow,
  type ForumPostRow,
  type SupportGroupRow,
  type GroupMembershipRow,
} from './bolalarApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/* ── Children (parent-scoped) ── */

interface ChildrenState extends AsyncState<ChildProfileRow[]> {
  setData: Dispatch<SetStateAction<ChildProfileRow[]>>;
}

export function useChildren(): ChildrenState {
  const { user } = useAuth();
  const [data, setData] = useState<ChildProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setData([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchChildren(user.id);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load, setData };
}

/* ── Milestones (per-child; achieved-state map) ── */

interface MilestonesState {
  /** map of milestone_key → achieved row (only persisted rows are present) */
  byKey: Record<string, ChildMilestoneRow>;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  /** optimistic local override of one key (used during toggle) */
  applyOptimistic: (row: ChildMilestoneRow | null, key: string, achieved: boolean) => void;
  /** revert to a known snapshot (rollback) */
  setSnapshot: (snapshot: Record<string, ChildMilestoneRow>) => void;
}

export function useMilestones(childId: string | null): MilestonesState {
  const { user } = useAuth();
  const [byKey, setByKey] = useState<Record<string, ChildMilestoneRow>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id || !childId) {
      setByKey({});
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchMilestones(user.id, childId);
    const map: Record<string, ChildMilestoneRow> = {};
    for (const row of result.data) map[row.milestone_key] = row;
    setByKey(map);
    setError(result.error);
    setLoading(false);
  }, [user?.id, childId]);

  useEffect(() => {
    void load();
  }, [load]);

  const applyOptimistic = useCallback(
    (row: ChildMilestoneRow | null, key: string, achieved: boolean) => {
      setByKey((prev) => {
        const next = { ...prev };
        if (row) {
          next[key] = row;
        } else if (achieved) {
          // synthetic optimistic row until the server confirms
          next[key] = {
            id: `optimistic-${key}`,
            user_id: user?.id ?? '',
            child_id: childId ?? '',
            milestone_key: key,
            area: prev[key]?.area ?? 'general',
            achieved: true,
            achieved_at: new Date().toISOString(),
            notes: prev[key]?.notes ?? null,
            created_at: new Date().toISOString(),
          };
        } else {
          // mark not-achieved (keep row so we can show date cleared)
          const existing = prev[key];
          if (existing) {
            next[key] = { ...existing, achieved: false, achieved_at: null };
          }
        }
        return next;
      });
    },
    [user?.id, childId],
  );

  const setSnapshot = useCallback((snapshot: Record<string, ChildMilestoneRow>) => {
    setByKey(snapshot);
  }, []);

  return { byKey, loading, error, refetch: load, applyOptimistic, setSnapshot };
}

/* ── Facilities (public catalog) ── */

export function useFacilities(): AsyncState<FacilityRow[]> {
  const [data, setData] = useState<FacilityRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchFacilities();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Institutions (public catalog) ── */

export function useInstitutions(): AsyncState<InstitutionRow[]> {
  const [data, setData] = useState<InstitutionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchInstitutions();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Parenting resources (public catalog) ── */

export function useParentResources(): AsyncState<ParentResourceRow[]> {
  const [data, setData] = useState<ParentResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchParentResources();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Forum posts (public read) ── */

interface ForumState extends AsyncState<ForumPostRow[]> {
  setData: Dispatch<SetStateAction<ForumPostRow[]>>;
}

export function useForumPosts(): ForumState {
  const [data, setData] = useState<ForumPostRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchForumPosts();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load, setData };
}

/* ── Support groups + my memberships ── */

interface GroupsState {
  groups: SupportGroupRow[];
  memberships: GroupMembershipRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setMemberships: Dispatch<SetStateAction<GroupMembershipRow[]>>;
}

export function useSupportGroups(): GroupsState {
  const { user } = useAuth();
  const [groups, setGroups] = useState<SupportGroupRow[]>([]);
  const [memberships, setMemberships] = useState<GroupMembershipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const [groupsRes, memberRes] = await Promise.all([
      fetchSupportGroups(),
      user?.id ? fetchMyMemberships(user.id) : Promise.resolve({ data: [], error: null }),
    ]);
    setGroups(groupsRes.data);
    setMemberships(memberRes.data);
    setError(groupsRes.error ?? memberRes.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { groups, memberships, loading, error, refetch: load, setMemberships };
}

/* ── Favorites (localStorage; honest device-only scope) ──
 *
 * Therapy favorites are stored locally per device. There is no server favorites
 * table for facilities, so we are explicit in the UI that this list is saved on
 * this device only (documented in remlog). Keyed per authenticated user so a
 * shared device does not leak one parent's saved facilities to another.
 */

const FAV_PREFIX = 'imkon_bolalar_fav_facilities';

function favKey(userId: string | undefined): string {
  return userId ? `${FAV_PREFIX}:${userId}` : `${FAV_PREFIX}:anon`;
}

export function useFacilityFavorites(): {
  favorites: Set<string>;
  toggle: (id: string) => void;
  isFavorite: (id: string) => boolean;
} {
  const { user } = useAuth();
  const storageKey = useMemo(() => favKey(user?.id), [user?.id]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setFavorites(new Set(parsed.filter((x): x is string => typeof x === 'string')));
          return;
        }
      }
      setFavorites(new Set());
    } catch {
      setFavorites(new Set());
    }
  }, [storageKey]);

  const persist = useCallback(
    (next: Set<string>) => {
      try {
        window.localStorage.setItem(storageKey, JSON.stringify([...next]));
      } catch {
        // localStorage unavailable (private mode / quota) — keep in-memory only.
      }
    },
    [storageKey],
  );

  const toggle = useCallback(
    (id: string) => {
      setFavorites((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        persist(next);
        return next;
      });
    },
    [persist],
  );

  const isFavorite = useCallback((id: string) => favorites.has(id), [favorites]);

  return { favorites, toggle, isFavorite };
}
