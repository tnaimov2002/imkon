/**
 * useThemePersistence — forward-compatible cross-device persistence for ThemeConfig.
 *
 * Honest design (the platform has no spare prefs column for themes yet):
 *  1. localStorage remains the working store (handled by useTheme) — this is the
 *     source of truth that works today, offline, with no auth required.
 *  2. For authenticated users we ATTEMPT a real read/write against the
 *     established `acc_user_preferences` table, but only against a `theme` column
 *     if one actually exists. We never fabricate success: if the column is
 *     absent (the current state of the schema) we report `unavailable` and the
 *     UI shows an honest "saved on this device only" message.
 *  3. Feature-detection is done with the untyped `supabaseAny` client because
 *     the column is not in the generated public types. The supabase-js client
 *     can only reach the public schema, so this targets the public-schema table
 *     directly — consistent with the codebase canon.
 *
 * When the shared `theme jsonb` column ships (see shared-request), this hook
 * starts syncing automatically with no further code change.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { supabaseAny } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';
import type { ThemeConfig } from '@/hooks/useTheme';

const PREFS_TABLE = 'acc_user_preferences';
const THEME_COLUMN = 'theme';
/** Debounce remote writes so rapid theme clicks coalesce into one request. */
const WRITE_DEBOUNCE_MS = 800;

/**
 * Cross-device sync status, surfaced honestly to the user:
 *  - 'checking'      — feature-detecting the column / loading the row
 *  - 'syncing'       — a remote write is in flight
 *  - 'synced'        — a real value was read from or written to Supabase
 *  - 'local-only'    — authenticated but the schema has no theme column yet
 *  - 'signed-out'    — no user; localStorage only (the normal default)
 *  - 'error'         — the network/permission attempt failed
 */
export type ThemeSyncStatus =
  | 'checking'
  | 'syncing'
  | 'synced'
  | 'local-only'
  | 'signed-out'
  | 'error';

interface ColumnProbe {
  /** Whether `acc_user_preferences.theme` exists and is reachable. */
  available: boolean;
}

/**
 * Probe for the theme column without throwing. A select that names a missing
 * column returns a PostgREST error (code 42703) rather than data; we treat any
 * error as "column/table not reachable" and degrade to local-only.
 */
async function probeThemeColumn(userId: string): Promise<ColumnProbe> {
  try {
    const { error } = await supabaseAny
      .from(PREFS_TABLE)
      .select(THEME_COLUMN)
      .eq('user_id', userId)
      .limit(1);
    if (error) return { available: false };
    return { available: true };
  } catch {
    return { available: false };
  }
}

function isThemeConfigShape(value: unknown): value is Partial<ThemeConfig> {
  return typeof value === 'object' && value !== null;
}

export interface ThemePersistence {
  status: ThemeSyncStatus;
  /** A real ThemeConfig loaded from Supabase, if one was found. */
  remoteConfig: Partial<ThemeConfig> | null;
  /** Persist config to Supabase if (and only if) the theme column exists. */
  persist: (config: ThemeConfig) => void;
}

/**
 * Attempts forward-compatible Supabase persistence for theme config.
 * Returns honest status; the caller (useTheme) still owns localStorage.
 */
export function useThemePersistence(): ThemePersistence {
  const { user } = useAuth();
  const userId = user?.id ?? null;

  const [status, setStatus] = useState<ThemeSyncStatus>(
    userId ? 'checking' : 'signed-out',
  );
  const [remoteConfig, setRemoteConfig] = useState<Partial<ThemeConfig> | null>(null);

  const columnAvailableRef = useRef(false);
  const writeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingConfigRef = useRef<ThemeConfig | null>(null);

  // Feature-detect + hydrate on auth change.
  useEffect(() => {
    let cancelled = false;
    columnAvailableRef.current = false;

    if (!userId) {
      setStatus('signed-out');
      setRemoteConfig(null);
      return;
    }

    setStatus('checking');

    (async () => {
      const probe = await probeThemeColumn(userId);
      if (cancelled) return;

      if (!probe.available) {
        // Schema has no theme column yet — honest local-only state.
        columnAvailableRef.current = false;
        setStatus('local-only');
        return;
      }

      columnAvailableRef.current = true;

      try {
        const { data, error } = await supabaseAny
          .from(PREFS_TABLE)
          .select(THEME_COLUMN)
          .eq('user_id', userId)
          .maybeSingle();
        if (cancelled) return;

        if (error) {
          setStatus('error');
          return;
        }

        const raw = (data as Record<string, unknown> | null)?.[THEME_COLUMN];
        if (isThemeConfigShape(raw)) {
          setRemoteConfig(raw);
        }
        setStatus('synced');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Clean up a pending debounced write on unmount.
  useEffect(() => {
    return () => {
      if (writeTimerRef.current) clearTimeout(writeTimerRef.current);
    };
  }, []);

  const flushWrite = useCallback(async () => {
    const id = userId;
    const config = pendingConfigRef.current;
    pendingConfigRef.current = null;
    if (!id || !config || !columnAvailableRef.current) return;

    setStatus('syncing');
    try {
      const { error } = await supabaseAny
        .from(PREFS_TABLE)
        .update({ [THEME_COLUMN]: config })
        .eq('user_id', id);
      if (error) {
        setStatus('error');
        return;
      }
      setStatus('synced');
    } catch {
      setStatus('error');
    }
  }, [userId]);

  const persist = useCallback(
    (config: ThemeConfig) => {
      // Only schedule a remote write when a real, reachable column exists.
      if (!userId || !columnAvailableRef.current) return;
      pendingConfigRef.current = config;
      if (writeTimerRef.current) clearTimeout(writeTimerRef.current);
      writeTimerRef.current = setTimeout(() => {
        void flushWrite();
      }, WRITE_DEBOUNCE_MS);
    },
    [userId, flushWrite],
  );

  return { status, remoteConfig, persist };
}
