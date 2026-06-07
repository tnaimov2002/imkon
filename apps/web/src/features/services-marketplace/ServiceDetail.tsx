import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, ShoppingCart, Star, CheckCircle2 } from 'lucide-react';
import { Dialog, Tabs } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  fetchListing,
  fetchProvider,
  fetchReviews,
  placeOrder,
  pickLocale,
  type ServiceListing,
  type ServiceProvider,
  type ServiceReview,
} from './servicesMarketplaceApi';
import { formatRating, formatUzs } from './format';

interface Props {
  listingId: string | null;
  onBack: () => void;
  onGoOrders: () => void;
}

interface PendingTier {
  label: string;
  price: number;
}

export function ServiceDetail({ listingId, onBack, onGoOrders }: Props) {
  const { t, i18n } = useTranslation('services-marketplace');
  const lang = i18n.language;
  const { user } = useAuth();

  const [listing, setListing] = useState<ServiceListing | null>(null);
  const [provider, setProvider] = useState<ServiceProvider | null>(null);
  const [reviews, setReviews] = useState<ServiceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [confirmTier, setConfirmTier] = useState<PendingTier | null>(null);
  const [placing, setPlacing] = useState(false);

  const load = useCallback(async () => {
    if (!listingId) {
      setError(t('detail.missingId'));
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const row = await fetchListing(listingId);
      if (!row) {
        setError(t('detail.notFound'));
        setListing(null);
        return;
      }
      setListing(row);
      const [prov, revs] = await Promise.all([
        row.seller_id ? fetchProvider(row.seller_id) : Promise.resolve(null),
        fetchReviews(row.id),
      ]);
      setProvider(prov);
      setReviews(revs);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('errors.generic'));
    } finally {
      setLoading(false);
    }
  }, [listingId, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const requestOrder = useCallback(
    (tier: PendingTier) => {
      if (!user) {
        toast.error(t('order.signInRequired'));
        return;
      }
      setConfirmTier(tier);
    },
    [user, t],
  );

  const confirmOrder = useCallback(async () => {
    if (!user || !listing || !confirmTier) return;
    setPlacing(true);
    try {
      await placeOrder(user.id, {
        listing_id: listing.id,
        seller_id: listing.seller_id ?? null,
        title: `${pickLocale(listing.name, lang)} — ${confirmTier.label}`,
        tier: confirmTier.label,
        unit_price_uzs: confirmTier.price,
        quantity: 1,
      });
      setConfirmTier(null);
      toast.success(t('order.successToast'));
      onGoOrders();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('order.errorToast'));
    } finally {
      setPlacing(false);
    }
  }, [user, listing, confirmTier, lang, t, onGoOrders]);

  if (loading) {
    return (
      <div>
        <button className="mkt-back" type="button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
        </button>
        <div className="mkt-skeleton" style={{ height: 170, marginBottom: '1rem' }} aria-hidden="true" />
        <div className="mkt-skeleton" style={{ height: 220 }} aria-hidden="true" />
        <span className="mkt-sr-only" role="status">{t('detail.loading')}</span>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div>
        <button className="mkt-back" type="button" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
        </button>
        <div className="mkt-error" role="alert">
          <p className="mkt-error-msg">{error ?? t('detail.notFound')}</p>
          {listingId && (
            <button className="mkt-btn mkt-btn-primary" type="button" onClick={() => void load()}>
              {t('actions.retry')}
            </button>
          )}
        </div>
      </div>
    );
  }

  const title = pickLocale(listing.name, lang);
  const description = pickLocale(listing.description, lang);
  const basePrice = listing.price_uzs ?? 0;

  // Pricing tiers are derived from the real base price (no hardcoded packages).
  const tiers: PendingTier[] = [
    { label: t('detail.tierBasic'), price: basePrice },
    { label: t('detail.tierStandard'), price: Math.round(basePrice * 1.8) },
    { label: t('detail.tierPremium'), price: Math.round(basePrice * 3) },
  ];

  const tabs = [
    {
      id: 'overview',
      label: t('detail.tabOverview'),
      content: (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>
            {t('detail.descriptionHeading')}
          </h3>
          {description ? (
            <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.6 }}>{description}</p>
          ) : (
            <p className="mkt-empty-sub">{t('detail.noDescription')}</p>
          )}
          {provider?.specialties && provider.specialties.length > 0 && (
            <div className="mkt-specialties">
              {provider.specialties.map((s) => (
                <span key={s} className="mkt-badge mkt-badge-green">{s}</span>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'pricing',
      label: t('detail.tabPricing'),
      content: (
        <div className="mkt-grid mkt-grid-tiers">
          {tiers.map((p) => (
            <div key={p.label} className="mkt-tier">
              <div className="mkt-tier-name">{p.label}</div>
              <div className="mkt-tier-price">
                {formatUzs(p.price, lang)} {t('common.uzs')}
              </div>
              <button
                className="mkt-btn mkt-btn-primary"
                type="button"
                onClick={() => requestOrder(p)}
                disabled={!listing.in_stock}
              >
                {t('detail.selectTier')}
              </button>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: 'reviews',
      label: t('detail.tabReviews'),
      content:
        reviews.length > 0 ? (
          <div>
            {reviews.map((r) => (
              <div key={r.id} className="mkt-panel-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                    {r.title ?? t('detail.reviewAnon')}
                  </span>
                  {r.verified_purchase && (
                    <span className="mkt-badge mkt-badge-green">{t('detail.verified')}</span>
                  )}
                </div>
                <div style={{ color: '#f59e0b', fontSize: '0.8rem' }} aria-label={t('detail.ratingAria', { rating: r.rating ?? 0 })}>
                  {'★'.repeat(Math.max(0, Math.min(5, r.rating ?? 0)))}
                  {'☆'.repeat(Math.max(0, 5 - (r.rating ?? 0)))}
                </div>
                {r.body && <p style={{ fontSize: '0.82rem', color: '#374151' }}>{r.body}</p>}
              </div>
            ))}
          </div>
        ) : (
          <div className="mkt-empty">
            <div className="mkt-empty-emoji" aria-hidden="true">💬</div>
            <div className="mkt-empty-sub">{t('detail.noReviews')}</div>
          </div>
        ),
    },
  ];

  return (
    <div>
      <button className="mkt-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>

      <div className="mkt-detail-hero">
        <div className="mkt-detail-headrow">
          <div className="mkt-detail-avatar" aria-hidden="true">🛠️</div>
          <div>
            <div className="mkt-detail-name">{title}</div>
            <div className="mkt-detail-provider">
              {provider?.business_name ?? t('common.providerUnknown')}
              {provider?.verified && <> · {t('detail.verifiedProvider')}</>}
            </div>
          </div>
        </div>
        <div className="mkt-detail-stats">
          <span>
            <Star size={14} aria-hidden="true" style={{ verticalAlign: '-2px' }} /> {formatRating(listing.rating)}{' '}
            ({t('common.reviewsShort', { count: listing.review_count ?? 0 })})
          </span>
          {listing.warranty_months != null && listing.warranty_months > 0 && (
            <span>🛡 {t('detail.warranty', { count: listing.warranty_months })}</span>
          )}
          <span>{listing.in_stock ? t('common.available') : t('common.unavailable')}</span>
        </div>
        <button
          className="mkt-btn"
          type="button"
          style={{ background: 'white', color: 'var(--mkt-700)' }}
          onClick={() => requestOrder({ label: t('detail.tierBasic'), price: basePrice })}
          disabled={!listing.in_stock}
        >
          <ShoppingCart size={16} aria-hidden="true" /> {t('detail.placeOrder')} — {formatUzs(basePrice, lang)}{' '}
          {t('common.uzs')}
        </button>
      </div>

      <Tabs items={tabs} ariaLabel={t('detail.tabsLabel')} defaultTab="overview" />

      {/* Order confirmation dialog */}
      <Dialog
        isOpen={confirmTier !== null}
        onClose={() => !placing && setConfirmTier(null)}
        title={t('order.confirmTitle')}
        description={t('order.confirmDescription')}
        size="md"
      >
        {confirmTier && (
          <div>
            <div className="mkt-panel-card">
              <div className="mkt-card-title">{title}</div>
              <div className="mkt-card-provider">{confirmTier.label}</div>
              <div className="mkt-tier-price">
                {formatUzs(confirmTier.price, lang)} {t('common.uzs')}
              </div>
            </div>
            <div className="mkt-notice mkt-notice-warn" role="note">
              <div className="mkt-notice-title">⏳ {t('order.paymentPendingTitle')}</div>
              {t('order.paymentPendingBody')}
            </div>
            <div className="mkt-wizard-actions">
              <button
                className="mkt-btn mkt-btn-primary"
                type="button"
                onClick={() => void confirmOrder()}
                disabled={placing}
              >
                <CheckCircle2 size={16} aria-hidden="true" />
                {placing ? t('order.placing') : t('order.confirmCta')}
              </button>
              <button
                className="mkt-btn mkt-btn-outline"
                type="button"
                onClick={() => setConfirmTier(null)}
                disabled={placing}
              >
                {t('actions.cancel')}
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
