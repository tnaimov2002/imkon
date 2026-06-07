/**
 * USL Translator data hooks (read side).
 *
 * Thin React wrappers over uslApi that expose loading/error/empty so every
 * screen renders honest async states. Signs and stats are public-read; progress
 * is user-scoped via useAuth.
 */

import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchSigns,
  fetchDictionaryStats,
  fetchProgress,
  type SignRow,
  type DictionaryStats,
  type LearningProgressRow,
} from './uslApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useSigns(): AsyncState<SignRow[]> {
  const [data, setData] = useState<SignRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchSigns();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export function useDictionaryStats(): AsyncState<DictionaryStats | null> {
  const [data, setData] = useState<DictionaryStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchDictionaryStats();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export function useProgress(): AsyncState<LearningProgressRow[]> {
  const { user } = useAuth();
  const [data, setData] = useState<LearningProgressRow[]>([]);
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
    const result = await fetchProgress(user.id);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}
