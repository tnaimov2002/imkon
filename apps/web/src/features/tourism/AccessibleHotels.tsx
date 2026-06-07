/**
 * AccessibleHotels — accessible hotels from real data + real booking flow.
 *
 * Hotels come from tour_hotels (localized jsonb). Every value (name, location,
 * stars, price_per_night, accessible_rooms, accessibility_features, rating) is
 * read from the DB — no fabricated rows. The "Band qilish" action opens a
 * focus-trapped BookingDialog that performs a real, user-scoped insert into
 * tour_bookings (status 'pending'); the UI states honestly that an operator
 * will confirm. Hotels the user has already requested show an honest
 * "already requested" badge instead of a duplicate-able primary button.
 *
 * a11y: star ratings and accessibility emoji carry screen-reader text
 * alternatives; loading/error/empty are all handled.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, Star, MapPin, BedDouble, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useHotels, useBookings } from './useTourismData';
import { localized } from './localized';
import { a11yEmoji, formatUzs, formatRating } from './tourismLabels';
import { TourismGridSkeleton, TourismErrorState, TourismEmptyState } from './TourismStates';
import { BookingDialog } from './BookingDialog';
import type { HotelRow } from './tourismApi';

interface Props {
  onBack: () => void;
}

const MAX_BADGES = 6;

/** Decorative gradient pool — stable per index, keeps banners distinct. */
const HOTEL_GRADIENTS = [
  'linear-gradient(135deg, #0c4a6e, #0ea5e9)',
  'linear-gradient(135deg, #4338ca, #6366f1)',
  'linear-gradient(135deg, #b45309, #f59e0b)',
  'linear-gradient(135deg, #059669, #10b981)',
  'linear-gradient(135deg, #7c3aed, #a78bfa)',
];

export function AccessibleHotels({ onBack }: Props) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;
  const { data: hotels, loading, error, refetch } = useHotels();
  const { bookedHotelIds, submitting, isSignedIn, book } = useBookings();

  const [activeHotel, setActiveHotel] = useState<HotelRow | null>(null);

  // De-dupe by id so the same hotel never renders twice.
  const uniqueHotels = useMemo(() => {
    const seen = new Set<string>();
    return hotels.filter((h) => {
      if (seen.has(h.id)) return false;
      seen.add(h.id);
      return true;
    });
  }, [hotels]);

  return (
    <div>
      <button className="tr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="tr-section-title tr-page-title">
        <span aria-hidden="true">🏨</span> {t('hotels.title', 'Moslashtirilgan mehmonxonalar')}
      </h1>
      <p className="tr-page-sub">
        {t('hotels.subtitle', 'Nogironlar uchun maxsus xonalar va jihozlar bilan')}
      </p>

      {loading ? (
        <TourismGridSkeleton count={4} />
      ) : error ? (
        <TourismErrorState message={error} onRetry={refetch} />
      ) : uniqueHotels.length === 0 ? (
        <TourismEmptyState
          emoji="🏨"
          title={t('hotels.empty_title', 'Hozircha mehmonxonalar yoʻq')}
          description={t(
            'hotels.empty_desc',
            'Yangi mehmonxonalar qoʻshilishi bilan shu yerda koʻrinadi.',
          )}
        />
      ) : (
        <div className="tr-grid">
          {uniqueHotels.map((h, idx) => {
            const name = localized(h.name, lang);
            const ratingStr = formatRating(h.rating);
            const price = formatUzs(h.price_per_night);
            const gradient = HOTEL_GRADIENTS[idx % HOTEL_GRADIENTS.length];
            const badges = (h.accessibility_features ?? []).slice(0, MAX_BADGES);
            const stars = h.stars ?? 0;
            const alreadyBooked = bookedHotelIds.has(h.id);

            return (
              <div key={h.id} className="tr-loc-card" role="article" aria-label={name}>
                <div className="tr-loc-banner" style={{ background: gradient }} aria-hidden="true">
                  🏨
                  {stars > 0 && (
                    <span className="tr-stars-badge">
                      <span aria-hidden="true">{'★'.repeat(Math.min(5, stars))}</span>
                    </span>
                  )}
                </div>
                <div className="tr-loc-body">
                  <div className="tr-loc-title">{name}</div>
                  {stars > 0 && (
                    <span className="tr-sr-only">
                      {t('a11y.stars_count', '{{count}} yulduzli mehmonxona', { count: stars })}
                    </span>
                  )}
                  <div className="tr-loc-loc">
                    <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                    {h.location || t('location_tbd', 'Joyi aniqlanmoqda')}
                    {h.accessible_rooms != null && h.accessible_rooms > 0 && (
                      <>
                        {' · '}
                        <span className="tr-rooms">
                          <BedDouble
                            size={12}
                            aria-hidden="true"
                            style={{ verticalAlign: '-2px' }}
                          />{' '}
                          {t('hotels.accessible_rooms', '{{count}} moslashtirilgan xona', {
                            count: h.accessible_rooms,
                          })}
                        </span>
                      </>
                    )}
                  </div>

                  <div className="tr-hotel-meta">
                    {price ? (
                      <span className="tr-price">
                        {price} {t('soum', "so'm")}
                        <span className="tr-price-unit">/{t('hotels.per_night', 'kecha')}</span>
                      </span>
                    ) : (
                      <span className="tr-price-tbd">
                        {t('hotels.price_tbd', 'Narx aniqlanmoqda')}
                      </span>
                    )}
                    {ratingStr && (
                      <span className="tr-rating">
                        <Star size={13} aria-hidden="true" fill="#f59e0b" stroke="#f59e0b" />{' '}
                        <span>{ratingStr}</span>
                        <span className="tr-sr-only">
                          {t('a11y.rating_of_5', '5 dan {{rating}}', { rating: ratingStr })}
                        </span>
                      </span>
                    )}
                  </div>

                  {badges.length > 0 && (
                    <ul
                      className="tr-a11y-badges"
                      aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}
                    >
                      {badges.map((code) => {
                        const lbl = t(`a11y.${code}`, code);
                        return (
                          <li key={code} className="tr-a11y-badge" title={lbl}>
                            <span aria-hidden="true">{a11yEmoji(code)}</span>
                            <span className="tr-sr-only">{lbl}</span>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {alreadyBooked ? (
                    <div className="tr-booked-note" role="status">
                      <Check size={14} aria-hidden="true" />{' '}
                      <span>{t('hotels.already_requested', 'Soʻrov yuborilgan')}</span>
                    </div>
                  ) : (
                    <button
                      className="tr-btn tr-btn-primary tr-btn-block"
                      onClick={() => setActiveHotel(h)}
                      aria-label={t('hotels.book_aria', '{{hotel}} uchun band qilish', {
                        hotel: name,
                      })}
                      aria-haspopup="dialog"
                    >
                      {t('hotels.book', 'Band qilish')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <BookingDialog
        open={activeHotel !== null}
        hotel={activeHotel}
        isSignedIn={isSignedIn}
        submitting={submitting}
        onClose={() => setActiveHotel(null)}
        onBook={book}
      />
    </div>
  );
}
