/**
 * BuddyCheckIns — real, user-scoped check-in history persisted into the active
 * buddy match row's `notes` JSON envelope ({ kind:'buddy_checkins_v1', items }).
 *
 * No fabricated history: with no active partnership we show an honest empty state,
 * with no check-ins yet we prompt the user to log the first one. Logging a check-in
 * is a real Supabase update (RLS-scoped) via addCheckIn, validated with zod (RHF),
 * with loading / error feedback and a sonner toast. A dedicated buddy_check_ins
 * table is drafted in audit/raw/db-requests-buddy.sql for the future.
 */
import { useState, useId } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Plus, AlertCircle, Search, Calendar, Clock } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useMyMatches } from './lib/useBuddyData';
import {
  selectActiveMatch,
  selectPendingRequest,
  readCheckIns,
  addCheckIn,
  checkInFormSchema,
  toCheckInInput,
  getErrorMessage,
  type BuddyMatchRow,
  type CheckInEntry,
  type CheckInFormValues,
} from './lib/buddyApi';
import { moodFace } from './lib/labels';

interface Props {
  onBack: () => void;
  onGoFind: () => void;
}

const MOOD_LEVELS = [1, 2, 3, 4, 5] as const;

const DEFAULTS: CheckInFormValues = {
  durationMinutes: 30,
  moodBefore: 3,
  moodAfter: 3,
  topicsRaw: '',
  note: '',
};

export function BuddyCheckIns({ onBack, onGoFind }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const { data: matches, loading, error, refetch } = useMyMatches();
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const fieldId = useId();

  const active: BuddyMatchRow | null = selectActiveMatch(matches);
  const pending = selectPendingRequest(matches);
  const checkIns: CheckInEntry[] = active ? readCheckIns(active) : [];

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CheckInFormValues>({
    resolver: zodResolver(checkInFormSchema),
    defaultValues: DEFAULTS,
  });

  const back = (
    <button className="bud-back" onClick={onBack}>
      <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
    </button>
  );

  const header = (
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>
      📊 {t('checkIns.title')}
    </h1>
  );

  const onSubmit = async (values: CheckInFormValues) => {
    if (!user?.id || !active) return;
    setSubmitting(true);
    setStatus(t('checkIns.saving'));
    const res = await addCheckIn(active, toCheckInInput(values));
    setSubmitting(false);
    if (res.error || !res.data) {
      setStatus('');
      toast.error(res.backendMissing ? t('common.backendMissing') : getErrorMessage(res.error));
      return;
    }
    setStatus(t('checkIns.savedStatus'));
    toast.success(t('checkIns.savedToast'));
    reset(DEFAULTS);
    setShowForm(false);
    await refetch();
  };

  if (loading) {
    return (
      <div>
        {back}
        {header}
        <div className="bud-skel" style={{ height: 120, marginBottom: '0.5rem' }} aria-hidden="true" />
        <div className="bud-skel" style={{ height: 120 }} aria-hidden="true" />
        <span className="bud-sr-only" role="status">{t('common.loading')}</span>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        {back}
        {header}
        <div className="bud-banner bud-banner-error" role="alert">
          <AlertCircle size={18} aria-hidden="true" />
          <div>
            <div style={{ fontWeight: 700 }}>{t('common.errorTitle')}</div>
            <div style={{ fontSize: '0.8rem' }}>{getErrorMessage(error)}</div>
            <button
              className="bud-btn bud-btn-outline"
              style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}
              onClick={() => void refetch()}
            >
              {t('common.retry')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Check-ins require an active partnership.
  if (!active) {
    return (
      <div>
        {back}
        {header}
        <div className="bud-empty">
          <div className="bud-empty-emoji" aria-hidden="true">{pending ? '⏳' : '📝'}</div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>
            {pending ? t('checkIns.pendingTitle') : t('checkIns.noBuddyTitle')}
          </h2>
          <p style={{ fontSize: '0.88rem', maxWidth: 420, margin: '0 auto 1.25rem' }}>
            {pending ? t('checkIns.pendingBody') : t('checkIns.noBuddyBody')}
          </p>
          {!pending && (
            <button className="bud-btn bud-btn-primary" onClick={onGoFind}>
              <Search size={16} aria-hidden="true" /> {t('checkIns.findCta')}
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      {back}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem' }}>
        <h1 className="bud-section-title" style={{ fontSize: '1.3rem', margin: 0 }}>📊 {t('checkIns.title')}</h1>
        <button
          className="bud-btn bud-btn-primary"
          style={{ fontSize: '0.78rem', padding: '0.4rem 0.8rem' }}
          onClick={() => setShowForm((v) => !v)}
          aria-expanded={showForm}
          aria-controls={`${fieldId}-form`}
        >
          <Plus size={14} aria-hidden="true" /> {t('checkIns.logNew')}
        </button>
      </div>

      <div role="status" aria-live="polite" className="bud-sr-only">{status}</div>

      {showForm && (
        <form
          id={`${fieldId}-form`}
          onSubmit={handleSubmit(onSubmit)}
          style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}
          noValidate
        >
          <h2 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.75rem' }}>{t('checkIns.formTitle')}</h2>

          <div className="bud-field">
            <label className="bud-label" htmlFor={`${fieldId}-dur`}>{t('checkIns.durationLabel')}</label>
            <input
              id={`${fieldId}-dur`}
              className="bud-input"
              type="number"
              min={1}
              max={600}
              inputMode="numeric"
              aria-invalid={errors.durationMinutes ? true : undefined}
              {...register('durationMinutes', { valueAsNumber: true })}
            />
            {errors.durationMinutes && (
              <span role="alert" style={{ fontSize: '0.75rem', color: '#991b1b' }}>{t('checkIns.durationError')}</span>
            )}
          </div>

          <fieldset className="bud-field" style={{ border: 'none', padding: 0, margin: '0 0 0.85rem' }}>
            <legend className="bud-label" style={{ padding: 0 }}>{t('checkIns.moodBeforeLabel')}</legend>
            <Controller
              control={control}
              name="moodBefore"
              render={({ field }) => (
                <div role="radiogroup" aria-label={t('checkIns.moodBeforeLabel')} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {MOOD_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      role="radio"
                      aria-checked={field.value === lvl}
                      className="bud-tag-toggle"
                      aria-pressed={field.value === lvl}
                      onClick={() => field.onChange(lvl)}
                    >
                      <span aria-hidden="true">{moodFace(lvl)}</span>
                      <span className="bud-sr-only">{t('checkIns.moodLevel', { n: lvl })}</span>
                    </button>
                  ))}
                </div>
              )}
            />
          </fieldset>

          <fieldset className="bud-field" style={{ border: 'none', padding: 0, margin: '0 0 0.85rem' }}>
            <legend className="bud-label" style={{ padding: 0 }}>{t('checkIns.moodAfterLabel')}</legend>
            <Controller
              control={control}
              name="moodAfter"
              render={({ field }) => (
                <div role="radiogroup" aria-label={t('checkIns.moodAfterLabel')} style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {MOOD_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      role="radio"
                      aria-checked={field.value === lvl}
                      className="bud-tag-toggle"
                      aria-pressed={field.value === lvl}
                      onClick={() => field.onChange(lvl)}
                    >
                      <span aria-hidden="true">{moodFace(lvl)}</span>
                      <span className="bud-sr-only">{t('checkIns.moodLevel', { n: lvl })}</span>
                    </button>
                  ))}
                </div>
              )}
            />
          </fieldset>

          <div className="bud-field">
            <label className="bud-label" htmlFor={`${fieldId}-topics`}>{t('checkIns.topicsLabel')}</label>
            <input
              id={`${fieldId}-topics`}
              className="bud-input"
              placeholder={t('checkIns.topicsPlaceholder')}
              {...register('topicsRaw')}
            />
          </div>

          <div className="bud-field">
            <label className="bud-label" htmlFor={`${fieldId}-note`}>{t('checkIns.noteLabel')}</label>
            <textarea
              id={`${fieldId}-note`}
              className="bud-textarea"
              rows={3}
              placeholder={t('checkIns.notePlaceholder')}
              {...register('note')}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button type="submit" className="bud-btn bud-btn-primary" style={{ flex: 1 }} disabled={submitting} aria-busy={submitting}>
              {submitting ? t('checkIns.saving') : t('checkIns.save')}
            </button>
            <button type="button" className="bud-btn bud-btn-outline" onClick={() => setShowForm(false)} disabled={submitting}>
              {t('common.cancel')}
            </button>
          </div>
        </form>
      )}

      {checkIns.length === 0 ? (
        <div className="bud-empty">
          <div className="bud-empty-emoji" aria-hidden="true">🗒️</div>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.4rem' }}>{t('checkIns.emptyTitle')}</h2>
          <p style={{ fontSize: '0.88rem', maxWidth: 420, margin: '0 auto' }}>{t('checkIns.emptyBody')}</p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {checkIns.map((c, idx) => (
            <li key={c.id} className="bud-checkin" style={{ padding: '1rem' }}>
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  background: '#d1fae5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  color: '#065f46',
                  fontSize: '0.9rem',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                {checkIns.length - idx}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>
                  {t('checkIns.entryTitle', { n: checkIns.length - idx })}
                </div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.25rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Calendar size={12} aria-hidden="true" /> {new Date(c.date).toLocaleDateString()}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.2rem' }}>
                    <Clock size={12} aria-hidden="true" /> {t('checkIns.minutes', { count: c.durationMinutes })}
                  </span>
                </div>
                {c.topics.length > 0 && (
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginBottom: '0.25rem' }}>
                    {c.topics.map((topic) => (
                      <span key={topic} className="bud-tag">{topic}</span>
                    ))}
                  </div>
                )}
                <div style={{ fontSize: '0.72rem', color: '#4b5563' }}>
                  {t('checkIns.moodSummary')}:{' '}
                  <span aria-hidden="true">{moodFace(c.moodBefore)} → {moodFace(c.moodAfter)}</span>{' '}
                  <span>({c.moodBefore} → {c.moodAfter} / 5)</span>
                </div>
                {c.note && (
                  <p style={{ fontSize: '0.75rem', color: '#374151', marginTop: '0.25rem', lineHeight: 1.4 }}>{c.note}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
