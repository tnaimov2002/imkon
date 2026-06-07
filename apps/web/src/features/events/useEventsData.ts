/**
 * Events data hooks.
 *
 * Read hooks expose loading/error/empty so every screen renders honest async
 * states. Event catalogue data is public-read; the registration set is
 * user-scoped via useAuth and toggles optimistically with rollback on failure.
 * Registration returns the real, derived ticket reference (no fabricated codes).
 */

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchEvents,
  fetchEventById,
  fetchMyRegistrations,
  fetchMyRegisteredEvents,
  registerForEvent,
  cancelRegistration,
  submitEventForReview,
  deriveTicketRef,
  type EventRow,
  type MyRegistration,
  type RegistrationRow,
  type SubmitEventInput,
} from './eventsApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/* ── Public reads ── */

/** All events (public read), ascending by start_time. */
export function useEvents(): AsyncState<EventRow[]> {
  const [data, setData] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchEvents();
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/** A single event by id (public read). */
export function useEvent(eventId: string | null): AsyncState<EventRow | null> {
  const [data, setData] = useState<EventRow | null>(null);
  const [loading, setLoading] = useState(Boolean(eventId));
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!eventId) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchEventById(eventId);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [eventId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── My registered events (user-scoped, joined) ── */

export function useMyRegisteredEvents(): AsyncState<MyRegistration[]> & { isSignedIn: boolean } {
  const { user } = useAuth();
  const [data, setData] = useState<MyRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setData([]);
      setLoading(false);
      setError(null);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchMyRegisteredEvents(user.id);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load, isSignedIn: Boolean(user?.id) };
}

/* ── Registration toggle (user-scoped, optimistic, ticket-aware) ── */

interface RegistrationState {
  /** Map of eventId → ticket reference for events the user is registered for. */
  ticketByEvent: Map<string, string>;
  loading: boolean;
  busyId: string | null;
  isSignedIn: boolean;
  /** Register; returns the derived ticket ref on success, or null on failure. */
  register: (eventId: string, accommodations?: string) => Promise<string | null>;
  cancel: (eventId: string) => Promise<boolean>;
  refetch: () => Promise<void>;
}

export function useEventRegistration(): RegistrationState {
  const { user } = useAuth();
  const { t } = useTranslation('events');
  const [ticketByEvent, setTicketByEvent] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setTicketByEvent(new Map());
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchMyRegistrations(user.id);
    if (result.error) {
      toast.error(t('errors.registrations_load', 'Roʻyxatdan oʻtganlaringizni yuklab boʻlmadi'));
    }
    const next = new Map<string, string>();
    for (const r of result.data as RegistrationRow[]) {
      next.set(r.event_id, deriveTicketRef(r.id));
    }
    setTicketByEvent(next);
    setLoading(false);
  }, [user?.id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const register = useCallback(
    async (eventId: string, accommodations?: string): Promise<string | null> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Roʻyxatdan oʻtish uchun tizimga kiring'));
        return null;
      }
      setBusyId(eventId);
      const result = await registerForEvent({
        event_id: eventId,
        user_id: user.id,
        ...(accommodations ? { accommodations_needed: accommodations } : {}),
      });
      setBusyId(null);
      if (!result.data) {
        toast.error(
          result.error ?? t('errors.register_failed', 'Roʻyxatdan oʻtishda xatolik yuz berdi'),
        );
        return null;
      }
      const ticketRef = deriveTicketRef(result.data.id);
      setTicketByEvent((prev) => {
        const next = new Map(prev);
        next.set(eventId, ticketRef);
        return next;
      });
      toast.success(t('toasts.registered', 'Tadbirga roʻyxatdan oʻtdingiz'));
      return ticketRef;
    },
    [user?.id, t],
  );

  const cancel = useCallback(
    async (eventId: string): Promise<boolean> => {
      if (!user?.id) return false;
      setBusyId(eventId);
      const snapshot = new Map(ticketByEvent);
      // Optimistic remove.
      setTicketByEvent((prev) => {
        const next = new Map(prev);
        next.delete(eventId);
        return next;
      });
      const result = await cancelRegistration({ event_id: eventId, user_id: user.id });
      setBusyId(null);
      if (!result.data) {
        setTicketByEvent(snapshot);
        toast.error(result.error ?? t('errors.cancel_failed', 'Bekor qilishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.cancelled', 'Roʻyxatdan oʻtish bekor qilindi'));
      return true;
    },
    [user?.id, ticketByEvent, t],
  );

  return {
    ticketByEvent,
    loading,
    busyId,
    isSignedIn: Boolean(user?.id),
    register,
    cancel,
    refetch: load,
  };
}

/* ── Submit an event for review (honest: no events INSERT policy) ── */

interface SubmitState {
  submitting: boolean;
  isSignedIn: boolean;
  submit: (input: SubmitEventInput) => Promise<boolean>;
}

export function useSubmitEvent(): SubmitState {
  const { user } = useAuth();
  const { t } = useTranslation('events');
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(
    async (input: SubmitEventInput): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required_create', 'Tadbir yuborish uchun tizimga kiring'));
        return false;
      }
      setSubmitting(true);
      const result = await submitEventForReview(input, user.id);
      setSubmitting(false);
      if (!result.data) {
        toast.error(result.error ?? t('errors.submit_failed', 'Yuborishda xatolik yuz berdi'));
        return false;
      }
      toast.success(t('toasts.submitted', 'Tadbir koʻrib chiqishga yuborildi'));
      return true;
    },
    [user?.id, t],
  );

  return { submitting, isSignedIn: Boolean(user?.id), submit };
}
