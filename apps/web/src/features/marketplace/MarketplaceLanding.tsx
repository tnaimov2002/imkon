/**
 * MarketplaceLanding — Adaptive equipment marketplace landing.
 * Categories, featured products and hero stats come from the live marketplace
 * views (mk_categories / mk_products); nothing is hardcoded.
 */
import { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, Store, Package, ChevronRight, Star, TrendingUp, Shield } from 'lucide-react';
import * as api from './marketplaceApi';
import type { Category, Product } from './marketplaceApi';
import { localeFor, formatPrice, hasRating, productGlyph, gradientFor } from './format';
import { ProductSkeletonGrid, MarketError, MarketEmpty } from './MarketState';

interface Props {
  onGoCatalog: () => void;
  onGoSellers: () => void;
  onGoRequests: () => void;
  onGoCart: () => void;
  onOpenCategory: (categoryId: string) => void;
  onOpenProduct: (productId: string) => void;
}

export function MarketplaceLanding({
  onGoCatalog,
  onGoSellers,
  onGoRequests,
  onGoCart,
  onOpenCategory,
  onOpenProduct,
}: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const locale = localeFor(i18n.language);

  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [sellerCount, setSellerCount] = useState<number | null>(null);
  const [productTotal, setProductTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [cats, feat, allProducts, sellers] = await Promise.all([
        api.listCategories(),
        api.listProducts({ featuredOnly: true, limit: 4 }),
        api.listProducts({}),
        api.listSellers(),
      ]);
      setCategories(cats);
      setFeatured(feat.length > 0 ? feat : allProducts.slice(0, 4));
      setProductTotal(allProducts.length);
      setSellerCount(sellers.length);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const catSlug = useCallback(
    (categoryId: string | null): string | null => {
      if (!categoryId) return null;
      return categories.find((c) => c.id === categoryId)?.slug ?? null;
    },
    [categories],
  );

  const quickActions = [
    { key: 'catalog', emoji: '🛒', label: t('actions.catalog'), handler: onGoCatalog },
    { key: 'sellers', emoji: '🏪', label: t('actions.sellers'), handler: onGoSellers },
    { key: 'requests', emoji: '📝', label: t('actions.custom_request'), handler: onGoRequests },
    { key: 'cart', emoji: '🧺', label: t('actions.cart'), handler: onGoCart },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="mk-hero" aria-labelledby="mk-hero-title">
        <div className="mk-hero-badge">
          <ShoppingCart size={14} aria-hidden="true" /> {t('hero.badge')}
        </div>
        <h1 className="mk-hero-title" id="mk-hero-title">
          {t('hero.title')} 🛒
        </h1>
        <p className="mk-hero-sub">{t('hero.subtitle')}</p>
        <div className="mk-hero-stats">
          <div className="mk-hero-stat">
            <Package size={16} aria-hidden="true" />{' '}
            <div>
              <strong>{productTotal ?? '—'}</strong> {t('hero.stat_products')}
            </div>
          </div>
          <div className="mk-hero-stat">
            <Store size={16} aria-hidden="true" />{' '}
            <div>
              <strong>{sellerCount ?? '—'}</strong> {t('hero.stat_sellers')}
            </div>
          </div>
          <div className="mk-hero-stat">
            <Shield size={16} aria-hidden="true" />{' '}
            <div>
              <strong>{t('hero.stat_verified_value')}</strong> {t('hero.stat_verified')}
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mk-section" aria-label={t('quick_actions')}>
        <div className="mk-cat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {quickActions.map((a) => (
            <button key={a.key} type="button" className="mk-cat-card" onClick={a.handler}>
              <div className="mk-cat-emoji" aria-hidden="true">
                {a.emoji}
              </div>
              <div className="mk-cat-name">{a.label}</div>
              <ChevronRight size={14} aria-hidden="true" style={{ margin: '0.25rem auto 0', color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="mk-section" aria-labelledby="mk-cat-heading">
        <div className="mk-section-header">
          <h2 className="mk-section-title" id="mk-cat-heading">
            📂 {t('categories')}
          </h2>
          <button type="button" className="mk-section-link" onClick={onGoCatalog}>
            {t('view_all')} →
          </button>
        </div>
        {loading ? (
          <div className="mk-cat-grid" aria-hidden="true">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="mk-cat-card mk-skel-card">
                <div className="mk-skel mk-skel-line" style={{ width: '60%', margin: '0 auto' }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <MarketError
            title={t('errors.load_title')}
            message={t('errors.categories')}
            retryLabel={t('retry')}
            onRetry={load}
          />
        ) : categories.length === 0 ? (
          <MarketEmpty title={t('empty.categories')} />
        ) : (
          <div className="mk-cat-grid">
            {categories.map((c) => {
              const name = api.localize(c.name, i18n.language);
              return (
                <button
                  key={c.id}
                  type="button"
                  className="mk-cat-card"
                  onClick={() => onOpenCategory(c.id)}
                >
                  <div className="mk-cat-emoji" aria-hidden="true">
                    {c.emoji ?? '📦'}
                  </div>
                  <div className="mk-cat-name">{name}</div>
                  {typeof c.product_count === 'number' && (
                    <div className="mk-cat-count">
                      {t('product_count', { count: c.product_count })}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="mk-section" aria-labelledby="mk-feat-heading">
        <div className="mk-section-header">
          <h2 className="mk-section-title" id="mk-feat-heading">
            <TrendingUp
              size={18}
              aria-hidden="true"
              style={{ display: 'inline', verticalAlign: '-3px', color: '#f59e0b', marginRight: '0.4rem' }}
            />
            {t('featured')}
          </h2>
        </div>
        {loading ? (
          <ProductSkeletonGrid count={4} />
        ) : error ? (
          <MarketError
            title={t('errors.load_title')}
            message={t('errors.products')}
            retryLabel={t('retry')}
            onRetry={load}
          />
        ) : featured.length === 0 ? (
          <MarketEmpty title={t('empty.products')} action={{ label: t('actions.catalog'), onClick: onGoCatalog }} />
        ) : (
          <div className="mk-product-grid">
            {featured.map((p) => {
              const name = api.localize(p.name, i18n.language);
              return (
                <button
                  key={p.id}
                  type="button"
                  className="mk-product-card mk-product-card-btn"
                  onClick={() => onOpenProduct(p.id)}
                  aria-label={t('actions.view_product', { name })}
                >
                  <div className="mk-product-img" style={{ background: gradientFor(p.slug) }}>
                    <span aria-hidden="true">{productGlyph(catSlug(p.category_id))}</span>
                    {p.featured && (
                      <span className="mk-price-tag">⭐ {t('badges.featured')}</span>
                    )}
                  </div>
                  <div className="mk-product-body">
                    <div className="mk-product-title">{name}</div>
                    <div className="mk-product-meta">
                      <span className="mk-product-price">
                        {formatPrice(p.price_discounted ?? p.price_uzs, locale)} {t('currency')}
                      </span>
                      {hasRating(p.rating) ? (
                        <span className="mk-product-rating">
                          <Star size={13} fill="#f59e0b" aria-hidden="true" /> {p.rating!.toFixed(1)}
                        </span>
                      ) : (
                        <span className="mk-no-reviews">{t('no_reviews_short')}</span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Trust Badges */}
      <section
        aria-label={t('trust.heading')}
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}
      >
        {[
          { emoji: '✅', title: t('trust.verified_title'), desc: t('trust.verified_desc') },
          { emoji: '🔄', title: t('trust.return_title'), desc: t('trust.return_desc') },
          { emoji: '🚚', title: t('trust.delivery_title'), desc: t('trust.delivery_desc') },
          { emoji: '💬', title: t('trust.advice_title'), desc: t('trust.advice_desc') },
        ].map((b) => (
          <div
            key={b.title}
            style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }} aria-hidden="true">
              {b.emoji}
            </div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.2rem' }}>{b.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.desc}</div>
          </div>
        ))}
      </section>
    </div>
  );
}
