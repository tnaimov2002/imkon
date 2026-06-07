import { useState, useCallback, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { toast } from 'sonner';
import { ArrowLeft, Video, AlertTriangle, Send } from 'lucide-react';
import { bookTeleconsultation } from '../healthApi';

interface HealthTelemedicineProps {
  userId: string;
  onBack: () => void;
}

const bookingSchema = z.object({
  reason: z.string().trim().min(3),
  preferredAt: z.string().min(1),
});

/**
 * Telemedicine — real booking against hlth_teleconsultations, feature-detected.
 *
 * If the bridge view is not deployed (PGRST205) we switch to an HONEST
 * "unavailable" state instead of faking a booking. The form is keyboard
 * operable and announces results via aria-live.
 */
export function HealthTelemedicine({ userId, onBack }: HealthTelemedicineProps) {
  const { t } = useTranslation('health');
  const [reason, setReason] = useState('');
  const [preferredAt, setPreferredAt] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [validationError, setValidationError] = useState(false);

  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const parsed = bookingSchema.safeParse({ reason, preferredAt });
    if (!parsed.success) { setValidationError(true); return; }
    setValidationError(false);

    setSubmitting(true);
    const result = await bookTeleconsultation(userId, {
      preferredAt: parsed.data.preferredAt,
      reason: parsed.data.reason,
    });
    setSubmitting(false);

    if (result.backendMissing) {
      setUnavailable(true);
      return;
    }
    if (!result.ok) {
      toast.error(t('telemedicine.error'));
      return;
    }
    toast.success(t('telemedicine.success'));
    setReason('');
    setPreferredAt('');
  }, [userId, reason, preferredAt, submitting, t]);

  return (
    <div className="hlth-list-page">
      <div className="hlth-upload__top-bar">
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('telemedicine.back')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 className="hlth-upload__title">{t('telemedicine.title')}</h1>
      </div>
      <p className="hlth-list-page__desc">{t('telemedicine.desc')}</p>

      {unavailable ? (
        <div className="hlth-state" role="status" aria-live="polite">
          <Video aria-hidden="true" />
          <h2 className="hlth-state__title">{t('telemedicine.unavailable_title')}</h2>
          <p>{t('telemedicine.unavailable_desc')}</p>
          <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
            <ArrowLeft aria-hidden="true" /> {t('telemedicine.back')}
          </button>
        </div>
      ) : (
        <form className="hlth-form" onSubmit={handleSubmit} noValidate>
          <div className="hlth-form__field">
            <label htmlFor="tele-reason" className="hlth-form__label">{t('telemedicine.reason')}</label>
            <textarea
              id="tele-reason"
              className="hlth-form__textarea"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('telemedicine.reason_placeholder')}
              rows={3}
              required
              aria-invalid={validationError && reason.trim().length < 3}
            />
          </div>
          <div className="hlth-form__field">
            <label htmlFor="tele-time" className="hlth-form__label">{t('telemedicine.preferred_at')}</label>
            <input
              id="tele-time"
              type="datetime-local"
              className="hlth-form__input"
              value={preferredAt}
              onChange={(e) => setPreferredAt(e.target.value)}
              required
              aria-invalid={validationError && !preferredAt}
            />
          </div>

          {validationError && (
            <div className="hlth-inline-error" role="alert">
              <AlertTriangle aria-hidden="true" />
              <span>{t('telemedicine.error')}</span>
            </div>
          )}

          <button className="hlth-btn hlth-btn--primary hlth-btn--lg" type="submit" disabled={submitting}>
            <Send aria-hidden="true" />
            {submitting ? t('telemedicine.submitting') : t('telemedicine.submit')}
          </button>
        </form>
      )}
    </div>
  );
}
