/**
 * useMentorData — React hooks wrapping mentorApi for the Mentor feature.
 *
 * Each hook is scoped to the signed-in user, exposes honest loading/error/empty
 * states, and never fabricates data. Writes return a boolean ok so callers can
 * gate UI (toasts, navigation, optimistic updates) on a confirmed DB result.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  loadCheckIns,
  insertCheckIn,
  loadGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  loadJournalEntries,
  insertJournalEntry,
  loadMentorConversation,
  type MoodEntryRow,
  type GoalRow,
  type JournalEntryRow,
  type MentorConversationRow,
  type NewCheckIn,
  type NewGoal,
  type GoalUpdate,
  type NewJournalEntry,
} from './mentorApi';

/* ── Check-ins ── */

export interface UseCheckInsResult {
  entries: MoodEntryRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  submit: (payload: NewCheckIn) => Promise<boolean>;
  submitting: boolean;
}

export function useCheckIns(): UseCheckInsResult {
  const { user } = useAuth();
  const [entries, setEntries] = useState<MoodEntryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const activeRef = useRef(true);

  const refetch = useCallback(async () => {
    if (!user?.id) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await loadCheckIns(user.id);
    if (!activeRef.current) return;
    setEntries(data);
    setError(err);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    activeRef.current = true;
    void refetch();
    return () => {
      activeRef.current = false;
    };
  }, [refetch]);

  const submit = useCallback(
    async (payload: NewCheckIn): Promise<boolean> => {
      if (!user?.id) return false;
      setSubmitting(true);
      const { ok } = await insertCheckIn(user.id, payload);
      setSubmitting(false);
      if (ok) await refetch();
      return ok;
    },
    [user?.id, refetch],
  );

  return { entries, loading, error, refetch, submit, submitting };
}

/* ── Goals ── */

export interface UseGoalsResult {
  goals: GoalRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  create: (goal: NewGoal) => Promise<boolean>;
  update: (id: string, updates: GoalUpdate) => Promise<boolean>;
  remove: (id: string) => Promise<boolean>;
  mutating: boolean;
}

export function useGoals(): UseGoalsResult {
  const { user } = useAuth();
  const [goals, setGoals] = useState<GoalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mutating, setMutating] = useState(false);
  const activeRef = useRef(true);

  const refetch = useCallback(async () => {
    if (!user?.id) {
      setGoals([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await loadGoals(user.id);
    if (!activeRef.current) return;
    setGoals(data);
    setError(err);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    activeRef.current = true;
    void refetch();
    return () => {
      activeRef.current = false;
    };
  }, [refetch]);

  const create = useCallback(
    async (goal: NewGoal): Promise<boolean> => {
      if (!user?.id) return false;
      setMutating(true);
      const { data } = await createGoal(user.id, goal);
      setMutating(false);
      if (data) await refetch();
      return Boolean(data);
    },
    [user?.id, refetch],
  );

  const update = useCallback(
    async (id: string, updates: GoalUpdate): Promise<boolean> => {
      setMutating(true);
      const { data } = await updateGoal(id, updates);
      setMutating(false);
      if (data) await refetch();
      return Boolean(data);
    },
    [refetch],
  );

  const remove = useCallback(
    async (id: string): Promise<boolean> => {
      setMutating(true);
      const { ok } = await deleteGoal(id);
      setMutating(false);
      if (ok) await refetch();
      return ok;
    },
    [refetch],
  );

  return { goals, loading, error, refetch, create, update, remove, mutating };
}

/* ── Journal ── */

export interface UseJournalResult {
  entries: JournalEntryRow[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  add: (entry: NewJournalEntry) => Promise<boolean>;
  adding: boolean;
}

export function useJournal(): UseJournalResult {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const activeRef = useRef(true);

  const refetch = useCallback(async () => {
    if (!user?.id) {
      setEntries([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: err } = await loadJournalEntries(user.id);
    if (!activeRef.current) return;
    setEntries(data);
    setError(err);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    activeRef.current = true;
    void refetch();
    return () => {
      activeRef.current = false;
    };
  }, [refetch]);

  const add = useCallback(
    async (entry: NewJournalEntry): Promise<boolean> => {
      if (!user?.id) return false;
      setAdding(true);
      const { ok } = await insertJournalEntry(user.id, entry);
      setAdding(false);
      if (ok) await refetch();
      return ok;
    },
    [user?.id, refetch],
  );

  return { entries, loading, error, refetch, add, adding };
}

/* ── Mentor conversation (initial load only; chat manages live turns) ── */

export interface UseMentorConversationResult {
  conversation: MentorConversationRow | null;
  loading: boolean;
  error: string | null;
}

export function useMentorConversation(): UseMentorConversationResult {
  const { user } = useAuth();
  const [conversation, setConversation] = useState<MentorConversationRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    if (!user?.id) {
      setConversation(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    void (async () => {
      const { data, error: err } = await loadMentorConversation(user.id);
      if (!active) return;
      setConversation(data);
      setError(err);
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  return { conversation, loading, error };
}
