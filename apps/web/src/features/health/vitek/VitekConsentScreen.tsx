import { useState, useCallback, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle, ArrowLeft, ArrowRight, AlertTriangle } from 'lucide-react';
import { logConsent } from '../healthApi';

interface VitekConsentScreenProps {
  onAccept: () => void;
  onBack: () => void;
  userId: string;
}

// Stable keys map to vitek.consent.items.* in every locale. The resolved-language
// consent text is hashed (SHA-256) and stored in the audit record.
const CONSENT_ITEM_KEYS = [
  'documents',
  'not_diagnosis',
  'doctor_confirmation',
  'encryption',
  'deletion',
  'age',
] as const;

/**
 * VITEK Consent Screen — 6 individual checkboxes, all must be checked.
 *
 * SAFETY-CRITICAL: progression is HARD-STOPPED if the consent audit write
 * fails. Consent is logged with a real SHA-256 hash per item and the resolved
 * UI language, via logConsent → hlth_consent_audit.
 */
export function VitekConsentScreen({ onAccept, onBack, userId }: VitekConsentScreenProps) {
  const { t, i18n } = useTranslation('health');
  const [checks, setChecks] = useState<boolean[]>(new Array(CONSENT_ITEM_KEYS.length).fill(false));
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const baseId = useId();

  const allChecked = checks.every(Boolean);
  const checkedCount = checks.filter(Boolean).length;

  const toggleCheck = useCallback((index: number) => {
    setChecks((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

  const handleAccept = useCallback(async () => {
    if (!allChecked || submitting) return;
    setSubmitting(true);
    setErrorMsg(null);

    const consentTexts = CONSENT_ITEM_KEYS.map((key) => t(`vitek.consent.items.${key}`));
    const result = await logConsent(userId, consentTexts, i18n.language);

    setSubmitting(false);

    if (!result.ok) {
      // HARD STOP — never advance into medical analysis without recorded consent.
      setErrorMsg(result.backendMissing ? t('vitek.consent.error_unavailable') : t('vitek.consent.error_failed'));
      return;
    }

    onAccept();
  }, [allChecked, submitting, userId, onAccept, t, i18n.language]);

  return (
    <div className="hlth-consent">
      <h1 className="hlth-consent__title">{t('vitek.consent.title')}</h1>
      <p className="hlth-consent__subtitle">{t('vitek.consent.subtitle')}</p>

      <div className="hlth-consent__list" role="group" aria-label={t('vitek.consent.group_label')}>
        {CONSENT_ITEM_KEYS.map((key, i) => {
          const labelId = `${baseId}-consent-${i}`;
          const text = t(`vitek.consent.items.${key}`);
          return (
            <div
              key={key}
              className={`hlth-consent-item ${checks[i] ? 'hlth-consent-item--checked' : ''}`}
              onClick={() => toggleCheck(i)}
              role="checkbox"
              aria-checked={checks[i]}
              aria-labelledby={labelId}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  toggleCheck(i);
                }
              }}
            >
              <div className="hlth-consent-item__checkbox" aria-hidden="true">
                {checks[i] && <CheckCircle />}
              </div>
              <span className="hlth-consent-item__text" id={labelId}>{text}</span>
            </div>
          );
        })}
      </div>

      <p className="hlth-consent__progress" role="status" aria-live="polite">
        {t('vitek.consent.progress', { count: checkedCount, total: CONSENT_ITEM_KEYS.length })}
      </p>

      {errorMsg && (
        <div className="hlth-inline-error" role="alert">
          <AlertTriangle aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="hlth-consent__actions">
        <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
          <ArrowLeft aria-hidden="true" />
          {t('vitek.consent.back')}
        </button>
        <button
          className="hlth-btn hlth-btn--primary"
          onClick={handleAccept}
          disabled={!allChecked || submitting}
          style={{ flex: 1 }}
        >
          {submitting ? t('vitek.consent.submitting') : t('vitek.consent.next')}
          <ArrowRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
