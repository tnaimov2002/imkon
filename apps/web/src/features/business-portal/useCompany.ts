/**
 * Shared company-context hook for the Business Portal.
 *
 * Loads the authenticated owner's single biz_companies row. The portal's
 * sub-screens depend on a real company existing, so this hook exposes load
 * state plus a `create` action used by the onboarding flow. No company data is
 * ever fabricated — when none exists the UI shows an honest onboarding prompt.
 */
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  createCompany,
  fetchCompany,
  updateCompany,
  type BizCompany,
  type CompanyFormInput,
} from './businessApi';

export interface UseCompanyResult {
  company: BizCompany | null;
  loading: boolean;
  error: string | null;
  /** True when load finished and the owner has no company yet. */
  needsOnboarding: boolean;
  refetch: () => Promise<void>;
  create: (input: CompanyFormInput) => Promise<{ ok: boolean; error: string | null }>;
  save: (input: CompanyFormInput) => Promise<{ ok: boolean; error: string | null }>;
  ownerId: string | null;
}

export function useCompany(): UseCompanyResult {
  const { user } = useAuth();
  const ownerId = user?.id ?? null;
  const [company, setCompany] = useState<BizCompany | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!ownerId) {
      setCompany(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const res = await fetchCompany(ownerId);
    if (res.error) {
      setError(res.error);
    } else {
      setCompany(res.data);
    }
    setLoading(false);
  }, [ownerId]);

  useEffect(() => {
    load();
  }, [load]);

  const create = useCallback(
    async (input: CompanyFormInput) => {
      if (!ownerId) return { ok: false, error: 'no_user' };
      const res = await createCompany(ownerId, input);
      if (res.error || !res.data) return { ok: false, error: res.error ?? 'create_failed' };
      setCompany(res.data);
      return { ok: true, error: null };
    },
    [ownerId],
  );

  const save = useCallback(
    async (input: CompanyFormInput) => {
      if (!ownerId || !company) return { ok: false, error: 'no_company' };
      const res = await updateCompany(company.id, ownerId, input);
      if (res.error || !res.data) return { ok: false, error: res.error ?? 'update_failed' };
      setCompany(res.data);
      return { ok: true, error: null };
    },
    [ownerId, company],
  );

  return {
    company,
    loading,
    error,
    needsOnboarding: !loading && !error && ownerId !== null && company === null,
    refetch: load,
    create,
    save,
    ownerId,
  };
}
