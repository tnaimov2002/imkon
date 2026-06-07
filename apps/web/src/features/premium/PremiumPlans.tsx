import { useState, useRef, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, Star, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, useDialog } from '@/components/ui/Dialog';
import { useAuth } from '@/features/auth/AuthProvider';
import type { PremiumData } from './usePremiumData';
import {
  localize,
  formatSom,
  priceFor,
  yearlySavingPercent,
  startTrial,
  isAnyPaymentProviderConfigured,
  TRIAL_DAYS,
  type BillingPlan,
  type BillingCycle,
} from './premiumApi';

interface Props {
  data: PremiumData;
  onBack: () => void;
  onGoBilling: () => void;
}

const CYCLES: readonly BillingCycle[] = ['monthly', 'yearly'] as const;

export function PremiumPlans({ data, onBack, onGoBilling }: Props) {
  const { t, i18n } = useTranslation('premium');
  const lang = i18n.language;
  const { user } = useAuth();
  const { plans, subscription, loading, refetch } = data;

  const [cycle, setCycle] = useState<BillingCycle>('monthly');
  const [pendingPlan, setPendingPlan] = useState<BillingPlan | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const confirm = useDialog();

  const paymentReady = isAnyPaymentProviderConfigured();
  const cycleRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Roving-focus keyboard handling for the radiogroup billing toggle.
  const onCycleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      const next = (index + dir + CYCLES.length) % CYCLES.length;
      const nextCycle = CYCLES[next]!;
      setCycle(nextCycle);
      cycleRefs.current[next]?.focus();
    },
    [],
  );

  const requestTrial = useCallback(
    (plan: BillingPlan) => {
      setPendingPlan(plan);
      confirm.open();
    },
    [confirm],
  );

  const handleConfirmTrial = useCallback(async () => {
    if (!pendingPlan) return;
    if (!user?.id) {
      toast.error(t('errors.signInRequired'));
      return;
    }
    setSubmitting(true);
    try {
      await startTrial({ userId: user.id, planId: pendingPlan.id, billingCycle: cycle });
      toast.success(t('trial.started', { plan: localize(pendingPlan.name, lang) }));
      confirm.close();
      setPendingPlan(null);
      await refetch();
      onGoBilling();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'TRIAL_FAILED';
      // The partial unique index rejects a second live subscription.
      const isDuplicate = /duplicate|unique|one_live/i.test(message);
      toast.error(isDuplicate ? t('errors.alreadySubscribed') : t('errors.trialFailed'));
    } finally {
      setSubmitting(false);
    }
  }, [pendingPlan, user?.id, cycle, lang, t, confirm, refetch, onGoBilling]);

  return (
    <div>
      <button className="prem-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>

      <h1 className="prem-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>
        {t('plans.title')}
      </h1>

      {/* Billing cycle toggle — real radiogroup with non-color active indicator */}
      <div
        role="radiogroup"
        aria-label={t('plans.billingCycle')}
        className="prem-toggle"
      >
        {CYCLES.map((c, idx) => {
          const active = cycle === c;
          return (
            <button
              key={c}
              ref={(el) => {
                cycleRefs.current[idx] = el;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              tabIndex={active ? 0 : -1}
              onClick={() => setCycle(c)}
              onKeyDown={(e) => onCycleKeyDown(e, idx)}
              className={active ? 'prem-toggle-opt is-active' : 'prem-toggle-opt'}
            >
              {active && <Check size={14} aria-hidden="true" />}
              {c === 'monthly' ? t('plans.monthly') : t('plans.yearly')}
            </button>
          );
        })}
      </div>

      {/* Plans grid */}
      {loading ? (
        <div className="prem-plan-grid" aria-busy="true" aria-live="polite">
          <span className="sr-only">{t('plans.loading')}</span>
          {[0, 1, 2].map((i) => (
            <div key={i} className="prem-plan-card prem-skeleton-card" aria-hidden="true">
              <div className="prem-skel prem-skel-title" />
              <div className="prem-skel prem-skel-line" />
              <div className="prem-skel prem-skel-price" />
              <div className="prem-skel prem-skel-line" />
              <div className="prem-skel prem-skel-line" />
            </div>
          ))}
        </div>
      ) : plans.length === 0 ? (
        <div className="prem-state" role="status">
          <p className="prem-state-desc">{t('plans.empty')}</p>
        </div>
      ) : (
        <div className="prem-plan-grid">
          {plans.map((plan) => {
            const price = priceFor(plan, cycle);
            const isFree = price === 0 && plan.price_uzs_monthly === 0;
            const isCurrent = subscription?.plan_id === plan.id;
            const isPopular = plan.slug === 'premium';
            const saving = yearlySavingPercent(plan);
            const features = Array.isArray(plan.features) ? plan.features : [];

            return (
              <div
                key={plan.id}
                className={isPopular ? 'prem-plan-card is-highlight' : 'prem-plan-card'}
              >
                {isPopular && (
                  <div className="prem-plan-badge">
                    <Star size={11} aria-hidden="true" /> {t('plans.mostPopular')}
                  </div>
                )}
                <div className="prem-plan-name">{localize(plan.name, lang, plan.slug)}</div>
                <div className="prem-plan-desc">{localize(plan.description, lang)}</div>

                <div className="prem-plan-price" style={{ color: isFree ? '#047857' : undefined }}>
                  {isFree ? t('plans.free') : formatSom(price, lang)}
                  {!isFree && <span className="prem-plan-cur"> {t('plans.som')}</span>}
                </div>
                {!isFree && (
                  <div className="prem-plan-per">
                    {cycle === 'yearly' ? t('plans.perYear') : t('plans.perMonth')}
                    {cycle === 'yearly' && saving > 0 && (
                      <span className="prem-plan-save"> · {t('plans.savePercent', { percent: saving })}</span>
                    )}
                  </div>
                )}

                <ul className="prem-plan-features">
                  {features.map((f, i) => (
                    <li key={i}>
                      <Check size={14} aria-hidden="true" /> {localize(f, lang)}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                {isCurrent ? (
                  <button
                    type="button"
                    className="prem-btn prem-btn-outline"
                    style={{ width: '100%', marginTop: '0.75rem' }}
                    aria-disabled="true"
                    disabled
                  >
                    {t('plans.currentPlan')}
                  </button>
                ) : isFree ? (
                  // Free has no subscription row; "use free" simply returns home.
                  <button
                    type="button"
                    className="prem-btn prem-btn-outline"
                    style={{ width: '100%', marginTop: '0.75rem' }}
                    onClick={onBack}
                  >
                    {t('plans.useFree')}
                  </button>
                ) : (
                  <div style={{ marginTop: '0.75rem' }}>
                    <button
                      type="button"
                      className="prem-btn prem-btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => requestTrial(plan)}
                    >
                      {t('plans.startTrial')}
                    </button>
                    {/* Honest paid-upgrade state: no payment provider configured. */}
                    <button
                      type="button"
                      className="prem-btn prem-btn-pending"
                      style={{ width: '100%', marginTop: '0.4rem' }}
                      aria-disabled="true"
                      disabled
                      title={t('payment.pendingReason')}
                    >
                      {t('plans.upgradeNow')}
                    </button>
                    {!paymentReady && (
                      <p className="prem-pending-note" role="note">
                        <Info size={12} aria-hidden="true" /> {t('payment.pendingReason')}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <p className="prem-fineprint">{t('plans.cancelAnytime')}</p>

      {/* Confirm-start-trial dialog */}
      <Dialog
        isOpen={confirm.isOpen}
        onClose={() => {
          confirm.close();
          setPendingPlan(null);
        }}
        title={t('trial.confirmTitle')}
        description={t('trial.confirmBody', {
          plan: pendingPlan ? localize(pendingPlan.name, lang) : '',
          days: TRIAL_DAYS,
        })}
        size="sm"
      >
        <div className="prem-dialog-actions">
          <button
            type="button"
            className="prem-btn prem-btn-outline"
            onClick={() => {
              confirm.close();
              setPendingPlan(null);
            }}
            disabled={submitting}
          >
            {t('actions.cancel')}
          </button>
          <button
            type="button"
            className="prem-btn prem-btn-primary"
            onClick={() => void handleConfirmTrial()}
            disabled={submitting}
            aria-busy={submitting || undefined}
          >
            {submitting ? t('trial.starting') : t('trial.confirmCta')}
          </button>
        </div>
      </Dialog>
    </div>
  );
}
