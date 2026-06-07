import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, Rocket, ArrowRight } from 'lucide-react';
import {
  fetchCategories,
  fetchListings,
  fetchProviders,
  pickLocale,
  type ServiceCategory,
  type ServiceListing,
  type ServiceProvider,
} from './servicesMarketplaceApi';
import { formatRating, formatUzs } from './format';

interface Props {
  onGoBrowse: (categoryId?: string | null) => void;
  onGoProvider: () => void;
  onGoMyServices: () => void;
  onGoOrders: () => void;
  onOpenService: (listingId: string) => void;
}

interface LandingData {
  categories: ServiceCategory[];
  featured: ServiceListing[];
  providers: ServiceProvider[];
}

export function MarketplaceLanding({ onGoBrowse, onGoProvider, onOpenService }: Props) {
  const { t, i18n } = useTranslation('services-marketplace');
  const lang = i18n.language;
  const [data, setData] = useState<LandingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [categories, featured, providers] = await Promise.all([
        fetchCategories(),
        fetchListings({ limit: 6 }),
        fetchProviders(50),
      ]);
      setData({ categories, featured, providers });
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const providerCount = data?.providers.length ?? 0;
  const serviceCount = data?.categories.reduce((sum, c) => sum + (c.product_count ?? 0), 0) ?? 0;
  const ratedProviders = data?.providers.filter((p) => (p.review_count ?? 0) > 0) ?? [];
  const avgRating =
    ratedProviders.length > 0
      ? ratedProviders.reduce((s, p) => s + (p.rating ?? 0), 0) / ratedProviders.length
      : null;

  return (
    <div>
      <header className="mkt-hero">
        <span className="mkt-hero-badge">🛒 {t('hero.badge')}</span>
        <h1 className="mkt-hero-title">{t('hero.title')}</h1>
        <p className="mkt-hero-sub">{t('hero.subtitle')}</p>
        <div className="mkt-row mkt-hero-actions">
          <button className="mkt-btn" type="button" onClick={() => onGoBrowse(null)}>
            <Search size={16} aria-hidden="true" /> {t('hero.browseCta')}
          </button>
          <button className="mkt-btn" type="button" onClick={onGoProvider}>
            <Rocket size={16} aria-hidden="true" /> {t('hero.providerCta')}
          </button>
        </div>
      </header>

      {error && (
        <div className="mkt-error" role="alert">
          <p className="mkt-error-msg">{error}</p>
          <button className="mkt-btn mkt-btn-primary" type="button" onClick={() => void load()}>
            {t('actions.retry')}
          </button>
        </div>
      )}

      {/* Platform stats (real aggregates) */}
      <section aria-label={t('stats.heading')}>
        <div className="mkt-grid mkt-grid-stats">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="mkt-skeleton" style={{ height: 70 }} aria-hidden="true" />
            ))
          ) : (
            <>
              <div className="mkt-stat">
                <div className="mkt-stat-num">{serviceCount}</div>
                <div className="mkt-stat-label">{t('stats.services')}</div>
              </div>
              <div className="mkt-stat">
                <div className="mkt-stat-num">{providerCount}</div>
                <div className="mkt-stat-label">{t('stats.providers')}</div>
              </div>
              <div className="mkt-stat">
                <div className="mkt-stat-num">{avgRating != null ? formatRating(avgRating) : '—'}</div>
                <div className="mkt-stat-label">{t('stats.avgRating')}</div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="mkt-section" aria-labelledby="mkt-cats-heading">
        <h2 className="mkt-section-title" id="mkt-cats-heading">
          📂 {t('categories.heading')}
        </h2>
        {loading ? (
          <div className="mkt-grid mkt-grid-cats">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="mkt-skeleton" style={{ height: 90 }} aria-hidden="true" />
            ))}
          </div>
        ) : data && data.categories.length > 0 ? (
          <div className="mkt-grid mkt-grid-cats">
            {data.categories.map((c) => (
              <button
                key={c.id}
                type="button"
                className="mkt-cat-card"
                onClick={() => onGoBrowse(c.id)}
              >
                <div className="mkt-cat-emoji" aria-hidden="true">
                  {c.emoji ?? '📦'}
                </div>
                <div className="mkt-cat-name">{pickLocale(c.name, lang)}</div>
                <div className="mkt-cat-count">
                  {t('categories.count', { count: c.product_count ?? 0 })}
                </div>
              </button>
            ))}
          </div>
        ) : (
          !error && (
            <div className="mkt-empty">
              <div className="mkt-empty-emoji" aria-hidden="true">📂</div>
              <div className="mkt-empty-sub">{t('categories.empty')}</div>
            </div>
          )
        )}
      </section>

      {/* Top services */}
      <section className="mkt-section" aria-labelledby="mkt-top-heading">
        <h2 className="mkt-section-title" id="mkt-top-heading">
          ⭐ {t('top.heading')}
        </h2>
        {loading ? (
          <div className="mkt-grid mkt-grid-cards">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="mkt-skeleton mkt-skel-card" aria-hidden="true" />
            ))}
          </div>
        ) : data && data.featured.length > 0 ? (
          <div className="mkt-grid mkt-grid-cards">
            {data.featured.map((s) => {
              const provider = data.providers.find((p) => p.id === s.seller_id);
              const title = pickLocale(s.name, lang);
              return (
                <button
                  key={s.id}
                  type="button"
                  className="mkt-card"
                  onClick={() => onOpenService(s.id)}
                  aria-label={t('top.openAria', { title })}
                >
                  <div className="mkt-card-thumb" aria-hidden="true">🛠️</div>
                  <div className="mkt-card-body">
                    <div className="mkt-card-title">{title}</div>
                    <div className="mkt-card-provider">
                      👤 {provider?.business_name ?? t('common.providerUnknown')}
                    </div>
                    <div className="mkt-card-meta">
                      <span className="mkt-card-price">{formatUzs(s.price_uzs, lang)} {t('common.uzs')}</span>
                      <span className="mkt-card-sub">
                        ★ {formatRating(s.rating)} · {t('common.reviewsShort', { count: s.review_count ?? 0 })}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          !error && (
            <div className="mkt-empty">
              <div className="mkt-empty-emoji" aria-hidden="true">🛠️</div>
              <div className="mkt-empty-title">{t('top.emptyTitle')}</div>
              <div className="mkt-empty-sub">{t('top.emptySub')}</div>
            </div>
          )
        )}
        {!loading && data && (data.featured.length > 0 || data.categories.length > 0) && (
          <button
            className="mkt-btn mkt-btn-outline"
            type="button"
            onClick={() => onGoBrowse(null)}
            style={{ marginTop: '0.75rem' }}
          >
            {t('top.browseAll')} <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </section>
    </div>
  );
}
