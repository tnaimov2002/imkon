/**
 * SellerDirectory — Verified adaptive-equipment sellers from mk_sellers.
 * Ratings are surfaced only when the seller has real (non-zero) ratings.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Star, MapPin, ShieldCheck, Package } from 'lucide-react';
import * as api from './marketplaceApi';
import type { Seller } from './marketplaceApi';
import { hasRating } from './format';
import { MarketError, MarketEmpty } from './MarketState';

interface Props {
  onBack: () => void;
}

export function SellerDirectory({ onBack }: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      setSellers(await api.listSellers());
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <button type="button" className="mk-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🏪 {t('sellers.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{t('sellers.subtitle')}</p>

      <div aria-live="polite">
        {loading ? (
          <div className="mk-seller-grid" aria-hidden="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="mk-seller-card mk-skel-card">
                <div className="mk-skel mk-skel-avatar" />
                <div style={{ flex: 1 }}>
                  <div className="mk-skel mk-skel-line" style={{ width: '60%' }} />
                  <div className="mk-skel mk-skel-line" style={{ width: '90%' }} />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <MarketError
            title={t('errors.load_title')}
            message={t('errors.sellers')}
            retryLabel={t('retry')}
            onRetry={load}
          />
        ) : sellers.length === 0 ? (
          <MarketEmpty title={t('empty.sellers')} />
        ) : (
          <div className="mk-seller-grid">
            {sellers.map((s) => {
              const desc = api.localize(s.description, i18n.language);
              return (
                <article key={s.id} className="mk-seller-card">
                  <div className="mk-seller-avatar" aria-hidden="true">
                    {s.business_name.slice(0, 2).toUpperCase()}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.15rem' }}>
                      <div className="mk-seller-name">{s.business_name}</div>
                      {s.verified && <ShieldCheck size={14} style={{ color: '#059669' }} aria-label={t('seller.verified')} />}
                    </div>
                    {s.business_type && <div className="mk-seller-type">{s.business_type}</div>}
                    {desc && (
                      <p style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.5rem' }}>{desc}</p>
                    )}

                    {s.specialties && s.specialties.length > 0 && (
                      <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                        {s.specialties.map((sp) => (
                          <span key={sp} className="mk-badge mk-badge-amber">
                            {sp}
                          </span>
                        ))}
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#6b7280', flexWrap: 'wrap' }}>
                      {typeof s.product_count === 'number' && (
                        <span>
                          <Package size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                          {t('product_count', { count: s.product_count })}
                        </span>
                      )}
                      {hasRating(s.rating) ? (
                        <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                          <Star size={11} fill="#f59e0b" style={{ verticalAlign: '-2px' }} aria-hidden="true" /> {s.rating!.toFixed(1)}
                          {typeof s.review_count === 'number' && s.review_count > 0 ? ` (${s.review_count})` : ''}
                        </span>
                      ) : (
                        <span className="mk-no-reviews">{t('no_reviews_short')}</span>
                      )}
                      {s.location && (
                        <span>
                          <MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {s.location}
                        </span>
                      )}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                      {s.delivery_available && <span className="mk-badge mk-badge-green">🚚 {t('seller.delivery')}</span>}
                      {typeof s.warranty_default_months === 'number' && s.warranty_default_months > 0 && (
                        <span className="mk-badge mk-badge-blue">
                          🛡️ {t('seller.warranty', { count: s.warranty_default_months })}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
