/**
 * IMKON Sayohat data hooks.
 *
 * Read hooks expose loading/error/empty so every screen renders honest async
 * states. Catalogue data is public-read. Bookings are user-scoped via useAuth:
 * the booking hook loads the current user's existing bookings (to surface an
 * honest "already requested" state) and performs a real, validated insert with
 * toast feedback. No optimistic fabrication — UI reflects the persisted row.
 */

import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchDestinations,
  fetchHotels,
  fetchTransport,
  fetchTravelGuides,
  fetchMyBookings,
  createBooking,
  type DestinationRow,
  type HotelRow,
  type TransportRow,
  type TravelGuideRow,
  type BookingRow,
  type BookingPayload,
} from './tourismApi';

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
    // fetcher identity is stable per call-site (module function); intentional.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { data, loading, error, refetch: load };
}

export const useDestinations = (): AsyncState<DestinationRow[]> =>
  usePublicRead<DestinationRow[]>(fetchDestinations, []);

export const useHotels = (): AsyncState<HotelRow[]> =>
  usePublicRead<HotelRow[]>(fetchHotels, []);

export const useTransport = (): AsyncState<TransportRow[]> =>
  usePublicRead<TransportRow[]>(fetchTransport, []);

export const useTravelGuides = (): AsyncState<TravelGuideRow[]> =>
  usePublicRead<TravelGuideRow[]>(fetchTravelGuides, []);

/* ── Bookings (user-scoped, real insert) ── */

interface BookingState {
  bookedHotelIds: Set<string>;
  myBookings: BookingRow[];
  loading: boolean;
  submitting: boolean;
  isSignedIn: boolean;
  /** Create a booking. Returns the persisted row on success, or null on failure. */
  book: (
    input: Omit<BookingPayload, 'user_id'>,
    pricePerNight: number | null,
  ) => Promise<BookingRow | null>;
  refetch: () => Promise<void>;
}

export function useBookings(): BookingState {
  const { user } = useAuth();
  const { t } = useTranslation('tourism');
  const [myBookings, setMyBookings] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id) {
      setMyBookings([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const result = await fetchMyBookings(user.id);
    if (result.error) {
      toast.error(t('errors.bookings_load', 'Bandlovlaringizni yuklab boʻlmadi'));
    }
    setMyBookings(result.data);
    setLoading(false);
  }, [user?.id, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const book = useCallback(
    async (
      input: Omit<BookingPayload, 'user_id'>,
      pricePerNight: number | null,
    ): Promise<BookingRow | null> => {
      if (!user?.id) {
        toast.error(t('errors.sign_in_required', 'Band qilish uchun tizimga kiring'));
        return null;
      }
      setSubmitting(true);
      const result = await createBooking({ ...input, user_id: user.id }, pricePerNight);
      setSubmitting(false);
      if (!result.data) {
        toast.error(result.error ?? t('errors.book_failed', 'Band qilishda xatolik yuz berdi'));
        return null;
      }
      // Reflect the persisted row in local state (no fabrication).
      setMyBookings((prev) => [result.data as BookingRow, ...prev]);
      toast.success(t('toasts.booked', 'Soʻrov yuborildi — operator tasdiqlaydi'));
      return result.data;
    },
    [user?.id, t],
  );

  const bookedHotelIds = new Set(
    myBookings.map((b) => b.hotel_id).filter((id): id is string => Boolean(id)),
  );

  return {
    bookedHotelIds,
    myBookings,
    loading,
    submitting,
    isSignedIn: Boolean(user?.id),
    book,
    refetch: load,
  };
}
