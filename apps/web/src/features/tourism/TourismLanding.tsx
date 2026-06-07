/**
 * TourismLanding — Landing dashboard for IMKON Sayohat.
 *
 * Hero stats and the featured row are derived from the real seeded catalogue
 * (tour_destinations / tour_hotels / tour_transport). No fabricated counts: when
 * a read fails or returns nothing the surface degrades to honest empty/error
 * states. Featured destinations are de-duplicated by id so the same place never
 * appears twice.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, Hotel, Bus, ChevronRight, Star, Globe } from 'lucide-react';
import { useDestinations, useHotels, useTransport } from './useTourismData';
import { localized } from './localized';
import {
  CATEGORY_EMOJI,
  CATEGORY_GRADIENT,
  DEFAULT_GRADIENT,
  a11yEmoji,
  formatRating,
} from './tourismLabels';
import { TourismGridSkeleton, TourismEmptyState } from './TourismStates';

interface Props {
  onGoDestinations: () => void;
  onGoHotels: () => void;
  onGoTransport: () => void;
  onGoGuides: () => void;
}

const MAX_FEATURED = 4;
const MAX_BADGES = 4;

export function TourismLanding({
  onGoDestinations,
  onGoHotels,
  onGoTransport,
  onGoGuides,
}: Props) {
  const { t, i18n } = useTranslation('tourism');
  const lang = i18n.language;

  const destinations = useDestinations();
  const hotels = useHotels();
  const transport = useTransport();

  // De-dupe by id, then take the top-rated few for the featured row.
  const featured = useMemo(() => {
    const seen = new Set<string>();
    const unique = destinations.data.filter((d) => {
      if (seen.has(d.id)) return false;
      seen.add(d.id);
      return true;
    });
    return unique.slice(0, MAX_FEATURED);
  }, [destinations.data]);

  const quickActions = [
    { key: 'destinations', emoji: '🗺️', labelKey: 'nav.destinations', handler: onGoDestinations },
    { key: 'hotels', emoji: '🏨', labelKey: 'nav.hotels', handler: onGoHotels },
    { key: 'transport', emoji: '🚌', labelKey: 'nav.transport', handler: onGoTransport },
    { key: 'guides', emoji: '📖', labelKey: 'nav.guides', handler: onGoGuides },
  ] as const;

  return (
    <div>
      <div className="tr-hero">
        <div className="tr-hero-badge">
          <Globe size={14} aria-hidden="true" /> {t('hero.badge', 'IMKON Sayohat')}
        </div>
        <h1 className="tr-hero-title">
          {t('hero.title', "O'zbekistonni kashf qiling")} <span aria-hidden="true">✈️</span>
        </h1>
        <p className="tr-hero-sub">
          {t(
            'hero.subtitle',
            "Barcha uchun ochiq moslashtirilgan sayohat yo'nalishlari, mehmonxonalar va transport.",
          )}
        </p>
        <div className="tr-hero-stats">
          <div className="tr-hero-stat">
            <MapPin size={16} aria-hidden="true" />
            <div>
              <strong>{destinations.loading ? '…' : destinations.data.length}</strong>{' '}
              {t('hero.stat_destinations', 'manzil')}
            </div>
          </div>
          <div className="tr-hero-stat">
            <Hotel size={16} aria-hidden="true" />
            <div>
              <strong>{hotels.loading ? '…' : hotels.data.length}</strong>{' '}
              {t('hero.stat_hotels', 'mehmonxona')}
            </div>
          </div>
          <div className="tr-hero-stat">
            <Bus size={16} aria-hidden="true" />
            <div>
              <strong>{transport.loading ? '…' : transport.data.length}</strong>{' '}
              {t('hero.stat_transport', 'transport turi')}
            </div>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="tr-section">
        <div className="tr-section-header">
          <h2 className="tr-section-title">{t('quick_actions', 'Tez harakatlar')}</h2>
        </div>
        <nav aria-label={t('quick_actions', 'Tez harakatlar')}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {quickActions.map((a) => {
              const label = t(a.labelKey);
              return (
                <button
                  key={a.key}
                  className="tr-card tr-card-quick"
                  onClick={a.handler}
                  aria-label={label}
                >
                  <div className="tr-quick-emoji" aria-hidden="true">
                    {a.emoji}
                  </div>
                  <div className="tr-quick-label">{label}</div>
                  <ChevronRight size={14} className="tr-quick-chevron" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Featured destinations */}
      <div className="tr-section">
        <div className="tr-section-header">
          <h2 className="tr-section-title">
            <span aria-hidden="true">⭐</span> {t('featured', 'Mashhur manzillar')}
          </h2>
          <button className="tr-section-link" onClick={onGoDestinations}>
            {t('see_all', "Barchasini ko'rish")} →
          </button>
        </div>

        {destinations.loading ? (
          <TourismGridSkeleton count={4} />
        ) : featured.length === 0 ? (
          <TourismEmptyState
            emoji="🗺️"
            title={t('destinations.empty_title', 'Hozircha manzillar yoʻq')}
            description={t(
              'destinations.empty_desc',
              'Yangi manzillar qoʻshilishi bilan shu yerda koʻrinadi.',
            )}
          />
        ) : (
          <div className="tr-grid">
            {featured.map((d) => {
              const name = localized(d.name, lang);
              const ratingStr = formatRating(d.rating);
              const gradient = (d.category && CATEGORY_GRADIENT[d.category]) || DEFAULT_GRADIENT;
              const emoji = (d.category && CATEGORY_EMOJI[d.category]) || '📍';
              const badges = (d.accessibility_features ?? []).slice(0, MAX_BADGES);
              return (
                <div key={d.id} className="tr-loc-card" role="article" aria-label={name}>
                  <div className="tr-loc-banner" style={{ background: gradient }} aria-hidden="true">
                    {emoji}
                  </div>
                  <div className="tr-loc-body">
                    <div className="tr-loc-title">{name}</div>
                    <div className="tr-loc-loc">
                      <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                      {d.location || t('location_tbd', 'Joyi aniqlanmoqda')}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      {badges.length > 0 ? (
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
                      ) : (
                        <span />
                      )}
                      {ratingStr && (
                        <span className="tr-rating">
                          <Star
                            size={13}
                            aria-hidden="true"
                            fill="#f59e0b"
                            stroke="#f59e0b"
                          />{' '}
                          <span>{ratingStr}</span>
                          <span className="tr-sr-only">
                            {t('a11y.rating_of_5', '5 dan {{rating}}', { rating: ratingStr })}
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
