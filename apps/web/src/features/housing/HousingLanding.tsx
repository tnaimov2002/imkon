import { useState } from 'react';
import {
  Home,
  ChevronRight,
  Building,
  MapPin,
  Shield,
  Star,
  Phone,
  Heart,
  AlertCircle,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SkeletonCard } from '@/components/ui';
import { useHousingProperties, useFavorites } from './useHousingData';
import { localized } from './localized';
import { formatUzs, ratingValue, accessibilityChips, propertyEmoji } from './format';
import { InquiryDialog } from './InquiryDialog';
import type { PropertyRow } from './housingApi';

interface Props {
  onGoListings: () => void;
  onGoAdaptation: () => void;
}

const FEATURED_GRADIENTS = [
  'linear-gradient(135deg, #047857, #10b981)',
  'linear-gradient(135deg, #0369a1, #0ea5e9)',
  'linear-gradient(135deg, #7c3aed, #a78bfa)',
];

export function HousingLanding({ onGoListings, onGoAdaptation }: Props) {
  const { t, i18n } = useTranslation('housing');
  const lang = i18n.language;
  const { data: properties, loading, error } = useHousingProperties();
  const favorites = useFavorites();
  const [contactTarget, setContactTarget] = useState<PropertyRow | null>(null);

  const featured = properties.slice(0, 3);

  const HIGHLIGHTS = [
    { emoji: '♿', title: t('highlights.wheelchair.title', 'Aravachaga mos'), desc: t('highlights.wheelchair.desc', "Keng eshiklar va yo'laklar") },
    { emoji: '🛗', title: t('highlights.elevator.title', 'Lift mavjud'), desc: t('highlights.elevator.desc', 'Barcha qavatga rampasiz kirish') },
    { emoji: '🚿', title: t('highlights.bathroom.title', 'Moslashtirilgan hammom'), desc: t('highlights.bathroom.desc', 'Dastaklar va past vannacha') },
    { emoji: '🅿️', title: t('highlights.parking.title', 'Maxsus parking'), desc: t('highlights.parking.desc', 'Yaqin joylashgan parking') },
  ];

  return (
    <div>
      <section className="hs-hero" aria-labelledby="hs-hero-heading">
        <div className="hs-hero-badge">
          <Home size={14} aria-hidden="true" /> {t('hero.badge', 'IMKON Uy-Joy')}
        </div>
        <h1 id="hs-hero-heading" className="hs-hero-title">
          {t('hero.title', 'Moslashtirilgan uy-joy topish 🏠')}
        </h1>
        <p className="hs-hero-sub">
          {t(
            'hero.subtitle',
            'Nogironlar uchun maxsus moslashtirilgan uylar, kvartiralar va uy adaptatsiya xizmatlari.',
          )}
        </p>
        <div className="hs-hero-stats">
          <div className="hs-hero-stat">
            <Building size={16} aria-hidden="true" />{' '}
            <div>
              <strong>{loading ? '—' : properties.length}</strong>{' '}
              {t('hero.stat_listings', "e'lon")}
            </div>
          </div>
          <div className="hs-hero-stat">
            <Shield size={16} aria-hidden="true" />{' '}
            <div>
              <strong>{loading ? '—' : properties.filter((p) => p.verified).length}</strong>{' '}
              {t('hero.stat_verified', 'tekshirilgan')}
            </div>
          </div>
        </div>
      </section>

      <div className="hs-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {[
            { key: 'listings', emoji: '🔍', label: t('nav.search', 'Uy-joy qidirish'), handler: onGoListings },
            { key: 'adaptation', emoji: '🔧', label: t('nav.adaptation', 'Uy adaptatsiyasi'), handler: onGoAdaptation },
          ].map((a) => (
            <button
              key={a.key}
              className="hs-card"
              onClick={a.handler}
              style={{ padding: '1.5rem', textAlign: 'center' }}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }} aria-hidden="true">
                {a.emoji}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{a.label}</div>
              <ChevronRight size={14} style={{ margin: '0.25rem auto 0', color: '#9ca3af' }} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      <div className="hs-section">
        <div className="hs-section-header">
          <h2 className="hs-section-title">⭐ {t('landing.featured', "Tanlangan e'lonlar")}</h2>
          {featured.length > 0 ? (
            <button className="hs-section-link" onClick={onGoListings}>
              {t('actions.view_all', "Barchasini ko'rish →")}
            </button>
          ) : null}
        </div>

        {loading ? (
          <div className="hs-grid" aria-busy="true">
            {Array.from({ length: 3 }).map((_, i) => (
              <SkeletonCard key={`sk-${i}`} />
            ))}
          </div>
        ) : error ? (
          <div className="hs-state hs-state-error" role="alert">
            <AlertCircle size={28} aria-hidden="true" />
            <p>{t('errors.listings_load', 'Eʼlonlarni yuklab boʻlmadi')}</p>
          </div>
        ) : featured.length === 0 ? (
          <div className="hs-state" role="status">
            <Home size={28} aria-hidden="true" />
            <p>{t('listings.empty', 'Hozircha mos eʼlonlar topilmadi')}</p>
          </div>
        ) : (
          <div className="hs-grid">
            {featured.map((f, i) => {
              const title = localized(f.title, lang, t('listings.untitled', 'Eʼlon'));
              const price = formatUzs(f.price_uzs);
              const rating = ratingValue(f.rating);
              const chips = accessibilityChips(f);
              const isRent = f.listing_type === 'rent' || f.price_type === 'monthly';
              const isFav = favorites.isFavorite(f.id);
              const favBusy = favorites.busyId === f.id;

              return (
                <article key={f.id} className="hs-listing" aria-label={title}>
                  <div
                    className="hs-card-banner"
                    style={{ background: FEATURED_GRADIENTS[i % FEATURED_GRADIENTS.length] }}
                    aria-hidden="true"
                  >
                    {propertyEmoji(f.property_type)}
                  </div>
                  <div className="hs-card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                      <div className="hs-card-title">{title}</div>
                      {rating !== null ? (
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b', whiteSpace: 'nowrap' }}>
                          <Star size={13} fill="#f59e0b" aria-hidden="true" /> {rating.toFixed(1)}
                        </span>
                      ) : null}
                    </div>
                    {f.location ? (
                      <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}>
                        <MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {f.location}
                      </div>
                    ) : null}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      {price ? (
                        <span style={{ fontWeight: 800, color: '#047857', fontSize: '1rem' }}>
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
                      <span className="hs-badge hs-badge-green">
                        {isRent ? t('filters.rent', 'Ijara') : t('filters.sale', 'Sotish')}
                      </span>
                    </div>
                    {chips.length > 0 ? (
                      <ul
                        style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.75rem', listStyle: 'none', padding: 0 }}
                        aria-label={t('features.aria', 'Moslashuv imkoniyatlari')}
                      >
                        {chips.map((c) => (
                          <li key={c.flag} className="hs-feat-chip" title={t(c.labelKey)}>
                            <span aria-hidden="true">{c.emoji}</span>
                            <span className="sr-only">{t(c.labelKey)}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                      <button
                        className="hs-btn hs-btn-primary"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', flex: 1 }}
                        onClick={() => setContactTarget(f)}
                      >
                        <Phone size={12} aria-hidden="true" /> {t('actions.contact', 'Aloqa')}
                      </button>
                      <button
                        className="hs-btn hs-btn-outline hs-fav-btn"
                        style={{ padding: '0.4rem 0.5rem' }}
                        onClick={() => void favorites.toggle(f.id)}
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
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {HIGHLIGHTS.map((b) => (
          <div key={b.title} style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }} aria-hidden="true">
              {b.emoji}
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.2rem' }}>{b.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.desc}</div>
          </div>
        ))}
      </div>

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
