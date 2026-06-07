import { useState, useId } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Clock, Home } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  matchPreferencesSchema,
  createSearchRequest,
  getErrorMessage,
  DISABILITY_CATEGORIES,
  LIFE_STAGES,
  COMMUNICATION_STYLES,
  UZ_REGIONS,
  type MatchPreferences,
} from './lib/buddyApi';
import { disabilityKey, lifeStageKey, commStyleKey, regionKey } from './lib/labels';
import { useMyMatches, selectPendingRequest } from './lib/useBuddyData';

interface Props {
  onBack: () => void;
}

type FormValues = MatchPreferences;

export function BuddyFind({ onBack }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const { data: matches, loading: matchesLoading, refetch } = useMyMatches();
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string>('');
  const fieldId = useId();

  const existingPending = selectPendingRequest(matches);

  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(matchPreferencesSchema),
    defaultValues: {
      disabilityCategory: 'physical',
      lifeStage: 'student',
      communicationStyles: [],
      challenges: '',
      region: 'tashkent_city',
    },
  });

  const onSubmit = async (values: FormValues) => {
    if (!user?.id) {
      toast.error(t('common.signInRequired'));
      return;
    }
    setSubmitting(true);
    setStatus(t('find.submitting'));
    const res = await createSearchRequest(user.id, values);
    setSubmitting(false);
    if (res.error || !res.data) {
      setStatus('');
      toast.error(res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error));
      return;
    }
    setStatus(t('find.successStatus'));
    toast.success(t('find.successToast'));
    await refetch();
  };

  // Honest pending state: a real searching request already exists.
  const renderPending = () => (
    <div>
      <button className="bud-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }} aria-hidden="true">⏳</div>
        <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.3rem' }}>{t('find.pendingTitle')}</h1>
        <p style={{ fontSize: '0.9rem', color: '#4b5563', maxWidth: 440, margin: '0 auto 1.25rem' }}>
          {t('find.pendingBody')}
        </p>
        <div className="bud-banner bud-banner-info" style={{ maxWidth: 440, margin: '0 auto 1rem', textAlign: 'left' }}>
          <Clock size={18} aria-hidden="true" />
          <div>
            <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{t('find.pendingNextTitle')}</div>
            {(['n1', 'n2', 'n3'] as const).map((k) => (
              <div key={k} style={{ fontSize: '0.8rem', marginBottom: '0.1rem' }}>• {t(`find.pendingNext.${k}`)}</div>
            ))}
          </div>
        </div>
        <button className="bud-btn bud-btn-outline" onClick={onBack}>
          <Home size={16} aria-hidden="true" /> {t('common.toHome')}
        </button>
      </div>
    </div>
  );

  if (matchesLoading) {
    return (
      <div>
        <button className="bud-back" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
        </button>
        <div className="bud-skel" style={{ height: 320, maxWidth: 540 }} aria-hidden="true" />
        <span className="bud-sr-only" role="status">{t('common.loading')}</span>
      </div>
    );
  }

  if (existingPending) return renderPending();

  return (
    <div>
      <button className="bud-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="bud-section-title" style={{ fontSize: '1.3rem' }}>📋 {t('find.title')}</h1>
      <p style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '1rem', maxWidth: 540 }}>
        {t('find.intro')}
      </p>

      <form
        onSubmit={handleSubmit(onSubmit)}
        style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', maxWidth: 540 }}
        noValidate
      >
        {/* Disability category */}
        <div className="bud-field">
          <label className="bud-label" htmlFor={`${fieldId}-disability`}>{t('find.disabilityLabel')}</label>
          <select id={`${fieldId}-disability`} className="bud-select" {...register('disabilityCategory')}>
            {DISABILITY_CATEGORIES.map((c) => (
              <option key={c} value={c}>{t(disabilityKey(c))}</option>
            ))}
          </select>
        </div>

        {/* Life stage */}
        <div className="bud-field">
          <label className="bud-label" htmlFor={`${fieldId}-stage`}>{t('find.lifeStageLabel')}</label>
          <select id={`${fieldId}-stage`} className="bud-select" {...register('lifeStage')}>
            {LIFE_STAGES.map((c) => (
              <option key={c} value={c}>{t(lifeStageKey(c))}</option>
            ))}
          </select>
        </div>

        {/* Communication styles — accessible multi-select toggle chips */}
        <div className="bud-field">
          <span className="bud-label" id={`${fieldId}-comm-label`}>{t('find.commLabel')}</span>
          <Controller
            control={control}
            name="communicationStyles"
            render={({ field }) => (
              <div role="group" aria-labelledby={`${fieldId}-comm-label`} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {COMMUNICATION_STYLES.map((style) => {
                  const isOn = field.value.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      className="bud-tag-toggle"
                      aria-pressed={isOn}
                      onClick={() =>
                        field.onChange(
                          isOn ? field.value.filter((s) => s !== style) : [...field.value, style],
                        )
                      }
                    >
                      {t(commStyleKey(style))}
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>

        {/* Challenges */}
        <div className="bud-field">
          <label className="bud-label" htmlFor={`${fieldId}-challenges`}>{t('find.challengesLabel')}</label>
          <textarea
            id={`${fieldId}-challenges`}
            className="bud-textarea"
            rows={3}
            placeholder={t('find.challengesPlaceholder')}
            aria-invalid={errors.challenges ? true : undefined}
            {...register('challenges')}
          />
          {errors.challenges && (
            <span role="alert" style={{ fontSize: '0.75rem', color: '#991b1b' }}>{t('find.challengesError')}</span>
          )}
        </div>

        {/* Region */}
        <div className="bud-field">
          <label className="bud-label" htmlFor={`${fieldId}-region`}>{t('find.regionLabel')}</label>
          <select id={`${fieldId}-region`} className="bud-select" {...register('region')}>
            {UZ_REGIONS.map((c) => (
              <option key={c} value={c}>{t(regionKey(c))}</option>
            ))}
          </select>
        </div>

        <button type="submit" className="bud-btn bud-btn-primary" style={{ width: '100%' }} disabled={submitting} aria-busy={submitting}>
          {submitting ? t('find.submitting') : `🔍 ${t('find.submit')}`}
        </button>

        <p style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.6rem', lineHeight: 1.4 }}>
          {t('find.honesty')}
        </p>

        <div role="status" aria-live="polite" className="bud-sr-only">{status}</div>
      </form>
    </div>
  );
}
