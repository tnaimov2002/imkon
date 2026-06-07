import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search } from 'lucide-react';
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
  initialCategoryId?: string | null;
  onBack: () => void;
  onOpenService: (listingId: string) => void;
}

export function MarketplaceBrowse({ initialCategoryId, onBack, onOpenService }: Props) {
  const { t, i18n } = useTranslation('services-marketplace');
  const lang = i18n.language;

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(initialCategoryId ?? null);
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [providers, setProviders] = useState<ServiceProvider[]>([]);
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStatic = useCallback(async () => {
    try {
      const [cats, provs] = await Promise.all([fetchCategories(), fetchProviders(50)]);
      setCategories(cats);
      setProviders(provs);
    } catch {
      // Categories/providers are auxiliary; listing errors are surfaced below.
    }
  }, []);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const rows = await fetchListings({ categoryId: categoryId ?? undefined, limit: 60 });
      setListings(rows);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [categoryId, t]);

  useEffect(() => {
    void loadStatic();
  }, [loadStatic]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return listings;
    return listings.filter((s) => pickLocale(s.name, lang).toLowerCase().includes(term));
  }, [listings, search, lang]);

  const providerName = (sellerId: string | null) =>
    providers.find((p) => p.id === sellerId)?.business_name ?? t('common.providerUnknown');

  return (
    <div>
      <button className="mkt-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>
      <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.75rem' }}>
        🔍 {t('browse.heading')}
      </h1>

      <div className="mkt-search-wrap">
        <div className="mkt-search-field">
          <Search size={16} className="mkt-search-icon" aria-hidden="true" />
          <input
            id="mkt-search"
            type="search"
            className="mkt-search-input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('browse.searchPlaceholder')}
            aria-label={t('browse.searchLabel')}
          />
        </div>
      </div>

      {/* Category filter chips (toggle buttons). Selection is real and re-queries. */}
      <div className="mkt-chips" role="group" aria-label={t('browse.filterLabel')}>
        <button
          type="button"
          className="mkt-chip"
          aria-pressed={categoryId === null}
          onClick={() => setCategoryId(null)}
        >
          {t('browse.all')}
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            className="mkt-chip"
            aria-pressed={categoryId === c.id}
            onClick={() => setCategoryId(c.id)}
          >
            {c.emoji ? `${c.emoji} ` : ''}
            {pickLocale(c.name, lang)}
          </button>
        ))}
      </div>

      <div className="mkt-result-count" role="status" aria-live="polite">
        {loading ? t('browse.loading') : t('browse.resultCount', { count: filtered.length })}
      </div>

      {error ? (
        <div className="mkt-error" role="alert">
          <p className="mkt-error-msg">{error}</p>
          <button className="mkt-btn mkt-btn-primary" type="button" onClick={() => void loadListings()}>
            {t('actions.retry')}
          </button>
        </div>
      ) : loading ? (
        <div className="mkt-grid mkt-grid-cards">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="mkt-skeleton mkt-skel-card" aria-hidden="true" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mkt-empty">
          <div className="mkt-empty-emoji" aria-hidden="true">🔍</div>
          <div className="mkt-empty-title">{t('browse.emptyTitle')}</div>
          <div className="mkt-empty-sub">{t('browse.emptySub')}</div>
        </div>
      ) : (
        <div className="mkt-grid mkt-grid-cards">
          {filtered.map((s) => {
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
                  {!s.in_stock && (
                    <span className="mkt-badge mkt-badge-green">{t('common.unavailable')}</span>
                  )}
                  <div className="mkt-card-title">{title}</div>
                  <div className="mkt-card-provider">👤 {providerName(s.seller_id)}</div>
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
      )}
    </div>
  );
}
