/**
 * AccessibleDestinations — Accessible travel destinations from real data.
 *
 * Destinations come from tour_destinations (localized jsonb). The category
 * filter is derived from the categories actually present in the data. Every
 * accessibility chip carries a screen-reader label (the emoji is decorative);
 * ratings expose an "out of 5" text alternative.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useDestinations } from './useTourismData';
import { localized } from './localized';
import {
  DESTINATION_CATEGORIES,
  CATEGORY_EMOJI,
  CATEGORY_GRADIENT,
  DEFAULT_GRADIENT,
  a11yEmoji,
  formatRating,
} from './tourismLabels';
import { TourismGridSkeleton, TourismErrorState, TourismEmptyState } from './TourismStates';

interface Props {
  onBack: () => void;
}

const ALL = 'all';

export function AccessibleDestinations({ onBack }: Props) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;
  const { data: destinations, loading, error, refetch } = useDestinations();
  const [cat, setCat] = useState<string>(ALL);

  const availableCats = useMemo(() => {
    const present = new Set(
      destinations.map((d) => d.category).filter(Boolean) as string[],
    );
    return DESTINATION_CATEGORIES.filter((c) => present.has(c));
  }, [destinations]);

  const filtered = useMemo(
    () => (cat === ALL ? destinations : destinations.filter((d) => d.category === cat)),
    [destinations, cat],
  );

  return (
    <div>
      <button className="tr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="tr-section-title tr-page-title">
        <span aria-hidden="true">🗺️</span>{' '}
        {t('destinations.title', 'Moslashtirilgan sayohat manzillari')}
      </h1>
      <p className="tr-page-sub">
        {t('destinations.subtitle', "O'zbekiston bo'ylab barcha uchun ochiq joylar")}
      </p>

      {!loading && !error && destinations.length > 0 && availableCats.length > 0 && (
        <div
          className="tr-filters"
          role="group"
          aria-label={t('destinations.filter_label', 'Toifa boʻyicha filtrlash')}
          style={{ marginBottom: '1.5rem' }}
        >
          <button
            className={`tr-filter-chip ${cat === ALL ? 'active' : ''}`}
            aria-pressed={cat === ALL}
            onClick={() => setCat(ALL)}
          >
            {t('filter.all', 'Barchasi')}
          </button>
          {availableCats.map((c) => (
            <button
              key={c}
              className={`tr-filter-chip ${cat === c ? 'active' : ''}`}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
            >
              {t(`category.${c}`, c)}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <TourismGridSkeleton count={6} />
      ) : error ? (
        <TourismErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <TourismEmptyState
          emoji="🗺️"
          title={t('destinations.empty_title', 'Hozircha manzillar yoʻq')}
          description={t('destinations.empty_filter', 'Tanlangan toifa boʻyicha manzil topilmadi.')}
        />
      ) : (
        <div className="tr-grid">
          {filtered.map((d) => {
            const name = localized(d.name, lang);
            const desc = localized(d.description, lang);
            const ratingStr = formatRating(d.rating);
            const gradient = (d.category && CATEGORY_GRADIENT[d.category]) || DEFAULT_GRADIENT;
            const emoji = (d.category && CATEGORY_EMOJI[d.category]) || '📍';
            const features = d.accessibility_features ?? [];

            return (
              <div key={d.id} className="tr-loc-card" role="article" aria-label={name}>
                <div className="tr-loc-banner" style={{ background: gradient }} aria-hidden="true">
                  {emoji}
                </div>
                <div className="tr-loc-body">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '0.5rem',
                    }}
                  >
                    <div className="tr-loc-title">{name}</div>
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
                  <div className="tr-loc-loc">
                    <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                    {d.location || t('location_tbd', 'Joyi aniqlanmoqda')}
                    {d.category && (
                      <>
                        {' · '}
                        <span className="tr-badge tr-badge-sky">
                          {t(`category.${d.category}`, d.category)}
                        </span>
                      </>
                    )}
                  </div>
                  {desc && <p className="tr-loc-desc">{desc}</p>}
                  {features.length > 0 && (
                    <ul
                      className="tr-a11y-badges"
                      aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}
                    >
                      {features.map((code) => {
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
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
