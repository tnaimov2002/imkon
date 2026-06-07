import { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, ArrowRight, ShieldCheck, Lock, PartyPopper } from 'lucide-react';
import { Input, Textarea, Select } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  providerOnboardingFormSchema,
  submitProviderOnboarding,
  type ProviderOnboardingForm,
} from './servicesMarketplaceApi';

interface Props {
  onBack: () => void;
  onDone: () => void;
}

type StepKey = 'qualify' | 'profile' | 'service' | 'payout' | 'finish';
const STEP_ORDER: StepKey[] = ['qualify', 'profile', 'service', 'payout', 'finish'];

const SPECIALTY_KEYS = [
  'mobility',
  'hearing',
  'vision',
  'rehab',
  'handicraft',
  'communication',
  'digital',
  'education',
  'consulting',
] as const;

export function BecomeProvider({ onBack, onDone }: Props) {
  const { t } = useTranslation('services-marketplace');
  const { user } = useAuth();
  const [stepIndex, setStepIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [pendingBackend, setPendingBackend] = useState(false);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);

  const step = STEP_ORDER[stepIndex]!;

  const {
    register,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<ProviderOnboardingForm>({
    resolver: zodResolver(providerOnboardingFormSchema),
    defaultValues: {
      business_name: '',
      business_type: 'individual',
      description: '',
      contact_phone: '',
      contact_email: '',
      location: '',
    },
    mode: 'onBlur',
  });

  // Move focus to the new step heading for screen-reader continuity.
  useEffect(() => {
    stepHeadingRef.current?.focus();
  }, [stepIndex]);

  const toggleSpecialty = useCallback((key: string) => {
    setSpecialties((prev) =>
      prev.includes(key) ? prev.filter((s) => s !== key) : [...prev, key],
    );
  }, []);

  const goNext = useCallback(async () => {
    // Validate only the fields relevant to the current step before advancing.
    if (step === 'profile') {
      const ok = await trigger(['business_name', 'business_type', 'description']);
      if (!ok) return;
    }
    if (step === 'service') {
      const ok = await trigger(['contact_phone', 'contact_email', 'location']);
      if (!ok) return;
    }
    setStepIndex((i) => Math.min(i + 1, STEP_ORDER.length - 1));
  }, [step, trigger]);

  const goBack = useCallback(() => {
    setStepIndex((i) => Math.max(i - 1, 0));
  }, []);

  const submit = useCallback(async () => {
    if (!user) {
      toast.error(t('provider.signInRequired'));
      return;
    }
    const valid = await trigger();
    if (!valid) {
      toast.error(t('provider.fixErrors'));
      return;
    }
    setSubmitting(true);
    try {
      const values = getValues();
      const outcome = await submitProviderOnboarding(user.id, undefined, {
        ...values,
        specialties,
      });
      if (outcome.kind === 'created') {
        toast.success(t('provider.successToast'));
        onDone();
      } else {
        // Honest: persistence is gated by a backend policy not yet enabled.
        setPendingBackend(true);
        setStepIndex(STEP_ORDER.length - 1);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('provider.errorToast'));
    } finally {
      setSubmitting(false);
    }
  }, [user, trigger, getValues, specialties, t, onDone]);

  const businessTypeOptions = [
    { value: 'individual', label: t('provider.typeIndividual') },
    { value: 'company', label: t('provider.typeCompany') },
    { value: 'cooperative', label: t('provider.typeCooperative') },
    { value: 'ngo', label: t('provider.typeNgo') },
  ];

  return (
    <div>
      <button className="mkt-back" type="button" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('actions.back')}
      </button>
      <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
        🚀 {t('provider.heading')}
      </h1>

      {/* Step indicator (aria-current on active step) */}
      <ol className="mkt-steps">
        {STEP_ORDER.map((s, i) => {
          const state = i < stepIndex ? 'is-done' : i === stepIndex ? 'is-current' : '';
          return (
            <li
              key={s}
              className={`mkt-step ${state}`}
              aria-current={i === stepIndex ? 'step' : undefined}
            >
              <span className="mkt-step-dot" aria-hidden="true">{i + 1}</span>
              <span className="mkt-step-label">{t(`provider.step.${s}`)}</span>
            </li>
          );
        })}
      </ol>

      <span className="mkt-sr-only" role="status" aria-live="polite">
        {t('provider.stepStatus', { current: stepIndex + 1, total: STEP_ORDER.length })}
      </span>

      {step === 'qualify' && (
        <section>
          <h2 className="mkt-section-title" tabIndex={-1} ref={stepHeadingRef} style={{ fontSize: '1rem' }}>
            {t('provider.qualifyHeading')}
          </h2>
          <div className="mkt-notice mkt-notice-success">
            <div className="mkt-notice-title"><ShieldCheck size={16} aria-hidden="true" /> {t('provider.qualifyTitle')}</div>
            <ul style={{ margin: 0, paddingLeft: '1.1rem' }}>
              <li>{t('provider.qualify1')}</li>
              <li>{t('provider.qualify2')}</li>
              <li>{t('provider.qualify3')}</li>
            </ul>
          </div>
          <div className="mkt-wizard-actions">
            <button className="mkt-btn mkt-btn-primary" type="button" onClick={goNext}>
              {t('actions.continue')} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 'profile' && (
        <section>
          <h2 className="mkt-section-title" tabIndex={-1} ref={stepHeadingRef} style={{ fontSize: '1rem' }}>
            {t('provider.profileHeading')}
          </h2>
          <div className="mkt-form-grid">
            <Input
              label={t('provider.businessName')}
              required
              error={errors.business_name ? t('provider.businessNameError') : undefined}
              {...register('business_name')}
            />
            <Select
              label={t('provider.businessType')}
              required
              options={businessTypeOptions}
              {...register('business_type')}
            />
            <Textarea
              label={t('provider.description')}
              rows={4}
              helperText={t('provider.descriptionHelp')}
              error={errors.description ? t('provider.descriptionError') : undefined}
              {...register('description')}
            />
          </div>
          <div className="mkt-wizard-actions">
            <button className="mkt-btn mkt-btn-outline" type="button" onClick={goBack}>
              {t('actions.previous')}
            </button>
            <button className="mkt-btn mkt-btn-primary" type="button" onClick={goNext}>
              {t('actions.next')} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 'service' && (
        <section>
          <h2 className="mkt-section-title" tabIndex={-1} ref={stepHeadingRef} style={{ fontSize: '1rem' }}>
            {t('provider.serviceHeading')}
          </h2>
          <div className="mkt-form-grid">
            <Input
              label={t('provider.contactPhone')}
              type="tel"
              autoComplete="tel"
              error={errors.contact_phone ? t('provider.contactPhoneError') : undefined}
              {...register('contact_phone')}
            />
            <Input
              label={t('provider.contactEmail')}
              type="email"
              autoComplete="email"
              error={errors.contact_email ? t('provider.contactEmailError') : undefined}
              {...register('contact_email')}
            />
            <Input
              label={t('provider.location')}
              error={errors.location ? t('provider.locationError') : undefined}
              {...register('location')}
            />
            <div className="mkt-field">
              <span className="mkt-field-label" id="mkt-spec-label">
                {t('provider.specialties')}
              </span>
              <div className="mkt-checkbox-row" role="group" aria-labelledby="mkt-spec-label">
                {SPECIALTY_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    className="mkt-spec-toggle"
                    aria-pressed={specialties.includes(key)}
                    onClick={() => toggleSpecialty(key)}
                  >
                    {t(`provider.specialty.${key}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mkt-wizard-actions">
            <button className="mkt-btn mkt-btn-outline" type="button" onClick={goBack}>
              {t('actions.previous')}
            </button>
            <button className="mkt-btn mkt-btn-primary" type="button" onClick={goNext}>
              {t('actions.next')} <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {step === 'payout' && (
        <section>
          <h2 className="mkt-section-title" tabIndex={-1} ref={stepHeadingRef} style={{ fontSize: '1rem' }}>
            {t('provider.payoutHeading')}
          </h2>
          {/*
            SECURITY: raw bank card and tax PII inputs were removed. Payouts are
            handled by a tokenized provider onboarding (Click/Payme), not by
            collecting card numbers in the browser. No financial data is captured
            here.
          */}
          <div className="mkt-notice mkt-notice-info">
            <div className="mkt-notice-title"><Lock size={16} aria-hidden="true" /> {t('provider.payoutNoticeTitle')}</div>
            <p style={{ margin: '0 0 0.5rem' }}>{t('provider.payoutNoticeBody')}</p>
            <p style={{ margin: 0, fontWeight: 600 }}>{t('provider.payoutPending')}</p>
          </div>
          <div className="mkt-wizard-actions">
            <button className="mkt-btn mkt-btn-outline" type="button" onClick={goBack}>
              {t('actions.previous')}
            </button>
            <button
              className="mkt-btn mkt-btn-primary"
              type="button"
              onClick={() => void submit()}
              disabled={submitting}
            >
              {submitting ? t('provider.submitting') : t('provider.submit')}
            </button>
          </div>
        </section>
      )}

      {step === 'finish' && (
        <section style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
          <div style={{ fontSize: '2.75rem', marginBottom: '0.5rem' }} aria-hidden="true">
            <PartyPopper size={44} style={{ color: 'var(--mkt-600)' }} />
          </div>
          <h2 className="mkt-section-title" tabIndex={-1} ref={stepHeadingRef} style={{ justifyContent: 'center', fontSize: '1.1rem' }}>
            {t('provider.finishHeading')}
          </h2>
          {pendingBackend ? (
            <div className="mkt-notice mkt-notice-warn" role="status" style={{ textAlign: 'left' }}>
              <div className="mkt-notice-title">⏳ {t('provider.pendingTitle')}</div>
              {t('provider.pendingBody')}
            </div>
          ) : (
            <p className="mkt-empty-sub" style={{ marginBottom: '1rem' }}>
              {t('provider.finishBody')}
            </p>
          )}
          <div className="mkt-wizard-actions" style={{ justifyContent: 'center' }}>
            <button className="mkt-btn mkt-btn-primary" type="button" onClick={onDone}>
              {t('provider.goToMyServices')}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
