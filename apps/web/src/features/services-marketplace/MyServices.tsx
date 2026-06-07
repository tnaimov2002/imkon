import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Rocket, Package } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchListingsBySeller,
  fetchMyProvider,
  pickLocale,
  type ServiceListing,
  type ServiceProvider,
} from './servicesMarketplaceApi';
import { formatRating, formatUzs } from './format';

interface Props {
  onBack: () => void;
  onBecomeProvider: () => void;
}

export function MyServices({ onBack, onBecomeProvider }: Props) {
  const { t, i18n } = useTranslation('services-marketplace');
  const lang = i18n.language;
  const { user } = useAuth();

  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const prov = await fetchMyProvider(user.id);
      setProvider(prov);
      if (prov) {
        setListings(await fetchListingsBySeller(prov.id));
      } else {
        setListings([]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const Header = (
    <>
      <button className="mkt-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>
      <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        📦 {t('myServices.heading')}
      </h1>
    </>
  );

  if (!user) {
    return (
      <div>
        {Header}
        <div className="mkt-empty">
          <div className="mkt-empty-emoji" aria-hidden="true">🔒</div>
          <div className="mkt-empty-sub">{t('myServices.signInRequired')}</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        {Header}
        <div className="mkt-grid mkt-grid-cards">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="mkt-skeleton mkt-skel-card" aria-hidden="true" />
          ))}
        </div>
        <span className="mkt-sr-only" role="status">{t('myServices.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {Header}
        <div className="mkt-error" role="alert">
          <p className="mkt-error-msg">{error}</p>
          <button className="mkt-btn mkt-btn-primary" type="button" onClick={() => void load()}>
            {t('actions.retry')}
          </button>
        </div>
      </div>
    );
  }

  // True empty state: not yet a provider — show the onboarding promo.
  if (!provider) {
    return (
      <div>
        {Header}
        <div className="mkt-notice mkt-notice-success" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }} aria-hidden="true">
            <Rocket size={32} style={{ color: 'var(--mkt-600)' }} />
          </div>
          <div className="mkt-empty-title">{t('myServices.becomeTitle')}</div>
          <div className="mkt-empty-sub" style={{ marginBottom: '0.75rem' }}>
            {t('myServices.becomeSub')}
          </div>
          <button className="mkt-btn mkt-btn-primary" type="button" onClick={onBecomeProvider}>
            {t('myServices.becomeCta')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {Header}

      <div className="mkt-notice mkt-notice-success">
        <div className="mkt-notice-title">
          🏪 {provider.business_name}
          {provider.verified && <span className="mkt-badge mkt-badge-green">{t('detail.verified')}</span>}
        </div>
        <div className="mkt-empty-sub">
          {t('myServices.listingCount', { count: listings.length })}
          {' · '}★ {formatRating(provider.rating)}
        </div>
      </div>

      {listings.length === 0 ? (
        <div className="mkt-empty">
          <div className="mkt-empty-emoji" aria-hidden="true">
            <Package size={36} style={{ color: 'var(--mkt-600)' }} />
          </div>
          <div className="mkt-empty-title">{t('myServices.noListingsTitle')}</div>
          <div className="mkt-empty-sub">{t('myServices.noListingsSub')}</div>
        </div>
      ) : (
        <div className="mkt-grid mkt-grid-cards">
          {listings.map((s) => (
            <div key={s.id} className="mkt-card" style={{ cursor: 'default' }}>
              <div className="mkt-card-thumb" aria-hidden="true">🛠️</div>
              <div className="mkt-card-body">
                {!s.in_stock && (
                  <span className="mkt-badge mkt-badge-green">{t('common.unavailable')}</span>
                )}
                <div className="mkt-card-title">{pickLocale(s.name, lang)}</div>
                <div className="mkt-card-meta">
                  <span className="mkt-card-price">{formatUzs(s.price_uzs, lang)} {t('common.uzs')}</span>
                  <span className="mkt-card-sub">
                    ★ {formatRating(s.rating)} · {t('common.reviewsShort', { count: s.review_count ?? 0 })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
