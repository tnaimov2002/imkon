import { useState } from 'react';
import { supabase, supabaseAny } from '@/lib/supabase';
import { useAuth } from '@/features/auth/AuthProvider';

interface CreateProfileInput {
  fullName: string;
  accountType: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  region?: string;
  preferredLanguage?: string;
}

/**
 * Hook to create/update and fetch the user's profile.
 *
 * The `identity.users` row and the `public.user_profiles` row are both
 * created automatically by the `identity.handle_new_user` trigger on
 * sign-up, so `createProfile` is an upsert of the client-editable
 * profile fields. Reads/writes go through `public.user_profiles`
 * (PostgREST only exposes the `public` schema; the previous
 * `.schema('identity')` calls could never succeed from the browser).
 */
export function useProfile() {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createProfile = async (input: CreateProfileInput) => {
    if (!user) {
      setError('Not authenticated');
      return null;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: upsertError } = await supabaseAny
        .from('user_profiles')
        .upsert({
          id: user.id,
          full_name: input.fullName,
          phone: input.phone ?? null,
          date_of_birth: input.dateOfBirth ?? null,
          region: input.region ?? null,
          preferred_language: input.preferredLanguage ?? 'uz',
        })
        .select()
        .single();

      if (upsertError) {
        setError(upsertError.message);
        return null;
      }

      // account_type / gender live in auth metadata → identity.users
      // (kept in sync by the signup trigger; updated here for completeness)
      const { error: metaError } = await supabase.auth.updateUser({
        data: {
          account_type: input.accountType,
          ...(input.gender ? { gender: input.gender } : {}),
        },
      });
      if (metaError && import.meta.env.DEV) {
        console.warn('[useProfile] metadata update failed:', metaError.message);
      }

      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getProfile = async () => {
    if (!user) return null;

    const { data, error: fetchError } = await supabaseAny
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (fetchError) {
      setError(fetchError.message);
      return null;
    }

    return data;
  };

  return {
    createProfile,
    getProfile,
    isLoading,
    error,
  };
}
