import { useMemo, useState } from 'react';
import { ArrowLeft, MapPin, Star, Phone, Heart, AlertCircle, Home } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SkeletonCard } from '@/components/ui';
import { useHousingProperties, useFavorites } from './useHousingData';
import { localized } from './localized';
import {
  formatUzs,
  ratingValue,
  accessibilityChips,
  propertyEmoji,
} from './format';
import { InquiryDialog } from './InquiryDialog';
import type { PropertyRow } from './housingApi';

interface Props {
  onBack: () => void;
}

type Filter = 'all' | 'rent' | 'sale';

const GRADIENTS = [
  'linear-gradient(135deg, #047857, #10b981)',
  'linear-gradient(135deg, #0369a1, #0ea5e9)',
  'linear-gradient(135deg, #7c3aed, #a78bfa)',
  'linear-gradient(135deg, #b45309, #f59e0b)',
  'linear-gradient(135deg, #0d9488, #14b8a6)',
  'linear-gradient(135deg, #4338ca, #6366f1)',
];

export function PropertyListings({ onBack }: Props) {
  const { t, i18n } = useTranslation('housing');
  const lang = i18n.language;
  const { data: properties, loading, error, refetch } = useHousingProperties();
  const favorites = useFavorites();

  const [filter, setFilter] = useState<Filter>('all');
  const [contactTarget, setContactTarget] = useState<PropertyRow | null>(null);

  const filtered = useMemo(() => {
    if (filter === 'all') return properties;
    return properties.filter((p) => p.listing_type === filter);
  }, [properties, filter]);

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: t('filters.all', 'Barchasi') },
    { key: 'rent', label: t('filters.rent', 'Ijara') },
    { key: 'sale', label: t('filters.sale', 'Sotish') },
  ];

  return (
    <div>
      <button className="hs-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back', 'Orqaga')}
      </button>
      <h1 className="hs-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🔍 {t('listings.heading', 'Uy-joy qidirish')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
        {loading
          ? t('listings.loading_count', 'Yuklanmoqda…')
          : t('listings.count', '{{count}} ta moslashtirilgan uy-joy eʼloni', {
              count: properties.length,
            })}
      </p>

      <div className="hs-filters" role="group" aria-label={t('filters.aria', 'Eʼlon turi')}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`hs-filter-chip ${filter === f.key ? 'active' : ''}`}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading ? (
        <div className="hs-grid" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={`sk-${i}`} />
          ))}
        </div>
      ) : null}

      {/* Error */}
      {!loading && error ? (
        <div className="hs-state hs-state-error" role="alert">
          <AlertCircle size={28} aria-hidden="true" />
          <p>{t('errors.listings_load', 'Eʼlonlarni yuklab boʻlmadi')}</p>
          <button className="hs-btn hs-btn-outline" onClick={() => void refetch()}>
            {t('actions.retry', 'Qayta urinish')}
          </button>
        </div>
      ) : null}

      {/* Empty */}
      {!loading && !error && filtered.length === 0 ? (
        <div className="hs-state" role="status">
          <Home size={28} aria-hidden="true" />
          <p>{t('listings.empty', 'Hozircha mos eʼlonlar topilmadi')}</p>
        </div>
      ) : null}

      {/* Results */}
      {!loading && !error && filtered.length > 0 ? (
        <div className="hs-grid">
          {filtered.map((l, i) => {
            const title = localized(l.title, lang, t('listings.untitled', 'Eʼlon'));
            const rating = ratingValue(l.rating);
            const price = formatUzs(l.price_uzs);
            const chips = accessibilityChips(l);
            const isRent = l.listing_type === 'rent' || l.price_type === 'monthly';
            const isFav = favorites.isFavorite(l.id);
            const favBusy = favorites.busyId === l.id;

            return (
              <article
                key={l.id}
                className="hs-listing"
                aria-label={title}
              >
                <div
                  className="hs-card-banner"
                  style={{ background: GRADIENTS[i % GRADIENTS.length] }}
                  aria-hidden="true"
                >
                  {propertyEmoji(l.property_type)}
                </div>
                <div className="hs-card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                    <div className="hs-card-title">{title}</div>
                    {rating !== null ? (
                      <span
                        style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap' }}
                        aria-label={t('listings.rating_aria', 'Reyting {{rating}}', {
                          rating: rating.toFixed(1),
                        })}
                      >
                        <Star size={13} fill="#f59e0b" aria-hidden="true" /> {rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                  {l.location ? (
                    <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}>
                      <MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                      {l.location}
                    </div>
                  ) : null}
                  <div
                    style={{
                      display: 'flex',
                      gap: '0.5rem',
                      flexWrap: 'wrap',
                      fontSize: '0.75rem',
                      color: '#6b7280',
                      marginBottom: '0.5rem',
                    }}
                  >
                    {l.rooms !== null ? <span>{t('listings.rooms', '{{n}} xona', { n: l.rooms })}</span> : null}
                    {l.area_sqm !== null ? <span>· {l.area_sqm} m²</span> : null}
                    {l.floor ? <span>· {t('listings.floor', 'Qavat')}: {l.floor}</span> : null}
                  </div>
                  {chips.length > 0 ? (
                    <ul
                      style={{
                        display: 'flex',
                        gap: '0.35rem',
                        flexWrap: 'wrap',
                        marginBottom: '0.75rem',
                        listStyle: 'none',
                        padding: 0,
                      }}
                      aria-label={t('features.aria', 'Moslashuv imkoniyatlari')}
                    >
                      {chips.map((c) => (
                        <li
                          key={c.flag}
                          className="hs-feat-chip"
                          title={t(c.labelKey)}
                        >
                          <span aria-hidden="true">{c.emoji}</span>
                          <span className="sr-only">{t(c.labelKey)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem',
                      paddingTop: '0.5rem',
                      borderTop: '1px solid #f3f4f6',
                    }}
                  >
                    {price ? (
                      <span style={{ fontWeight: 800, color: '#047857' }}>
                        {price}{' '}
                        <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>
                          {isRent ? t('listings.per_month', "so'm/oy") : t('listings.total', "so'm")}
                        </span>
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {t('listings.price_unknown', 'Narx kelishiladi')}
                      </span>
                    )}
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        className="hs-btn hs-btn-primary"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}
                        onClick={() => setContactTarget(l)}
                      >
                        <Phone size={12} aria-hidden="true" /> {t('actions.contact', 'Aloqa')}
                      </button>
                      <button
                        className="hs-btn hs-btn-outline hs-fav-btn"
                        style={{ padding: '0.4rem 0.5rem' }}
                        onClick={() => void favorites.toggle(l.id)}
                        disabled={favBusy}
                        aria-pressed={isFav}
                        aria-label={
                          isFav
                            ? t('actions.unfavorite_aria', '{{title}} saqlanganlardan olib tashlash', { title })
                            : t('actions.favorite_aria', '{{title}} saqlash', { title })
                        }
                      >
                        <Heart
                          size={14}
                          fill={isFav ? '#dc2626' : 'none'}
                          color={isFav ? '#dc2626' : 'currentColor'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : null}

      <InquiryDialog
        isOpen={contactTarget !== null}
        onClose={() => setContactTarget(null)}
        targetTitle={contactTarget ? localized(contactTarget.title, lang, '') : ''}
        propertyId={contactTarget?.id}
        contactPhone={contactTarget?.contact_phone ?? null}
      />
    </div>
  );
}
