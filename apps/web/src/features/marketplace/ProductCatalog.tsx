/**
 * ProductCatalog — Full adaptive-equipment catalog backed by mk_products /
 * mk_categories. Supports category filter, client-side search, add-to-cart and
 * wishlist toggle with optimistic state, and navigation to product detail.
 */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, Star, ShoppingCart, Heart, Check } from 'lucide-react';
import * as api from './marketplaceApi';
import type { Category, Product } from './marketplaceApi';
import { localeFor, formatPrice, hasRating, productGlyph, gradientFor } from './format';
import { useMarketplace } from './useMarketplace';
import { ProductSkeletonGrid, MarketError, MarketEmpty } from './MarketState';
import { CartBadge } from './CartBadge';

interface Props {
  initialCategoryId?: string | undefined;
  onBack: () => void;
  onGoCart: () => void;
  onOpenProduct: (productId: string) => void;
}

export function ProductCatalog({ initialCategoryId, onBack, onGoCart, onOpenProduct }: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const locale = localeFor(i18n.language);
  const { addToCart, toggleWishlist, isInWishlist, cartQuantity } = useMarketplace();

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeCat, setActiveCat] = useState<string>(initialCategoryId ?? 'all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [cats, prods] = await Promise.all([api.listCategories(), api.listProducts({})]);
      setCategories(cats);
      setProducts(prods);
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
    (categoryId: string | null): string | null =>
      categoryId ? categories.find((c) => c.id === categoryId)?.slug ?? null : null,
    [categories],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCat !== 'all' && p.category_id !== activeCat) return false;
      if (q) {
        const name = api.localize(p.name, i18n.language).toLowerCase();
        const desc = api.localize(p.description, i18n.language).toLowerCase();
        if (!name.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeCat, search, i18n.language]);

  return (
    <div>
      <div className="mk-toolbar">
        <button type="button" className="mk-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
        </button>
        <CartBadge onClick={onGoCart} />
      </div>

      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🛒 {t('catalog.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        {t('catalog.subtitle', { count: products.length })}
      </p>

      <div className="mk-search">
        <Search size={16} className="mk-search-icon" aria-hidden="true" />
        <input
          type="search"
          placeholder={t('catalog.search_placeholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label={t('catalog.search_label')}
        />
      </div>

      {/* Category filter */}
      <div
        className="mk-filters"
        style={{ marginBottom: '1.5rem' }}
        role="group"
        aria-label={t('categories')}
      >
        <button
          type="button"
          className={`mk-filter-chip ${activeCat === 'all' ? 'active' : ''}`}
          aria-pressed={activeCat === 'all'}
          onClick={() => setActiveCat('all')}
        >
          {t('catalog.all')}
        </button>
        {categories.map((c) => {
          const name = api.localize(c.name, i18n.language);
          return (
            <button
              key={c.id}
              type="button"
              className={`mk-filter-chip ${activeCat === c.id ? 'active' : ''}`}
              aria-pressed={activeCat === c.id}
              onClick={() => setActiveCat(c.id)}
            >
              {c.emoji ? `${c.emoji} ` : ''}
              {name}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {loading ? (
          <ProductSkeletonGrid count={8} />
        ) : error ? (
          <MarketError
            title={t('errors.load_title')}
            message={t('errors.products')}
            retryLabel={t('retry')}
            onRetry={load}
          />
        ) : filtered.length === 0 ? (
          <MarketEmpty
            title={t('empty.no_match_title')}
            message={t('empty.no_match_msg')}
            {...(search || activeCat !== 'all'
              ? {
                  action: {
                    label: t('empty.clear_filters'),
                    onClick: () => {
                      setSearch('');
                      setActiveCat('all');
                    },
                  },
                }
              : {})}
          />
        ) : (
          <div className="mk-product-grid">
            {filtered.map((p) => {
              const name = api.localize(p.name, i18n.language);
              const inWishlist = isInWishlist(p.id);
              const inCart = cartQuantity(p.id);
              const price = p.price_discounted ?? p.price_uzs;
              const catName =
                api.localize(categories.find((c) => c.id === p.category_id)?.name, i18n.language) || null;
              return (
                <article key={p.id} className="mk-product-card">
                  <button
                    type="button"
                    className="mk-product-clickable"
                    onClick={() => onOpenProduct(p.id)}
                    aria-label={t('actions.view_product', { name })}
                  >
                    <div className="mk-product-img" style={{ background: gradientFor(p.slug) }}>
                      <span aria-hidden="true">{productGlyph(catSlug(p.category_id))}</span>
                      {p.in_stock === false && <span className="mk-price-tag">{t('badges.out_of_stock')}</span>}
                      {p.featured && p.in_stock !== false && (
                        <span className="mk-price-tag">⭐ {t('badges.featured')}</span>
                      )}
                    </div>
                    <div className="mk-product-body">
                      <div className="mk-product-title">{name}</div>
                      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                        {catName && <span className="mk-badge mk-badge-amber">{catName}</span>}
                        {p.in_stock === false ? (
                          <span className="mk-badge mk-badge-rose">✗ {t('stock.out')}</span>
                        ) : (
                          <span className="mk-badge mk-badge-green">✓ {t('stock.in')}</span>
                        )}
                        {p.medical_grade && <span className="mk-badge mk-badge-blue">🏥 {t('badges.medical')}</span>}
                      </div>
                      <div className="mk-product-meta">
                        <span className="mk-product-price">
                          {formatPrice(price, locale)} {t('currency')}
                        </span>
                        {hasRating(p.rating) ? (
                          <span className="mk-product-rating">
                            <Star size={13} fill="#f59e0b" aria-hidden="true" /> {p.rating!.toFixed(1)}
                            {typeof p.review_count === 'number' && p.review_count > 0 && (
                              <span className="mk-review-count"> ({p.review_count})</span>
                            )}
                          </span>
                        ) : (
                          <span className="mk-no-reviews">{t('no_reviews_short')}</span>
                        )}
                      </div>
                    </div>
                  </button>

                  {p.in_stock !== false && (
                    <div className="mk-product-actions">
                      <button
                        type="button"
                        className="mk-btn mk-btn-primary mk-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => void addToCart(p.id)}
                      >
                        {inCart > 0 ? (
                          <>
                            <Check size={14} aria-hidden="true" /> {t('actions.in_cart', { count: inCart })}
                          </>
                        ) : (
                          <>
                            <ShoppingCart size={14} aria-hidden="true" /> {t('actions.add_to_cart')}
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        className="mk-btn mk-btn-outline mk-btn-icon"
                        aria-pressed={inWishlist}
                        aria-label={inWishlist ? t('actions.remove_wishlist', { name }) : t('actions.add_wishlist', { name })}
                        onClick={() => void toggleWishlist(p.id)}
                      >
                        <Heart size={14} fill={inWishlist ? '#f43f5e' : 'none'} color={inWishlist ? '#f43f5e' : 'currentColor'} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
