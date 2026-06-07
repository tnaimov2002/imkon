import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@imkon/types';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. ' +
      'Copy .env.example to .env.local and fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

// Untyped alias for tables not yet codegen'd in the public schema.
// Use only when supabase.from(tableName) resolves to `never` due to missing
// public schema table definitions in packages/types/src/database.ts.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabaseAny = supabase as unknown as SupabaseClient<any>;
