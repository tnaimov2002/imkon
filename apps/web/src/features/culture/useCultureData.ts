/**
 * Culture & Arts data hooks (read side) and user-scoped mutation hooks.
 *
 * Read hooks expose loading/error/empty so every screen renders honest async
 * states. Catalogue data is public-read; enrollment/registration sets are
 * user-scoped via useAuth and toggle optimistically with rollback on failure.
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchEvents,
  fetchVirtualTours,
  fetchArtworks,
  fetchArtists,
  fetchFilms,
  fetchWorkshops,
  fetchMyEnrollments,
  fetchMyRegistrations,
  enrollInWorkshop,
  unenrollFromWorkshop,
  registerForEvent,
  cancelEventRegistration,
  type EventRow,
  type VirtualTourRow,
  type ArtworkRow,
  type ArtistRow,
  type FilmRow,
  type WorkshopRow,
} from './cultureApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/* ── Generic public-read hook factory ── */

function usePublicRead<T>(fetcher: () => Promise<{ data: T; error: string | null }>, empty: T): AsyncState<T> {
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

export const useCultureEvents = (): AsyncState<EventRow[]> =>
  usePublicRead<EventRow[]>(fetchEvents, []);

export const useCultureTours = (): AsyncState<VirtualTourRow[]> =>
  usePublicRead<VirtualTourRow[]>(fetchVirtualTours, []);

export const useCultureArtworks = (): AsyncState<ArtworkRow[]> =>
  usePublicRead<ArtworkRow[]>(fetchArtworks, []);

export const useCultureArtists = (): AsyncState<ArtistRow[]> =>
  usePublicRead<ArtistRow[]>(fetchArtists, []);

export const useCultureFilms = (): AsyncState<FilmRow[]> =>
  usePublicRead<FilmRow[]>(fetchFilms, []);

export const useCultureWorkshops = (): AsyncState<WorkshopRow[]> =>
  usePublicRead<WorkshopRow[]>(fetchWorkshops, []);

/* ── Workshop enrollment (user-scoped, optimistic toggle) ── */

interface EnrollmentState {
  enrolledIds: Set<string>;
  loading: boolean;
  busyId: string | null;
  isSignedIn: boolean;
  enroll: (workshopId: string) => Promise<boolean>;
  unenroll: (workshopId: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useWorkshopEnrollment(): EnrollmentState {
  const { user } = useAuth();
  const { t } = useTranslation('culture');
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setEnrolledIds(new Set());
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchMyEnrollments(user.id);
    if (result.error) {
      toast.error(t('errors.enrollments_load', 'Yozilishlaringizni yuklab boʻlmadi'));
    }
    setEnrolledIds(new Set(result.data.map((r) => r.workshop_id)));
    setLoading(false);
  }, [user?.id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const enroll = useCallback(
    async (workshopId: string): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Yozilish uchun tizimga kiring'));
        return false;
      }
      setBusyId(workshopId);
      // Optimistic add.
      setEnrolledIds((prev) => new Set(prev).add(workshopId));
      const result = await enrollInWorkshop({ workshop_id: workshopId, user_id: user.id });
      setBusyId(null);
      if (!result.data) {
        // Rollback.
        setEnrolledIds((prev) => {
          const next = new Set(prev);
          next.delete(workshopId);
          return next;
        });
        toast.error(result.error ?? t('errors.enroll_failed', 'Yozilishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.enrolled', 'Ustaxonaga yozildingiz'));
      return true;
    },
    [user?.id, t],
  );

  const unenroll = useCallback(
    async (workshopId: string): Promise<boolean> => {
      if (!user?.id) return false;
      setBusyId(workshopId);
      const snapshot = new Set(enrolledIds);
      // Optimistic remove.
      setEnrolledIds((prev) => {
        const next = new Set(prev);
        next.delete(workshopId);
        return next;
      });
      const result = await unenrollFromWorkshop({ workshop_id: workshopId, user_id: user.id });
      setBusyId(null);
      if (!result.data) {
        // Rollback.
        setEnrolledIds(snapshot);
        toast.error(result.error ?? t('errors.unenroll_failed', 'Bekor qilishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.unenrolled', 'Yozilish bekor qilindi'));
      return true;
    },
    [user?.id, enrolledIds, t],
  );

  return {
    enrolledIds,
    loading,
    busyId,
    isSignedIn: Boolean(user?.id),
    enroll,
    unenroll,
    refetch: load,
  };
}

/* ── Event registration (user-scoped, optimistic toggle) ── */

interface RegistrationState {
  registeredIds: Set<string>;
  loading: boolean;
  busyId: string | null;
  isSignedIn: boolean;
  register: (eventId: string) => Promise<boolean>;
  cancel: (eventId: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useEventRegistration(): RegistrationState {
  const { user } = useAuth();
  const { t } = useTranslation('culture');
  const [registeredIds, setRegisteredIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setRegisteredIds(new Set());
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchMyRegistrations(user.id);
    if (result.error) {
      toast.error(t('errors.registrations_load', 'Roʻyxatdan oʻtganlaringizni yuklab boʻlmadi'));
    }
    setRegisteredIds(new Set(result.data.map((r) => r.event_id)));
    setLoading(false);
  }, [user?.id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const register = useCallback(
    async (eventId: string): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required_event', 'Roʻyxatdan oʻtish uchun tizimga kiring'));
        return false;
      }
      setBusyId(eventId);
      setRegisteredIds((prev) => new Set(prev).add(eventId));
      const result = await registerForEvent({ event_id: eventId, user_id: user.id });
      setBusyId(null);
      if (!result.data) {
        setRegisteredIds((prev) => {
          const next = new Set(prev);
          next.delete(eventId);
          return next;
        });
        toast.error(result.error ?? t('errors.register_failed', 'Roʻyxatdan oʻtishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.registered', 'Tadbirga roʻyxatdan oʻtdingiz'));
      return true;
    },
    [user?.id, t],
  );

  const cancel = useCallback(
    async (eventId: string): Promise<boolean> => {
      if (!user?.id) return false;
      setBusyId(eventId);
      const snapshot = new Set(registeredIds);
      setRegisteredIds((prev) => {
        const next = new Set(prev);
        next.delete(eventId);
        return next;
      });
      const result = await cancelEventRegistration({ event_id: eventId, user_id: user.id });
      setBusyId(null);
      if (!result.data) {
        setRegisteredIds(snapshot);
        toast.error(result.error ?? t('errors.cancel_failed', 'Bekor qilishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.registration_cancelled', 'Roʻyxatdan oʻtish bekor qilindi'));
      return true;
    },
    [user?.id, registeredIds, t],
  );

  return {
    registeredIds,
    loading,
    busyId,
    isSignedIn: Boolean(user?.id),
    register,
    cancel,
    refetch: load,
  };
}

/* ── Display helpers (shared label maps) ── */

/**
 * Localized, respectful labels for an artist's self-declared accessibility
 * context. Only used when disability_type is present in the public bio.
 */
export function useDisabilityLabel(): (code: string | null | undefined) => string | null {
  const { t } = useTranslation('culture');
  return useMemo(
    () => (code) => {
      if (!code) return null;
      const key = `disability.${code}`;
      const label = t(key, '');
      return label || null;
    },
    [t],
  );
}
