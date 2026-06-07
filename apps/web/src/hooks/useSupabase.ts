/**
 * Reusable Supabase data hooks for IMKON modules.
 * Replaces hardcoded mock data with real database CRUD operations.
 *
 * Usage:
 *   const { data, loading, error, refetch } = useSupabaseQuery('courses', {
 *     select: '*',
 *     filters: { category: 'programming' },
 *     orderBy: { column: 'created_at', ascending: false },
 *     limit: 20,
 *   });
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { supabaseAny as supabase } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';

/* ── Types ── */

export interface QueryOptions {
  /** Columns to select (default: '*') */
  select?: string;
  /** Simple equality filters */
  filters?: Record<string, unknown>;
  /** Order results */
  orderBy?: { column: string; ascending?: boolean };
  /** Limit results */
  limit?: number;
  /** Offset for pagination */
  offset?: number;
  /** Schema (for multi-schema tables) */
  schema?: string;
  /** Skip initial fetch (manual trigger) */
  skip?: boolean;
  /** Enable realtime subscription */
  realtime?: boolean;
}

export interface QueryResult<T> {
  data: T[];
  loading: boolean;
  error: string | null;
  count: number | null;
  refetch: () => Promise<void>;
}

export interface MutationResult<T> {
  loading: boolean;
  error: string | null;
  insert: (row: Partial<T>) => Promise<T | null>;
  update: (id: string, updates: Partial<T>) => Promise<T | null>;
  remove: (id: string) => Promise<boolean>;
  upsert: (row: Partial<T>) => Promise<T | null>;
}

/* ── Query Hook ── */

export function useSupabaseQuery<T = Record<string, unknown>>(
  table: string,
  options: QueryOptions = {},
): QueryResult<T> {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(!options.skip);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from(table)
        .select(optionsRef.current.select || '*', { count: 'estimated' });

      // Apply filters
      if (optionsRef.current.filters) {
        for (const [key, value] of Object.entries(optionsRef.current.filters)) {
          if (value !== undefined && value !== null) {
            query = query.eq(key, value);
          }
        }
      }

      // Apply ordering
      if (optionsRef.current.orderBy) {
        query = query.order(optionsRef.current.orderBy.column, {
          ascending: optionsRef.current.orderBy.ascending ?? false,
        });
      }

      // Apply limit
      if (optionsRef.current.limit) {
        query = query.limit(optionsRef.current.limit);
      }

      // Apply offset
      if (optionsRef.current.offset) {
        query = query.range(
          optionsRef.current.offset,
          optionsRef.current.offset + (optionsRef.current.limit || 20) - 1,
        );
      }

      const { data: rows, error: queryError, count: totalCount } = await query;

      if (queryError) {
        setError(queryError.message);
        console.error(`[useSupabaseQuery] Error querying ${table}:`, queryError);
      } else {
        setData((rows as T[]) || []);
        setCount(totalCount);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      setError(message);
      console.error(`[useSupabaseQuery] Exception querying ${table}:`, err);
    } finally {
      setLoading(false);
    }
  }, [table]);

  // Initial fetch
  useEffect(() => {
    if (!options.skip) {
      fetchData();
    }
  }, [fetchData, options.skip]);

  // Realtime subscription
  useEffect(() => {
    if (!options.realtime) return;

    const channel = supabase
      .channel(`${table}_changes`)
      .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table, options.realtime, fetchData]);

  return { data, loading, error, count, refetch: fetchData };
}

/* ── Mutation Hook ── */

export function useSupabaseMutation<T = Record<string, unknown>>(
  table: string,
): MutationResult<T> {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const insert = useCallback(async (row: Partial<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: insertError } = await supabase
        .from(table)
        .insert(row as Record<string, unknown>)
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
        return null;
      }
      return data as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Insert failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [table]);

  const update = useCallback(async (id: string, updates: Partial<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: updateError } = await supabase
        .from(table)
        .update(updates as Record<string, unknown>)
        .eq('id', id)
        .select()
        .single();

      if (updateError) {
        setError(updateError.message);
        return null;
      }
      return data as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [table]);

  const remove = useCallback(async (id: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const { error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq('id', id);

      if (deleteError) {
        setError(deleteError.message);
        return false;
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
      return false;
    } finally {
      setLoading(false);
    }
  }, [table]);

  const upsert = useCallback(async (row: Partial<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: upsertError } = await supabase
        .from(table)
        .upsert(row as Record<string, unknown>)
        .select()
        .single();

      if (upsertError) {
        setError(upsertError.message);
        return null;
      }
      return data as T;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upsert failed');
      return null;
    } finally {
      setLoading(false);
    }
  }, [table]);

  return { loading, error, insert, update, remove, upsert };
}

/* ── User-scoped query (auto-filters by user_id) ── */

export function useUserData<T = Record<string, unknown>>(
  table: string,
  options: Omit<QueryOptions, 'filters'> & { extraFilters?: Record<string, unknown> } = {},
): QueryResult<T> {
  const { user } = useAuth();

  return useSupabaseQuery<T>(table, {
    ...options,
    filters: {
      user_id: user?.id,
      ...options.extraFilters,
    },
    skip: !user?.id || (options.skip ?? false),
  });
}

/* ── File Upload Hook ── */

export function useSupabaseStorage(bucket: string) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upload = useCallback(async (path: string, file: File): Promise<string | null> => {
    setUploading(true);
    setError(null);
    try {
      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, { upsert: true });

      if (uploadError) {
        setError(uploadError.message);
        return null;
      }

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(path);

      return urlData.publicUrl;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      return null;
    } finally {
      setUploading(false);
    }
  }, [bucket]);

  const remove = useCallback(async (path: string): Promise<boolean> => {
    try {
      const { error: removeError } = await supabase.storage
        .from(bucket)
        .remove([path]);

      if (removeError) {
        setError(removeError.message);
        return false;
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Remove failed');
      return false;
    }
  }, [bucket]);

  return { upload, remove, uploading, error };
}
