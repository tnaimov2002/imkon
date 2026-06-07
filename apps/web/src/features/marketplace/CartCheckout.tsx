/**
 * CartCheckout — Cart view, quantity controls, honest checkout.
 *
 * Checkout inserts an order into mk_orders with status 'pending' and shows an
 * explicit "payment integration pending" note. Payment is NEVER faked.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Trash2, Minus, Plus, ShoppingBag, Info, Loader2, Package } from 'lucide-react';
import { Dialog } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import * as api from './marketplaceApi';
import type { Product, Order } from './marketplaceApi';
import { localeFor, formatPrice, formatDate } from './format';
import { useMarketplace } from './useMarketplace';
import { MarketEmpty } from './MarketState';

interface Props {
  onBack: () => void;
  onGoCatalog: () => void;
}

const FREE_DELIVERY_THRESHOLD = 500_000;

export function CartCheckout({ onBack, onGoCatalog }: Props) {
  const { t, i18n } = useTranslation('marketplace');
  const locale = localeFor(i18n.language);
  const { user } = useAuth();
  const { cart, cartLoading, setQuantity, removeFromCart, refresh } = useMarketplace();

  const [products, setProducts] = useState<Record<string, Product>>({});
  const [orders, setOrders] = useState<Order[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    try {
      const [all, myOrders] = await Promise.all([
        api.listProducts({}),
        user?.id ? api.listOrders(user.id) : Promise.resolve([] as Order[]),
      ]);
      const map: Record<string, Product> = {};
      for (const p of all) map[p.id] = p;
      setProducts(map);
      setOrders(myOrders);
    } catch {
      toast.error(t('errors.cart_load'));
    } finally {
      setProductsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const lines = cart
    .map((item) => {
      const product = products[item.product_id];
      if (!product) return null;
      const unit = product.price_discounted ?? product.price_uzs;
      return { item, product, unit, subtotal: unit * item.quantity };
    })
    .filter((l): l is NonNullable<typeof l> => l !== null);

  const total = lines.reduce((sum, l) => sum + l.subtotal, 0);
  const freeDelivery = total >= FREE_DELIVERY_THRESHOLD;

  const handleCheckout = async () => {
    if (!user?.id) {
      toast.error(t('errors.sign_in_required'));
      return;
    }
    if (lines.length === 0) return;
    setPlacing(true);
    try {
      const order = await api.createOrder({
        userId: user.id,
        totalUzs: total,
        items: lines.map((l) => ({
          product_id: l.product.id,
          name: l.product.name,
          quantity: l.item.quantity,
          price_uzs: l.unit,
        })),
      });
      await api.clearCart(user.id);
      await refresh();
      setOrders((prev) => [order, ...prev]);
      toast.success(t('checkout.order_created'));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('errors.checkout'));
    } finally {
      setPlacing(false);
    }
  };

  const doRemove = async () => {
    if (!confirmRemove) return;
    const id = confirmRemove;
    setConfirmRemove(null);
    await removeFromCart(id);
  };

  const removingProduct = confirmRemove ? products[confirmRemove] : null;
  const removingName = removingProduct ? api.localize(removingProduct.name, i18n.language) : '';

  return (
    <div>
      <button type="button" className="mk-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '1rem' }}>
        🧺 {t('cart.title')}
      </h1>

      {cartLoading || productsLoading ? (
        <div role="status" aria-live="polite">
          <span className="mk-sr-only">{t('cart.loading')}</span>
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="mk-cart-line mk-skel-card">
              <div className="mk-skel mk-skel-thumb" />
              <div style={{ flex: 1 }}>
                <div className="mk-skel mk-skel-line" style={{ width: '60%' }} />
                <div className="mk-skel mk-skel-line" style={{ width: '30%' }} />
              </div>
            </div>
          ))}
        </div>
      ) : lines.length === 0 ? (
        <MarketEmpty
          title={t('cart.empty_title')}
          message={t('cart.empty_msg')}
          action={{ label: t('actions.catalog'), onClick: onGoCatalog }}
        />
      ) : (
        <>
          <ul className="mk-cart-list">
            {lines.map((l) => {
              const name = api.localize(l.product.name, i18n.language);
              return (
                <li key={l.product.id} className="mk-cart-line">
                  <div className="mk-cart-thumb" aria-hidden="true">
                    <Package size={20} />
                  </div>
                  <div className="mk-cart-line-info">
                    <div className="mk-cart-line-name">{name}</div>
                    <div className="mk-cart-line-price">
                      {formatPrice(l.unit, locale)} {t('currency')}
                    </div>
                  </div>
                  <div className="mk-qty" role="group" aria-label={t('cart.quantity_for', { name })}>
                    <button
                      type="button"
                      className="mk-qty-btn"
                      aria-label={t('cart.decrease')}
                      disabled={l.item.quantity <= 1}
                      onClick={() => void setQuantity(l.product.id, l.item.quantity - 1)}
                    >
                      <Minus size={14} aria-hidden="true" />
                    </button>
                    <span className="mk-qty-value" aria-live="polite">
                      {l.item.quantity}
                    </span>
                    <button
                      type="button"
                      className="mk-qty-btn"
                      aria-label={t('cart.increase')}
                      onClick={() => void setQuantity(l.product.id, l.item.quantity + 1)}
                    >
                      <Plus size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mk-cart-subtotal">
                    {formatPrice(l.subtotal, locale)} {t('currency')}
                  </div>
                  <button
                    type="button"
                    className="mk-btn mk-btn-outline mk-btn-icon"
                    aria-label={t('cart.remove_item', { name })}
                    onClick={() => setConfirmRemove(l.product.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Summary */}
          <div className="mk-cart-summary">
            <div className="mk-cart-summary-row">
              <span>{t('cart.subtotal')}</span>
              <strong>
                {formatPrice(total, locale)} {t('currency')}
              </strong>
            </div>
            <div className="mk-cart-summary-row mk-cart-delivery">
              <span>{t('cart.delivery')}</span>
              <span>{freeDelivery ? t('cart.free_delivery') : t('cart.delivery_calculated')}</span>
            </div>

            {/* Honest payment status — never faked */}
            <div className="mk-payment-note" role="note">
              <Info size={16} aria-hidden="true" />
              <span>{t('checkout.payment_pending')}</span>
            </div>

            <button
              type="button"
              className="mk-btn mk-btn-primary mk-btn-block"
              onClick={() => void handleCheckout()}
              disabled={placing || !user}
            >
              {placing ? <Loader2 size={16} className="mk-spin" aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
              {t('checkout.place_order')}
            </button>
            {!user && <p className="mk-error" role="alert">{t('errors.sign_in_required')}</p>}
          </div>
        </>
      )}

      {/* Order history */}
      {orders.length > 0 && (
        <section className="mk-section" aria-labelledby="mk-orders-heading" style={{ marginTop: '2rem' }}>
          <h2 className="mk-section-title" id="mk-orders-heading" style={{ marginBottom: '0.75rem' }}>
            📦 {t('orders.heading')}
          </h2>
          <ul className="mk-order-list">
            {orders.map((o) => (
              <li key={o.id} className="mk-order-item">
                <div className="mk-order-head">
                  <span className="mk-order-id">#{o.id.slice(0, 8)}</span>
                  <span className="mk-order-date">{formatDate(o.created_at, locale)}</span>
                </div>
                <div className="mk-order-body">
                  <span className="mk-badge mk-badge-amber">{t(`orders.status.${o.status}`, { defaultValue: o.status })}</span>
                  <span className="mk-order-total">
                    {formatPrice(o.total_uzs, locale)} {t('currency')}
                  </span>
                </div>
                <div className="mk-order-items">
                  {t('orders.item_count', { count: Array.isArray(o.items) ? o.items.length : 0 })}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Remove confirmation */}
      <Dialog
        isOpen={confirmRemove !== null}
        onClose={() => setConfirmRemove(null)}
        title={t('cart.remove_confirm_title')}
        description={t('cart.remove_confirm_msg', { name: removingName })}
        size="sm"
      >
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
          <button type="button" className="mk-btn mk-btn-outline" onClick={() => setConfirmRemove(null)}>
            {t('cancel')}
          </button>
          <button type="button" className="mk-btn mk-btn-danger" onClick={() => void doRemove()}>
            <Trash2 size={14} aria-hidden="true" /> {t('cart.remove')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
