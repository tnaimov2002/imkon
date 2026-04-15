import { useState } from 'react';
import { supabase } from '@/lib/supabase';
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
 * Hook to create or fetch an identity.users profile linked to the auth user.
 * Should be called after sign-up or on first login.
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
      const { data, error: insertError } = await supabase
        .schema('identity')
        .from('users')
        .insert({
          auth_user_id: user.id,
          full_name: input.fullName,
          account_type: input.accountType,
          phone: input.phone ?? null,
          date_of_birth: input.dateOfBirth ?? null,
          gender: input.gender ?? null,
          region: input.region ?? null,
          preferred_language: input.preferredLanguage ?? 'uz',
        })
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
        return null;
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

    const { data, error: fetchError } = await supabase
      .schema('identity')
      .from('users')
      .select('*, disability_profiles(*)')
      .eq('auth_user_id', user.id)
      .single();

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
