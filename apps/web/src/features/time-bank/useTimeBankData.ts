/**
 * Time Bank data hooks.
 *
 * Read hooks expose loading/error/empty so every section renders honest async
 * states. Account + transactions are user-scoped (require auth). Offers and
 * active circles are board-style reads (RLS-restricted). Mutations validate via
 * the zod-backed service layer, surface sonner toasts, and refetch on success.
 */

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchMyAccount,
  fetchMyTransactions,
  fetchOffers,
  fetchCircles,
  fetchMyCircleMemberships,
  fetchProfiles,
  createOffer,
  matchOffer,
  joinCircle,
  leaveCircle,
  notifySelf,
  type AccountRow,
  type TransactionRow,
  type OfferRow,
  type CircleRow,
  type ProfileLite,
  type CreateOfferPayload,
  type OfferKind,
} from './timeBankApi';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

/* ── Account ── */

export function useMyAccount(): AsyncState<AccountRow | null> {
  const { user } = useAuth();
  const [data, setData] = useState<AccountRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchMyAccount(user.id);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Transactions ── */

export function useMyTransactions(limit = 10): AsyncState<TransactionRow[]> {
  const { user } = useAuth();
  const [data, setData] = useState<TransactionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user?.id) {
      setData([]);
      setError(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const result = await fetchMyTransactions(user.id, limit);
    setData(result.data);
    setError(result.error);
    setLoading(false);
  }, [user?.id, limit]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Offers / requests board (with author profiles resolved) ── */

export interface OfferWithAuthor extends OfferRow {
  author: ProfileLite | null;
}

export function useOffers(kind: OfferKind): AsyncState<OfferWithAuthor[]> {
  const [data, setData] = useState<OfferWithAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchOffers(kind);
    if (result.error) {
      setData([]);
      setError(result.error);
      setLoading(false);
      return;
    }
    const ids = result.data.map((o) => o.user_id);
    const profiles = await fetchProfiles(ids);
    const merged: OfferWithAuthor[] = result.data.map((o) => ({
      ...o,
      author: profiles.data[o.user_id] ?? null,
    }));
    setData(merged);
    setError(null);
    setLoading(false);
  }, [kind]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

/* ── Circles (with my membership set) ── */

export interface CirclesState extends AsyncState<CircleRow[]> {
  memberIds: Set<string>;
}

export function useCircles(): CirclesState {
  const { user } = useAuth();
  const [data, setData] = useState<CircleRow[]>([]);
  const [memberIds, setMemberIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await fetchCircles();
    setData(result.data);
    setError(result.error);
    if (user?.id) {
      const memberships = await fetchMyCircleMemberships(user.id);
      setMemberIds(new Set(memberships.data.map((m) => m.circle_id)));
    } else {
      setMemberIds(new Set());
    }
    setLoading(false);
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, memberIds, refetch: load };
}

/* ── Create offer / request (user-scoped insert) ── */

interface CreateOfferState {
  submitting: boolean;
  isSignedIn: boolean;
  submit: (input: Omit<CreateOfferPayload, 'user_id'>) => Promise<boolean>;
}

function mapOfferError(t: TFunction, code: string): string {
  switch (code) {
    case 'title_too_short':
      return t('errors.title_too_short', 'Sarlavha juda qisqa');
    case 'title_too_long':
      return t('errors.title_too_long', 'Sarlavha juda uzun');
    case 'description_too_long':
      return t('errors.description_too_long', 'Tavsif juda uzun');
    case 'hours_invalid':
      return t('errors.hours_invalid', "Soat noto'g'ri");
    case 'hours_too_large':
      return t('errors.hours_too_large', 'Soat juda katta');
    default:
      return t('errors.create_failed', 'Saqlashda xatolik yuz berdi');
  }
}

export function useCreateOffer(onDone: () => void): CreateOfferState {
  const { user } = useAuth();
  const { t } = useTranslation('time-bank');
  const [submitting, setSubmitting] = useState(false);

  const submit = useCallback(
    async (input: Omit<CreateOfferPayload, 'user_id'>): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      setSubmitting(true);
      const result = await createOffer({ ...input, user_id: user.id });
      setSubmitting(false);
      if (!result.data) {
        toast.error(mapOfferError(t, result.error ?? ''));
        return false;
      }
      // Durable self-record (counterparty notification requires server-side fn).
      await notifySelf({
        user_id: user.id,
        title:
          input.kind === 'offer'
            ? t('notify.offer_created_title', 'Taklif joylandi')
            : t('notify.request_created_title', "So'rov joylandi"),
        body: input.title,
        type: 'time-bank',
        action_url: '/dashboard/time-bank',
      });
      toast.success(
        input.kind === 'offer'
          ? t('toasts.offer_created', 'Taklifingiz joylandi')
          : t('toasts.request_created', "So'rovingiz joylandi"),
      );
      onDone();
      return true;
    },
    [user?.id, t, onDone],
  );

  return { submitting, isSignedIn: Boolean(user?.id), submit };
}

/* ── Match an offer / request ── */

interface MatchState {
  busyId: string | null;
  isSignedIn: boolean;
  match: (offer: OfferRow) => Promise<boolean>;
}

export function useMatchOffer(onDone: () => void): MatchState {
  const { user } = useAuth();
  const { t } = useTranslation('time-bank');
  const [busyId, setBusyId] = useState<string | null>(null);

  const match = useCallback(
    async (offer: OfferRow): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      setBusyId(offer.id);
      const result = await matchOffer({ offer_id: offer.id, matched_with: user.id });
      setBusyId(null);

      if (result.error) {
        toast.error(result.error);
        return false;
      }
      if (!result.data) {
        // Zero rows updated: RLS restricts UPDATE to the listing owner, so a
        // non-owner request is recorded honestly without claiming a DB change.
        toast.message(
          t(
            'toasts.match_pending',
            "So'rovingiz qabul qilindi. Tasdiqlash e'lon egasi tomonidan amalga oshiriladi.",
          ),
        );
        await notifySelf({
          user_id: user.id,
          title: t('notify.match_requested_title', "So'rov yuborildi"),
          body: offer.title,
          type: 'time-bank',
          action_url: '/dashboard/time-bank',
        });
        onDone();
        return true;
      }
      await notifySelf({
        user_id: user.id,
        title: t('notify.matched_title', "Moslik o'rnatildi"),
        body: offer.title,
        type: 'time-bank',
        action_url: '/dashboard/time-bank',
      });
      toast.success(t('toasts.matched', "Moslik o'rnatildi"));
      onDone();
      return true;
    },
    [user?.id, t, onDone],
  );

  return { busyId, isSignedIn: Boolean(user?.id), match };
}

/* ── Circle join / leave (optimistic) ── */

interface CircleActionState {
  busyId: string | null;
  isSignedIn: boolean;
  toggle: (circleId: string, isMember: boolean) => Promise<boolean>;
}

export function useCircleMembership(
  onDone: () => Promise<void> | void,
): CircleActionState {
  const { user } = useAuth();
  const { t } = useTranslation('time-bank');
  const [busyId, setBusyId] = useState<string | null>(null);

  const toggle = useCallback(
    async (circleId: string, isMember: boolean): Promise<boolean> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Davom etish uchun tizimga kiring'));
        return false;
      }
      setBusyId(circleId);
      const result = isMember
        ? await leaveCircle({ circle_id: circleId, user_id: user.id })
        : await joinCircle({ circle_id: circleId, user_id: user.id });
      setBusyId(null);

      if (!result.data) {
        toast.error(result.error ?? t('errors.circle_failed', 'Amalni bajarib boʻlmadi'));
        return false;
      }
      toast.success(
        isMember
          ? t('toasts.circle_left', 'Doiradan chiqdingiz')
          : t('toasts.circle_joined', "Doiraga qo'shildingiz"),
      );
      await onDone();
      return true;
    },
    [user?.id, t, onDone],
  );

  return { busyId, isSignedIn: Boolean(user?.id), toggle };
}
