/**
 * ProductDetail — Localized product page with specs, seller info, cart/wishlist
 * actions, real reviews (shown only when present) and a review submission form.
 */
import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Star, ShoppingCart, Heart, Check, ShieldCheck, Package, Loader2 } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './marketplaceApi';
import type { Product, Seller, Review, Category } from './marketplaceApi';
import { localeFor, formatPrice, formatDate, hasRating, productGlyph, gradientFor } from './format';
import { useMarketplace } from './useMarketplace';
import { CartBadge } from './CartBadge';
import { MarketError } from './MarketState';

interface Props {
  productId: string;
  onBack: () => void;
  onGoCart: () => void;
}

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional(),
  body: z.string().max(2000).optional(),
});
type ReviewForm = z.infer<typeof reviewSchema>;

export function ProductDetail({ productId, onBack, onGoCart }: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const locale = localeFor(i18n.language);
  const { user } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, cartQuantity } = useMarketplace();

  const [product, setProduct] = useState<Product | null>(null);
  const [seller, setSeller] = useState<Seller | null>(null);
  const [category, setCategory] = useState<Category | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, errors },
  } = useForm<ReviewForm>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 5 },
  });

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [p, revs, cats] = await Promise.all([
        api.getProduct(productId),
        api.listReviews(productId),
        api.listCategories(),
      ]);
      setProduct(p);
      setReviews(revs);
      setCategory(p?.category_id ? cats.find((c) => c.id === p.category_id) ?? null : null);
      if (p?.seller_id) {
        const s = await api.getSeller(p.seller_id);
        setSeller(s);
      } else {
        setSeller(null);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void load();
  }, [load]);

  const onSubmitReview = async (values: ReviewForm) => {
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    try {
      const review = await api.createReview({
        userId: user.id,
        productId,
        rating: values.rating,
        title: values.title?.trim() || undefined,
        body: values.body?.trim() || undefined,
      });
      setReviews((prev) => [review, ...prev]);
      reset({ rating: 5, title: '', body: '' });
      toast.success(t('reviews.submitted'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('errors.review'));
    }
  };

  if (loading) {
    return (
      <div>
        <button type="button" className="mk-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
        </button>
        <div role="status" aria-live="polite" className="mk-detail-skel">
          <span className="mk-sr-only">{t('detail.loading')}</span>
          <div className="mk-skel mk-skel-hero" />
          <div className="mk-skel mk-skel-line" style={{ width: '60%' }} />
          <div className="mk-skel mk-skel-line" style={{ width: '40%' }} />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div>
        <button type="button" className="mk-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
        </button>
        <MarketError
          title={t('errors.load_title')}
          message={t('errors.product_detail')}
          retryLabel={t('retry')}
          onRetry={load}
        />
      </div>
    );
  }

  const name = api.localize(product.name, i18n.language);
  const description = api.localize(product.description, i18n.language);
  const price = product.price_discounted ?? product.price_uzs;
  const hasDiscount = product.price_discounted != null && product.price_discounted < product.price_uzs;
  const inWishlist = isInWishlist(product.id);
  const inCart = cartQuantity(product.id);
  const catName = api.localize(category?.name, i18n.language);
  const specs = product.specifications && typeof product.specifications === 'object'
    ? Object.entries(product.specifications)
    : [];

  return (
    <div>
      <div className="mk-toolbar">
        <button type="button" className="mk-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
        </button>
        <CartBadge onClick={onGoCart} />
      </div>

      <article className="mk-detail">
        <div className="mk-detail-media" style={{ background: gradientFor(product.slug) }}>
          <span aria-hidden="true" className="mk-detail-glyph">
            {productGlyph(category?.slug)}
          </span>
          {product.in_stock === false && <span className="mk-price-tag">{t('badges.out_of_stock')}</span>}
        </div>

        <div className="mk-detail-info">
          {catName && <span className="mk-badge mk-badge-amber">{catName}</span>}
          <h1 className="mk-detail-title">{name}</h1>

          <div className="mk-detail-rating-row">
            {hasRating(product.rating) ? (
              <span className="mk-product-rating">
                <Star size={16} fill="#f59e0b" aria-hidden="true" /> {product.rating!.toFixed(1)}
                <span className="mk-review-count">
                  {' '}
                  ({t('reviews.count', { count: product.review_count ?? reviews.length })})
                </span>
              </span>
            ) : (
              <span className="mk-no-reviews">{t('no_reviews')}</span>
            )}
          </div>

          <div className="mk-detail-price">
            {formatPrice(price, locale)} {t('currency')}
            {hasDiscount && (
              <span className="mk-detail-price-old">
                {formatPrice(product.price_uzs, locale)} {t('currency')}
              </span>
            )}
          </div>

          {description && <p className="mk-detail-desc">{description}</p>}

          <div className="mk-detail-badges">
            {product.in_stock === false ? (
              <span className="mk-badge mk-badge-rose">✗ {t('stock.out')}</span>
            ) : (
              <span className="mk-badge mk-badge-green">✓ {t('stock.in')}{typeof product.stock_count === 'number' ? ` (${product.stock_count})` : ''}</span>
            )}
            {product.medical_grade && <span className="mk-badge mk-badge-blue">🏥 {t('badges.medical')}</span>}
            {product.requires_prescription && <span className="mk-badge mk-badge-amber">📋 {t('badges.prescription')}</span>}
            {typeof product.warranty_months === 'number' && product.warranty_months > 0 && (
              <span className="mk-badge mk-badge-blue">🛡️ {t('badges.warranty', { count: product.warranty_months })}</span>
            )}
          </div>

          {product.in_stock !== false && (
            <div className="mk-detail-actions">
              <button type="button" className="mk-btn mk-btn-primary" style={{ flex: 1 }} onClick={() => void addToCart(product.id)}>
                {inCart > 0 ? (
                  <>
                    <Check size={16} aria-hidden="true" /> {t('actions.in_cart', { count: inCart })}
                  </>
                ) : (
                  <>
                    <ShoppingCart size={16} aria-hidden="true" /> {t('actions.add_to_cart')}
                  </>
                )}
              </button>
              <button
                type="button"
                className="mk-btn mk-btn-outline mk-btn-icon"
                aria-pressed={inWishlist}
                aria-label={inWishlist ? t('actions.remove_wishlist', { name }) : t('actions.add_wishlist', { name })}
                onClick={() => void toggleWishlist(product.id)}
              >
                <Heart size={16} fill={inWishlist ? '#f43f5e' : 'none'} color={inWishlist ? '#f43f5e' : 'currentColor'} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </article>

      {/* Specifications */}
      {specs.length > 0 && (
        <section className="mk-section" aria-labelledby="mk-spec-heading">
          <h2 className="mk-section-title" id="mk-spec-heading" style={{ marginBottom: '0.75rem' }}>
            🔧 {t('detail.specs')}
          </h2>
          <dl className="mk-spec-list">
            {specs.map(([key, value]) => (
              <div key={key} className="mk-spec-row">
                <dt className="mk-spec-key">{key}</dt>
                <dd className="mk-spec-val">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* Seller */}
      {seller && (
        <section className="mk-section" aria-labelledby="mk-seller-heading">
          <h2 className="mk-section-title" id="mk-seller-heading" style={{ marginBottom: '0.75rem' }}>
            🏪 {t('detail.seller')}
          </h2>
          <div className="mk-seller-card">
            <div className="mk-seller-avatar" aria-hidden="true">
              {seller.business_name.slice(0, 2).toUpperCase()}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="mk-seller-name">{seller.business_name}</div>
                {seller.verified && <ShieldCheck size={14} style={{ color: '#059669' }} aria-label={t('seller.verified')} />}
              </div>
              {seller.location && <div className="mk-seller-type">{seller.location}</div>}
              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#6b7280', marginTop: '0.4rem' }}>
                {typeof seller.product_count === 'number' && (
                  <span>
                    <Package size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" />{' '}
                    {t('product_count', { count: seller.product_count })}
                  </span>
                )}
                {seller.delivery_available && <span className="mk-badge mk-badge-green">🚚 {t('seller.delivery')}</span>}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Reviews */}
      <section className="mk-section" aria-labelledby="mk-reviews-heading">
        <h2 className="mk-section-title" id="mk-reviews-heading" style={{ marginBottom: '0.75rem' }}>
          ⭐ {t('reviews.heading')}
        </h2>
        {reviews.length === 0 ? (
          <p className="mk-no-reviews">{t('reviews.empty')}</p>
        ) : (
          <ul className="mk-review-list">
            {reviews.map((r) => (
              <li key={r.id} className="mk-review-item">
                <div className="mk-review-head">
                  <span className="mk-product-rating" aria-label={t('reviews.rating_value', { rating: r.rating })}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={13} fill={i < r.rating ? '#f59e0b' : 'none'} color="#f59e0b" aria-hidden="true" />
                    ))}
                  </span>
                  <span className="mk-review-date">{formatDate(r.created_at, locale)}</span>
                </div>
                {r.title && <div className="mk-review-title">{r.title}</div>}
                {r.body && <p className="mk-review-body">{r.body}</p>}
              </li>
            ))}
          </ul>
        )}

        {/* Review form */}
        {user ? (
          <form className="mk-review-form" onSubmit={handleSubmit(onSubmitReview)} noValidate>
            <h3 className="mk-review-form-title">{t('reviews.write')}</h3>
            <div className="mk-field">
              <label htmlFor="mk-review-rating" className="mk-label">
                {t('reviews.rating_label')} <span aria-hidden="true">*</span>
              </label>
              <select id="mk-review-rating" className="mk-input" aria-required="true" {...register('rating', { valueAsNumber: true })}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {t('reviews.stars', { count: n })}
                  </option>
                ))}
              </select>
              {errors.rating && (
                <p className="mk-error" role="alert">
                  {t('reviews.rating_required')}
                </p>
              )}
            </div>
            <div className="mk-field">
              <label htmlFor="mk-review-title" className="mk-label">
                {t('reviews.title_label')}
              </label>
              <input id="mk-review-title" className="mk-input" type="text" {...register('title')} />
            </div>
            <div className="mk-field">
              <label htmlFor="mk-review-body" className="mk-label">
                {t('reviews.body_label')}
              </label>
              <textarea id="mk-review-body" className="mk-input" rows={3} {...register('body')} />
            </div>
            <button type="submit" className="mk-btn mk-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 size={16} className="mk-spin" aria-hidden="true" /> : <Star size={16} aria-hidden="true" />}
              {t('reviews.submit')}
            </button>
          </form>
        ) : (
          <p className="mk-no-reviews">{t('reviews.sign_in_to_review')}</p>
        )}
      </section>
    </div>
  );
}
