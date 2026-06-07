/**
 * Housing data hooks (read side) and user-scoped mutation hooks.
 *
 * Read hooks expose loading/error/empty so every screen renders honest async
 * states. Catalogue data is public-read. Favorites are user-scoped via useAuth
 * and toggle optimistically with rollback on failure. Inquiries (contact owner
 * / order adaptation service) are inserted with honest pending status.
 */

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchProperties,
  fetchAdaptationServices,
  fetchMyFavorites,
  addFavorite,
  removeFavorite,
  createInquiry,
  type PropertyRow,
  type AdaptationServiceRow,
  type InquiryPayload,
} from './housingApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/* ── Generic public-read hook factory ── */

function usePublicRead<T>(
  fetcher: () => Promise<{ data: T; error: string | null }>,
  empty: T,
): AsyncState<T> {
  const [data, setData] = useState<T>(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetcher();
    setData(result.data);
    setError(result.error);
    setLoading(false);
    // fetcher identity is stable per-call site (module function); intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export const useHousingProperties = (): AsyncState<PropertyRow[]> =>
  usePublicRead<PropertyRow[]>(fetchProperties, []);

export const useAdaptationServices = (): AsyncState<AdaptationServiceRow[]> =>
  usePublicRead<AdaptationServiceRow[]>(fetchAdaptationServices, []);

/* ── Favorites (user-scoped, optimistic toggle) ── */

interface FavoritesState {
  favoriteIds: Set<string>;
  loading: boolean;
  busyId: string | null;
  isSignedIn: boolean;
  isFavorite: (propertyId: string) => boolean;
  toggle: (propertyId: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useFavorites(): FavoritesState {
  const { user } = useAuth();
  const { t } = useTranslation('housing');
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setFavoriteIds(new Set());
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchMyFavorites(user.id);
    if (result.error) {
      toast.error(t('errors.favorites_load', 'Saqlanganlarni yuklab boʻlmadi'));
    }
    setFavoriteIds(new Set(result.data.map((r) => r.property_id)));
    setLoading(false);
  }, [user?.id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggle = useCallback(
    async (propertyId: string): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Saqlash uchun tizimga kiring'));
        return false;
      }
      const wasFavorite = favoriteIds.has(propertyId);
      const snapshot = new Set(favoriteIds);
      setBusyId(propertyId);

      // Optimistic toggle.
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFavorite) next.delete(propertyId);
        else next.add(propertyId);
        return next;
      });

      const result = wasFavorite
        ? await removeFavorite({ property_id: propertyId, user_id: user.id })
        : await addFavorite({ property_id: propertyId, user_id: user.id });
      setBusyId(null);

      if (!result.data) {
        // Rollback.
        setFavoriteIds(snapshot);
        toast.error(result.error ?? t('errors.favorite_failed', 'Saqlashda xatolik yuz berdi'));
        return false;
      }
      toast.success(
        wasFavorite
          ? t('toasts.favorite_removed', 'Saqlanganlardan olib tashlandi')
          : t('toasts.favorite_added', 'Saqlanganlarga qoʻshildi'),
      );
      return true;
    },
    [user?.id, favoriteIds, t],
  );

  return {
    favoriteIds,
    loading,
    busyId,
    isSignedIn: Boolean(user?.id),
    isFavorite: (propertyId: string) => favoriteIds.has(propertyId),
    toggle,
    refetch: load,
  };
}

/* ── Inquiries (contact owner / order adaptation, user-scoped insert) ── */

interface InquiryState {
  submitting: boolean;
  isSignedIn: boolean;
  submit: (input: Omit<InquiryPayload, 'user_id'>) => Promise<boolean>;
}

export function useInquiry(): InquiryState {
  const { user } = useAuth();
  const { t } = useTranslation('housing');
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(
    async (input: Omit<InquiryPayload, 'user_id'>): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required_inquiry', 'Soʻrov yuborish uchun tizimga kiring'));
        return false;
      }
      setSubmitting(true);
      const result = await createInquiry({ ...input, user_id: user.id });
      setSubmitting(false);

      if (!result.data) {
        const code = result.error ?? '';
        // Map known zod codes to friendly localized messages; otherwise show raw.
        const friendly =
          code === 'message_too_short'
            ? t('errors.message_too_short', 'Xabar juda qisqa')
            : code === 'message_too_long'
              ? t('errors.message_too_long', 'Xabar juda uzun')
              : code === 'target_required'
                ? t('errors.target_required', 'Notoʻgʻri soʻrov')
                : t('errors.inquiry_failed', 'Soʻrov yuborishda xatolik yuz berdi');
        toast.error(friendly);
        return false;
      }
      toast.success(t('toasts.inquiry_sent', 'Soʻrovingiz yuborildi'));
      return true;
    },
    [user?.id, t],
  );

  return {
    submitting,
    isSignedIn: Boolean(user?.id),
    submit,
  };
}
