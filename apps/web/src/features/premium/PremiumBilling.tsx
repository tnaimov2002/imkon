import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import {
  ArrowLeft, FileText, CreditCard, Accessibility, Info,
  CheckCircle2, Clock, XCircle, RotateCcw, AlertCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import { localeFor } from './premiumApi';
import type { PremiumData } from './usePremiumData';
import {
  localize, formatSom,
  fetchInvoices, cancelSubscription, applyForDiscount,
  PAYMENT_PROVIDERS, DISCOUNT_TYPES, isAnyPaymentProviderConfigured,
  type Invoice, type DiscountType, type BillingPlan,
} from './premiumApi';

interface Props {
  data: PremiumData;
  onBack: () => void;
  onGoPlans: () => void;
}

const PROVIDER_LABELS: Record<string, string> = {
  click: 'Click',
  payme: 'Payme',
  uzcard: 'Uzcard',
  humo: 'Humo',
  stripe: 'Stripe',
  paypal: 'PayPal',
};

function planById(plans: BillingPlan[], id: string | undefined): BillingPlan | undefined {
  if (!id) return undefined;
  return plans.find((p) => p.id === id);
}

export function PremiumBilling({ data, onBack, onGoPlans }: Props) {
  const { t, i18n } = useTranslation('premium');
  const lang = i18n.language;
  const locale = localeFor(lang);
  const { user } = useAuth();
  const { plans, subscription, discounts, loading: dataLoading, refetch } = data;

  /* ── Invoices (own read) ── */
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [invLoading, setInvLoading] = useState(true);
  const [invError, setInvError] = useState<string | null>(null);

  const loadInvoices = useCallback(async () => {
    if (!user?.id) {
      setInvoices([]);
      setInvLoading(false);
      return;
    }
    setInvLoading(true);
    setInvError(null);
    try {
      setInvoices(await fetchInvoices());
    } catch (err) {
      setInvError(err instanceof Error ? err.message : 'INVOICES_FAILED');
    } finally {
      setInvLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    void loadInvoices();
  }, [loadInvoices]);

  /* ── Cancel subscription ── */
  const cancelDialog = useDialog();
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = useCallback(async () => {
    if (!subscription) return;
    setCancelling(true);
    try {
      await cancelSubscription(subscription.id);
      toast.success(t('cancel.done'));
      cancelDialog.close();
      await refetch();
    } catch (err) {
      toast.error(err instanceof Error ? t('errors.cancelFailed') : t('errors.cancelFailed'));
    } finally {
      setCancelling(false);
    }
  }, [subscription, t, cancelDialog, refetch]);

  /* ── Discount application ── */
  const discountDialog = useDialog();
  const [discountType, setDiscountType] = useState<DiscountType>('pwd');
  const [evidenceNote, setEvidenceNote] = useState('');
  const [applying, setApplying] = useState(false);

  const existingFor = useCallback(
    (type: DiscountType) => discounts.find((d) => d.discount_type === type),
    [discounts],
  );

  const handleApplyDiscount = useCallback(async () => {
    if (!user?.id) {
      toast.error(t('errors.signInRequired'));
      return;
    }
    setApplying(true);
    try {
      await applyForDiscount({
        userId: user.id,
        discountType,
        evidenceNote: evidenceNote.trim() || null,
      });
      toast.success(t('discount.submitted'));
      discountDialog.close();
      setEvidenceNote('');
      await refetch();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'DISCOUNT_FAILED';
      const isDuplicate = /duplicate|unique/i.test(message);
      toast.error(isDuplicate ? t('errors.discountExists') : t('errors.discountFailed'));
    } finally {
      setApplying(false);
    }
  }, [user?.id, discountType, evidenceNote, t, discountDialog, refetch]);

  const paymentReady = isAnyPaymentProviderConfigured();
  const currentPlan = planById(plans, subscription?.plan_id);

  return (
    <div>
      <button className="prem-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>

      <h1 className="prem-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        {t('billing.title')}
      </h1>

      {/* ── Current plan ── */}
      <div className="prem-card">
        <div className="prem-card-label">{t('billing.currentPlan')}</div>
        {dataLoading ? (
          <div className="prem-skel prem-skel-line" style={{ maxWidth: 180 }} aria-hidden="true" />
        ) : subscription && currentPlan ? (
          <div className="prem-current">
            <div>
              <span className="prem-current-name">{localize(currentPlan.name, lang, currentPlan.slug)}</span>
              <div className="prem-current-meta">
                <SubscriptionStatusBadge status={subscription.status} t={t} />
                {subscription.status === 'trial' && subscription.trial_ends_at && (
                  <span className="prem-current-sub">
                    {t('billing.trialEnds', {
                      date: new Date(subscription.trial_ends_at).toLocaleDateString(locale, {
                        day: 'numeric', month: 'short', year: 'numeric',
                      }),
                    })}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="prem-btn prem-btn-outline"
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem' }}
              onClick={() => cancelDialog.open()}
            >
              {t('cancel.cta')}
            </button>
          </div>
        ) : (
          // Honest Free state — no subscription row means Free, not a fake record.
          <div className="prem-current">
            <div>
              <span className="prem-current-name" style={{ color: '#047857' }}>{t('plans.free')}</span>
              <div className="prem-current-sub">{t('billing.freeIncluded')}</div>
            </div>
            <button
              type="button"
              className="prem-btn prem-btn-primary"
              style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem' }}
              onClick={onGoPlans}
            >
              {t('billing.viewPlans')}
            </button>
          </div>
        )}
      </div>

      {/* ── Invoice history ── */}
      <div className="prem-section">
        <h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>
          <FileText size={16} aria-hidden="true" /> {t('billing.invoices')}
        </h2>
        {invLoading ? (
          <div className="prem-card" aria-busy="true" aria-live="polite">
            <span className="sr-only">{t('billing.invoicesLoading')}</span>
            <div className="prem-skel prem-skel-line" aria-hidden="true" />
            <div className="prem-skel prem-skel-line" style={{ marginTop: 8 }} aria-hidden="true" />
          </div>
        ) : invError ? (
          <div className="prem-empty" role="alert">
            <AlertCircle size={28} aria-hidden="true" />
            <div className="prem-empty-text">{t('billing.invoicesError')}</div>
            <button type="button" className="prem-btn prem-btn-outline" onClick={() => void loadInvoices()}>
              <RotateCcw size={14} aria-hidden="true" /> {t('actions.retry')}
            </button>
          </div>
        ) : invoices.length === 0 ? (
          <div className="prem-empty" role="status">
            <FileText size={28} aria-hidden="true" />
            <div className="prem-empty-text">{t('billing.noInvoices')}</div>
          </div>
        ) : (
          <ul className="prem-invoice-list">
            {invoices.map((inv) => (
              <li key={inv.id} className="prem-invoice-row">
                <div>
                  <div className="prem-invoice-amount">{formatSom(inv.amount_uzs, lang)} {t('plans.som')}</div>
                  <div className="prem-invoice-date">
                    {new Date(inv.issued_at).toLocaleDateString(locale, {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                    {inv.provider && ` · ${PROVIDER_LABELS[inv.provider] ?? inv.provider}`}
                  </div>
                </div>
                <InvoiceStatusBadge status={inv.status} t={t} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── Payment methods (honest pending configuration) ── */}
      <div className="prem-section">
        <h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>
          <CreditCard size={16} aria-hidden="true" /> {t('billing.paymentMethods')}
        </h2>
        <p className="prem-pending-note" role="note" style={{ marginBottom: '0.6rem' }}>
          <Info size={13} aria-hidden="true" /> {t('payment.pendingReason')}
        </p>
        <div className="prem-provider-grid">
          {PAYMENT_PROVIDERS.map((p) => (
            <div
              key={p}
              className="prem-provider"
              role="group"
              aria-label={t('payment.providerPending', { provider: PROVIDER_LABELS[p] ?? p })}
            >
              <span className="prem-provider-name">{PROVIDER_LABELS[p] ?? p}</span>
              <span className="prem-provider-status">{t('payment.notConfigured')}</span>
            </div>
          ))}
        </div>
        {/* paymentReady is always false today; structure ready for a real check. */}
        {paymentReady && <span className="sr-only">{t('payment.configured')}</span>}
      </div>

      {/* ── Discount applications ── */}
      <div className="prem-section">
        <h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>
          <Accessibility size={16} aria-hidden="true" /> {t('discount.title')}
        </h2>
        <div className="prem-discount-box">
          <p className="prem-discount-intro">{t('discount.intro')}</p>

          {/* Existing applications with real status */}
          {dataLoading ? (
            <div className="prem-skel prem-skel-line" aria-hidden="true" />
          ) : (
            <ul className="prem-discount-list">
              {DISCOUNT_TYPES.map((type) => {
                const existing = existingFor(type);
                return (
                  <li key={type} className="prem-discount-row">
                    <div className="prem-discount-type">{t(`discount.types.${type}`)}</div>
                    {existing ? (
                      <DiscountStatusBadge status={existing.status} t={t} />
                    ) : (
                      <span className="prem-discount-avail">{t('discount.eligible')}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          <button
            type="button"
            className="prem-btn prem-btn-outline"
            style={{ fontSize: '0.78rem', padding: '0.35rem 0.7rem', marginTop: '0.6rem' }}
            onClick={() => discountDialog.open()}
          >
            {t('discount.applyCta')}
          </button>
        </div>
      </div>

      {/* ── Cancel confirmation dialog ── */}
      <Dialog
        isOpen={cancelDialog.isOpen}
        onClose={() => cancelDialog.close()}
        title={t('cancel.confirmTitle')}
        description={t('cancel.confirmBody')}
        size="sm"
      >
        <div className="prem-dialog-actions">
          <button
            type="button"
            className="prem-btn prem-btn-outline"
            onClick={() => cancelDialog.close()}
            disabled={cancelling}
          >
            {t('cancel.keep')}
          </button>
          <button
            type="button"
            className="prem-btn prem-btn-danger"
            onClick={() => void handleCancel()}
            disabled={cancelling}
            aria-busy={cancelling || undefined}
          >
            {cancelling ? t('cancel.cancelling') : t('cancel.confirmCta')}
          </button>
        </div>
      </Dialog>

      {/* ── Discount application dialog ── */}
      <Dialog
        isOpen={discountDialog.isOpen}
        onClose={() => discountDialog.close()}
        title={t('discount.formTitle')}
        description={t('discount.formBody')}
        size="md"
      >
        <div className="prem-form">
          <label className="prem-field">
            <span className="prem-field-label">{t('discount.typeLabel')}</span>
            <select
              className="prem-input"
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as DiscountType)}
            >
              {DISCOUNT_TYPES.map((type) => {
                const existing = existingFor(type);
                return (
                  <option key={type} value={type} disabled={Boolean(existing)}>
                    {t(`discount.types.${type}`)}
                    {existing ? ` — ${t(`discount.status.${existing.status}`, { defaultValue: existing.status })}` : ''}
                  </option>
                );
              })}
            </select>
          </label>

          <label className="prem-field">
            <span className="prem-field-label">{t('discount.evidenceLabel')}</span>
            <textarea
              className="prem-input"
              rows={3}
              value={evidenceNote}
              onChange={(e) => setEvidenceNote(e.target.value)}
              placeholder={t('discount.evidencePlaceholder')}
              maxLength={1000}
            />
          </label>

          <p className="prem-pending-note" role="note">
            <Info size={13} aria-hidden="true" /> {t('discount.reviewNote')}
          </p>

          <div className="prem-dialog-actions">
            <button
              type="button"
              className="prem-btn prem-btn-outline"
              onClick={() => discountDialog.close()}
              disabled={applying}
            >
              {t('actions.cancel')}
            </button>
            <button
              type="button"
              className="prem-btn prem-btn-primary"
              onClick={() => void handleApplyDiscount()}
              disabled={applying || Boolean(existingFor(discountType))}
              aria-busy={applying || undefined}
            >
              {applying ? t('discount.submitting') : t('discount.submitCta')}
            </button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

/* ── Status badge helpers (icon + text, never color-only) ── */

interface BadgeProps {
  status: string;
  t: TFunction<'premium'>;
}

function SubscriptionStatusBadge({ status, t }: BadgeProps) {
  const map: Record<string, { icon: typeof Clock; cls: string }> = {
    trial: { icon: Clock, cls: 'prem-badge-info' },
    active: { icon: CheckCircle2, cls: 'prem-badge-ok' },
    past_due: { icon: AlertCircle, cls: 'prem-badge-warn' },
    cancelled: { icon: XCircle, cls: 'prem-badge-muted' },
    expired: { icon: XCircle, cls: 'prem-badge-muted' },
  };
  const entry = map[status] ?? { icon: Info, cls: 'prem-badge-muted' };
  const Icon = entry.icon;
  return (
    <span className={`prem-badge ${entry.cls}`}>
      <Icon size={12} aria-hidden="true" />
      {t(`billing.subStatus.${status}`, { defaultValue: status })}
    </span>
  );
}

function InvoiceStatusBadge({ status, t }: BadgeProps) {
  const map: Record<string, { icon: typeof Clock; cls: string }> = {
    paid: { icon: CheckCircle2, cls: 'prem-badge-ok' },
    pending: { icon: Clock, cls: 'prem-badge-info' },
    failed: { icon: XCircle, cls: 'prem-badge-danger' },
    refunded: { icon: RotateCcw, cls: 'prem-badge-muted' },
  };
  const entry = map[status] ?? { icon: Info, cls: 'prem-badge-muted' };
  const Icon = entry.icon;
  return (
    <span className={`prem-badge ${entry.cls}`}>
      <Icon size={12} aria-hidden="true" />
      {t(`billing.invStatus.${status}`, { defaultValue: status })}
    </span>
  );
}

function DiscountStatusBadge({ status, t }: BadgeProps) {
  const map: Record<string, { icon: typeof Clock; cls: string }> = {
    pending: { icon: Clock, cls: 'prem-badge-info' },
    approved: { icon: CheckCircle2, cls: 'prem-badge-ok' },
    rejected: { icon: XCircle, cls: 'prem-badge-danger' },
  };
  const entry = map[status] ?? { icon: Info, cls: 'prem-badge-muted' };
  const Icon = entry.icon;
  return (
    <span className={`prem-badge ${entry.cls}`}>
      <Icon size={12} aria-hidden="true" />
      {t(`discount.status.${status}`, { defaultValue: status })}
    </span>
  );
}
