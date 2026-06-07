/**
 * BecomeBuddy — a real, persisted "become a buddy" application wizard.
 *
 * Modeling choice (documented in buddyApi.ts): there is no buddy_applications
 * table in the live schema, so the application is persisted as a real
 * public.buddy_matches row (match_type='mentorship', buddy_id=applicant,
 * status='searching', payload in notes). The step-4 success screen is reached
 * ONLY after a successful Supabase insert — never fabricated. Eligibility (step 1),
 * training acknowledgement (step 2), and the profile (step 3: bio + help areas)
 * are captured with react-hook-form + zod and gate the submit.
 *
 * Video upload is honestly disclosed as "not yet integrated" (no storage bucket is
 * provisioned for buddy intro videos); we never pretend an upload happened.
 */
import { useState, useId } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Home, AlertCircle } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  buddyApplicationSchema,
  submitBuddyApplication,
  getErrorMessage,
  HELP_AREAS,
  type BuddyApplication,
} from './lib/buddyApi';
import { helpAreaKey } from './lib/labels';

interface Props {
  onBack: () => void;
}

type FormValues = BuddyApplication;

const ELIGIBILITY_KEYS = ['e1', 'e2', 'e3', 'e4', 'e5'] as const;
const TRAINING_KEYS = ['m1', 'm2', 'm3'] as const;
const BENEFIT_KEYS = ['b1', 'b2', 'b3', 'b4'] as const;
const STEP_KEYS = ['eligibility', 'training', 'profile', 'confirm'] as const;
const TOTAL_STEPS = STEP_KEYS.length;

export function BecomeBuddy({ onBack }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [trainingAck, setTrainingAck] = useState(false);
  const fieldId = useId();

  const {
    control,
    register,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(buddyApplicationSchema),
    defaultValues: { bio: '', helpAreas: [], eligibilityConfirmed: false },
  });

  const goEligibility = async () => {
    const ok = await trigger('eligibilityConfirmed');
    if (ok) setStep(2);
  };

  const onSubmit = async (values: FormValues) => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    const res = await submitBuddyApplication(user.id, values);
    setSubmitting(false);
    if (res.error || !res.data) {
      const msg = res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error);
      setSubmitError(msg);
      toast.error(msg);
      return;
    }
    toast.success(t('become.successToast'));
    setStep(4);
  };

  const progress = (
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }} aria-hidden="true">
      {STEP_KEYS.map((key, i) => (
        <div key={key} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: 4, borderRadius: 2, background: i + 1 <= step ? '#14b8a6' : '#e5e7eb', marginBottom: '0.2rem' }} />
          <span style={{ fontSize: '0.6rem', color: i + 1 <= step ? '#0d9488' : '#9ca3af', fontWeight: 600 }}>
            {t(`become.steps.${key}`)}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div>
      <button className="bud-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>🌟 {t('become.title')}</h1>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>{t('become.intro')}</p>

      {progress}
      <p className="bud-sr-only" role="status">{t('become.stepStatus', { current: step, total: TOTAL_STEPS })}</p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Step 1 — eligibility */}
        {step === 1 && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>📋 {t('become.eligibilityTitle')}</h2>
            <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.75rem' }}>{t('become.eligibilityIntro')}</p>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, marginBottom: '0.75rem' }}>
              {ELIGIBILITY_KEYS.map((key) => (
                <li key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.3rem', fontSize: '0.82rem' }}>
                  <span aria-hidden="true" style={{ color: '#0d9488' }}>✓</span>
                  {t(`become.eligibility.${key}`)}
                </li>
              ))}
            </ul>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <input
                type="checkbox"
                id={`${fieldId}-elig`}
                style={{ width: 18, height: 18, marginTop: 2 }}
                aria-invalid={errors.eligibilityConfirmed ? true : undefined}
                {...register('eligibilityConfirmed')}
              />
              <label htmlFor={`${fieldId}-elig`} style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                {t('become.eligibilityConfirm')}
              </label>
            </div>
            {errors.eligibilityConfirmed && (
              <span role="alert" style={{ fontSize: '0.75rem', color: '#991b1b', display: 'block', marginBottom: '0.5rem' }}>
                {t('become.eligibilityError')}
              </span>
            )}
            <button type="button" className="bud-btn bud-btn-primary" style={{ width: '100%' }} onClick={() => void goEligibility()}>
              {t('common.next')} →
            </button>
          </div>
        )}

        {/* Step 2 — training acknowledgement (honest: modules are not yet interactive) */}
        {step === 2 && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>📚 {t('become.trainingTitle')}</h2>
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {TRAINING_KEYS.map((key, i) => (
                <li key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem', background: '#f9fafb', borderRadius: '10px', marginBottom: '0.3rem' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t('become.moduleN', { n: i + 1 })}: {t(`become.training.${key}.title`)}</div>
                    <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>⏱ {t(`become.training.${key}.dur`)}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="bud-banner bud-banner-warn" style={{ marginTop: '0.5rem' }} role="note">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{t('become.trainingNotice')}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', marginTop: '0.75rem' }}>
              <input
                type="checkbox"
                id={`${fieldId}-train`}
                style={{ width: 18, height: 18, marginTop: 2 }}
                checked={trainingAck}
                onChange={(e) => setTrainingAck(e.target.checked)}
              />
              <label htmlFor={`${fieldId}-train`} style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                {t('become.trainingAck')}
              </label>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
              <button type="button" className="bud-btn bud-btn-outline" onClick={() => setStep(1)}>← {t('common.back')}</button>
              <button type="button" className="bud-btn bud-btn-primary" style={{ flex: 1 }} disabled={!trainingAck} onClick={() => setStep(3)}>
                {t('common.next')} →
              </button>
            </div>
          </div>
        )}

        {/* Step 3 — profile (bio + help areas + honest video disclosure) */}
        {step === 3 && (
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>✏️ {t('become.profileTitle')}</h2>

            <div className="bud-field">
              <label className="bud-label" htmlFor={`${fieldId}-bio`}>{t('become.bioLabel')}</label>
              <textarea
                id={`${fieldId}-bio`}
                className="bud-textarea"
                rows={4}
                placeholder={t('become.bioPlaceholder')}
                aria-invalid={errors.bio ? true : undefined}
                {...register('bio')}
              />
              {errors.bio && (
                <span role="alert" style={{ fontSize: '0.75rem', color: '#991b1b' }}>{t('become.bioError')}</span>
              )}
            </div>

            <div className="bud-field">
              <span className="bud-label" id={`${fieldId}-areas-label`}>{t('become.areasLabel')}</span>
              <Controller
                control={control}
                name="helpAreas"
                render={({ field }) => (
                  <div role="group" aria-labelledby={`${fieldId}-areas-label`} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    {HELP_AREAS.map((area) => {
                      const isOn = field.value.includes(area);
                      return (
                        <button
                          key={area}
                          type="button"
                          className="bud-tag-toggle"
                          aria-pressed={isOn}
                          onClick={() =>
                            field.onChange(isOn ? field.value.filter((a) => a !== area) : [...field.value, area])
                          }
                        >
                          {t(helpAreaKey(area))}
                        </button>
                      );
                    })}
                  </div>
                )}
              />
              {errors.helpAreas && (
                <span role="alert" style={{ fontSize: '0.75rem', color: '#991b1b', display: 'block', marginTop: '0.3rem' }}>
                  {t('become.areasError')}
                </span>
              )}
            </div>

            {/* Honest disclosure: intro-video upload is not yet integrated. */}
            <div className="bud-banner bud-banner-info" role="note" style={{ marginBottom: '0.5rem' }}>
              <span aria-hidden="true">🎥</span>
              <span>{t('become.videoPending')}</span>
            </div>

            {submitError && (
              <div className="bud-banner bud-banner-error" role="alert" style={{ marginBottom: '0.5rem' }}>
                <AlertCircle size={18} aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button type="button" className="bud-btn bud-btn-outline" onClick={() => setStep(2)} disabled={submitting}>
                ← {t('common.back')}
              </button>
              <button type="submit" className="bud-btn bud-btn-primary" style={{ flex: 1 }} disabled={submitting} aria-busy={submitting}>
                {submitting ? t('become.submitting') : t('become.submit')}
              </button>
            </div>
          </div>
        )}

        {/* Step 4 — real success, only after a persisted insert */}
        {step === 4 && (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }} aria-hidden="true">🎉</div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.3rem' }}>{t('become.successTitle')}</h2>
            <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 420, margin: '0 auto 1rem' }}>{t('become.successBody')}</p>
            <div style={{ background: '#f0fdfa', borderRadius: '14px', padding: '1rem', maxWidth: 360, margin: '0 auto 1rem', border: '1.5px solid #ccfbf1', textAlign: 'left' }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f766e', marginBottom: '0.3rem' }}>🏆 {t('become.benefitsTitle')}</div>
              {BENEFIT_KEYS.map((key) => (
                <div key={key} style={{ fontSize: '0.75rem', color: '#115e59', marginBottom: '0.1rem' }}>✓ {t(`become.benefits.${key}`)}</div>
              ))}
            </div>
            <button type="button" className="bud-btn bud-btn-outline" onClick={onBack}>
              <Home size={16} aria-hidden="true" /> {t('common.toHome')}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
