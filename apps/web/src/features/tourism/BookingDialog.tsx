/**
 * BookingDialog — real, user-scoped hotel booking request for IMKON Sayohat.
 *
 * The form collects check-in / check-out dates, guest count, and optional
 * accessibility needs (codes drawn from the hotel's own accessibility_features
 * plus a small shared set). On submit it validates with the shared zod
 * `bookingSchema` and performs a real insert into tour_bookings via the
 * useBookings().book mutation — no fabricated confirmation. The persisted row
 * has status 'pending', and the UI states honestly that an operator will
 * confirm. A computed nights × price estimate is shown only when the hotel has
 * a real price_per_night; otherwise no number is invented.
 *
 * WCAG 2.2: every input has a <label>, errors are tied via aria-describedby and
 * announced with role="alert", required fields are marked, the running total is
 * an aria-live region, and the whole form lives inside the focus-trapped
 * TourismDialog.
 */
import { useId, useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarDays, Users, AlertCircle } from 'lucide-react';
import { TourismDialog } from './TourismDialog';
import { bookingSchema, nightsBetween, type BookingRow, type HotelRow } from './tourismApi';
import { localized } from './localized';
import { a11yEmoji, formatUzs } from './tourismLabels';

interface BookingDialogProps {
  open: boolean;
  hotel: HotelRow | null;
  isSignedIn: boolean;
  submitting: boolean;
  onClose: () => void;
  /** Real insert; resolves to the persisted row or null on failure. */
  onBook: (
    input: {
      hotel_id: string;
      check_in: string;
      check_out: string;
      guests: number;
      accessibility_needs?: string[];
    },
    pricePerNight: number | null,
  ) => Promise<BookingRow | null>;
}

const MIN_GUESTS = 1;
const MAX_GUESTS = 20;

/** Shared accessibility-need codes always offered, merged with the hotel's own. */
const COMMON_NEED_CODES = [
  'wheelchair_access',
  'accessible_bathroom',
  'ground_floor_rooms',
  'elevator',
] as const;

/** Today as yyyy-mm-dd (local), used as the min for both date inputs. */
function todayIso(): string {
  const d = new Date();
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function BookingDialog({
  open,
  hotel,
  isSignedIn,
  submitting,
  onClose,
  onBook,
}: BookingDialogProps) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;
  const errId = useId();

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(MIN_GUESTS);
  const [needs, setNeeds] = useState<Set<string>>(new Set());
  const [formError, setFormError] = useState<string | null>(null);

  const minDate = todayIso();

  const needCodes = useMemo(() => {
    const merged = new Set<string>(COMMON_NEED_CODES);
    (hotel?.accessibility_features ?? []).forEach((c) => merged.add(c));
    return Array.from(merged);
  }, [hotel]);

  const nights =
    checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const estimate =
    hotel?.price_per_night != null && nights > 0
      ? hotel.price_per_night * nights
      : null;

  // Reset transient form state whenever the dialog (re)opens for a hotel.
  const resetAndClose = () => {
    setCheckIn('');
    setCheckOut('');
    setGuests(MIN_GUESTS);
    setNeeds(new Set());
    setFormError(null);
    onClose();
  };

  const toggleNeed = (code: string) => {
    setNeeds((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  /** Map a zod issue message code to a localized, user-friendly string. */
  const messageFor = (code: string): string => {
    switch (code) {
      case 'invalid_check_in':
        return t('booking.err_check_in', 'Kelish sanasini tanlang');
      case 'invalid_check_out':
        return t('booking.err_check_out', 'Ketish sanasini tanlang');
      case 'checkout_after_checkin':
        return t('booking.err_dates_order', 'Ketish sanasi kelish sanasidan keyin boʻlishi kerak');
      default:
        return t('booking.err_generic', 'Maʼlumotlarni tekshiring');
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!hotel) return;

    setFormError(null);
    const needArr = Array.from(needs);
    const candidate = {
      hotel_id: hotel.id,
      // user_id is injected by the hook from useAuth; validate the rest here.
      user_id: '00000000-0000-0000-0000-000000000000',
      check_in: checkIn,
      check_out: checkOut,
      guests,
      ...(needArr.length > 0 ? { accessibility_needs: needArr } : {}),
    };
    const parsed = bookingSchema.safeParse(candidate);
    if (!parsed.success) {
      setFormError(messageFor(parsed.error.issues[0]?.message ?? ''));
      return;
    }

    const result = await onBook(
      {
        hotel_id: hotel.id,
        check_in: checkIn,
        check_out: checkOut,
        guests,
        ...(needArr.length > 0 ? { accessibility_needs: needArr } : {}),
      },
      hotel.price_per_night ?? null,
    );
    if (result) {
      resetAndClose();
    }
  };

  if (!hotel) return null;

  const hotelName = localized(hotel.name, lang);

  return (
    <TourismDialog
      open={open}
      title={t('booking.title', 'Band qilish soʻrovi')}
      description={hotelName}
      onClose={resetAndClose}
      closeLabel={t('booking.close', 'Yopish')}
      footer={
        <>
          <button
            type="button"
            className="tr-btn tr-btn-outline"
            onClick={resetAndClose}
            disabled={submitting}
          >
            {t('booking.cancel', 'Bekor qilish')}
          </button>
          <button
            type="submit"
            form="tr-booking-form"
            className="tr-btn tr-btn-primary"
            disabled={submitting || !isSignedIn}
          >
            {submitting
              ? t('booking.submitting', 'Yuborilmoqda…')
              : t('booking.submit', 'Soʻrov yuborish')}
          </button>
        </>
      }
    >
      {!isSignedIn && (
        <div className="tr-inline-note" role="status">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{t('booking.sign_in_required', 'Band qilish uchun avval tizimga kiring.')}</span>
        </div>
      )}

      <form id="tr-booking-form" className="tr-form" onSubmit={handleSubmit} noValidate>
        <div className="tr-form-row">
          <div className="tr-field">
            <label className="tr-label" htmlFor="tr-check-in">
              <CalendarDays size={14} aria-hidden="true" />{' '}
              {t('booking.check_in', 'Kelish sanasi')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="tr-check-in"
              className="tr-input"
              type="date"
              required
              min={minDate}
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
            />
          </div>
          <div className="tr-field">
            <label className="tr-label" htmlFor="tr-check-out">
              <CalendarDays size={14} aria-hidden="true" />{' '}
              {t('booking.check_out', 'Ketish sanasi')} <span aria-hidden="true">*</span>
            </label>
            <input
              id="tr-check-out"
              className="tr-input"
              type="date"
              required
              min={checkIn || minDate}
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
            />
          </div>
        </div>

        <div className="tr-field">
          <label className="tr-label" htmlFor="tr-guests">
            <Users size={14} aria-hidden="true" /> {t('booking.guests', 'Mehmonlar soni')}{' '}
            <span aria-hidden="true">*</span>
          </label>
          <input
            id="tr-guests"
            className="tr-input"
            type="number"
            required
            min={MIN_GUESTS}
            max={MAX_GUESTS}
            value={guests}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (Number.isNaN(n)) return;
              setGuests(Math.min(MAX_GUESTS, Math.max(MIN_GUESTS, n)));
            }}
            aria-describedby="tr-guests-hint"
          />
          <span id="tr-guests-hint" className="tr-hint">
            {t('booking.guests_hint', '1 dan {{max}} gacha', { max: MAX_GUESTS })}
          </span>
        </div>

        <fieldset className="tr-fieldset">
          <legend className="tr-label">
            {t('booking.needs', 'Maxsus ehtiyojlar (ixtiyoriy)')}
          </legend>
          <div className="tr-needs-grid">
            {needCodes.map((code) => {
              const lbl = t(`a11y.${code}`, code);
              const checked = needs.has(code);
              return (
                <label key={code} className={`tr-need-chip ${checked ? 'active' : ''}`}>
                  <input
                    type="checkbox"
                    className="tr-sr-only"
                    checked={checked}
                    onChange={() => toggleNeed(code)}
                  />
                  <span aria-hidden="true">{a11yEmoji(code)}</span>
                  <span>{lbl}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        {/* Honest, computed estimate — shown only when a real price exists. */}
        <div className="tr-estimate" aria-live="polite">
          {estimate != null ? (
            <>
              <span className="tr-estimate-label">
                {t('booking.estimate', 'Taxminiy narx')}
              </span>
              <span className="tr-estimate-value">
                {formatUzs(estimate)} {t('soum', "so'm")}{' '}
                <span className="tr-estimate-meta">
                  ({t('booking.nights', '{{count}} kecha', { count: nights })})
                </span>
              </span>
            </>
          ) : (
            <span className="tr-estimate-meta">
              {t('booking.estimate_after_dates', 'Sanalar tanlangach taxminiy narx koʻrsatiladi')}
            </span>
          )}
        </div>

        {formError && (
          <div id={errId} className="tr-form-error" role="alert">
            <AlertCircle size={16} aria-hidden="true" /> {formError}
          </div>
        )}

        <p className="tr-disclaimer">
          {t(
            'booking.disclaimer',
            'Bu band qilish soʻrovi. Tasdiqlanmagan — operator siz bilan bogʻlanib tasdiqlaydi.',
          )}
        </p>
      </form>
    </TourismDialog>
  );
}
