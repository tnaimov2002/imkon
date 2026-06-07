import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchMyOrders, type ServiceOrder } from './servicesMarketplaceApi';
import { formatUzs, orderStatusClass } from './format';
import { formatShortDate, localeFor } from '@/features/dashboard/locale';

interface Props {
  onBack: () => void;
  onGoBrowse: (categoryId?: string | null) => void;
}

export function MarketplaceOrders({ onBack, onGoBrowse }: Props) {
  const { t, i18n } = useTranslation('services-marketplace');
  const lang = i18n.language;
  const { user } = useAuth();

  const [orders, setOrders] = useState<ServiceOrder[]>([]);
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
      setOrders(await fetchMyOrders());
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
        🛒 {t('orders.heading')}
      </h1>
    </>
  );

  const statusLabel = (status: string | null) => {
    const key = (status ?? 'pending').toLowerCase();
    return t(`orders.status.${key}`, { defaultValue: t('orders.status.pending') });
  };

  if (!user) {
    return (
      <div>
        {Header}
        <div className="mkt-empty">
          <div className="mkt-empty-emoji" aria-hidden="true">🔒</div>
          <div className="mkt-empty-sub">{t('orders.signInRequired')}</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div>
        {Header}
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="mkt-skeleton" style={{ height: 90, marginBottom: '0.6rem' }} aria-hidden="true" />
        ))}
        <span className="mkt-sr-only" role="status">{t('orders.loading')}</span>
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

  if (orders.length === 0) {
    return (
      <div>
        {Header}
        <div className="mkt-empty">
          <div className="mkt-empty-emoji" aria-hidden="true">📋</div>
          <div className="mkt-empty-title">{t('orders.emptyTitle')}</div>
          <div className="mkt-empty-sub" style={{ marginBottom: '0.75rem' }}>{t('orders.emptySub')}</div>
          <button className="mkt-btn mkt-btn-primary" type="button" onClick={() => onGoBrowse(null)}>
            {t('orders.browseCta')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {Header}
      <div role="list">
        {orders.map((o) => {
          const firstItem = Array.isArray(o.items) ? o.items[0] : undefined;
          return (
            <article key={o.id} className="mkt-order-card" role="listitem">
              <div className="mkt-order-top">
                <div>
                  <div className="mkt-order-title">
                    {firstItem?.title ?? t('orders.untitled')}
                  </div>
                  <div className="mkt-order-date">
                    {formatShortDate(o.created_at, localeFor(lang))}
                  </div>
                </div>
                <span className={`mkt-status ${orderStatusClass(o.status)}`}>
                  {statusLabel(o.status)}
                </span>
              </div>
              <div className="mkt-order-top" style={{ marginTop: '0.5rem' }}>
                <span className="mkt-order-total">{formatUzs(o.total_uzs, lang)} {t('common.uzs')}</span>
              </div>
              {o.payment_method === 'pending_provider_contact' && (
                <div className="mkt-notice mkt-notice-warn" role="note" style={{ marginTop: '0.6rem', marginBottom: 0 }}>
                  <div className="mkt-notice-title"><Clock size={14} aria-hidden="true" /> {t('orders.pendingPaymentTitle')}</div>
                  {t('orders.pendingPaymentBody')}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
