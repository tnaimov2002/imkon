/**
 * RecoveryConsentScreen — Screen 2 of the Recovery Pathway
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All consent item texts must be
 * reviewed and approved by a licensed medical lawyer and the platform's
 * legal counsel before production deployment.
 *
 * Multi-part informed consent — each checkbox must be individually checked.
 * No "accept all" shortcut. Consent record stored with timestamp.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, AlertCircle, ShieldAlert } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const CONSENT_KEYS = ['item1', 'item2', 'item3', 'item4', 'item5', 'item6'] as const;

interface RecoveryConsentScreenProps {
  onAccept: (consentId: string) => void;
  onDecline: () => void;
}

export function RecoveryConsentScreen({ onAccept, onDecline }: RecoveryConsentScreenProps) {
  const { t } = useTranslation('recovery');
  const [checked, setChecked] = useState<Record<string, boolean>>(
    Object.fromEntries(CONSENT_KEYS.map(k => [k, false]))
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [declined, setDeclined] = useState(false);

  const allChecked = CONSENT_KEYS.every(k => checked[k]);

  const toggleItem = (key: string) => {
    setError('');
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAccept = async () => {
    if (!allChecked) {
      setError(t('consent.all_required'));
      return;
    }

    setSubmitting(true);
    try {
      const consentItems = CONSENT_KEYS.map(key => ({
        key,
        text: t(`consent.${key}`),
        checked: true,
        checked_at: new Date().toISOString(),
      }));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error: rpcError } = await (supabase.rpc as any)('record_recovery_consent', {
        p_consent_items: consentItems,
        p_consent_version: '1.0',
      });

      if (rpcError) throw rpcError;
      onAccept(data);
    } catch (err) {
      console.error('Consent save error:', err);
      setError('Rozilikni saqlashda xatolik yuz berdi. Qayta urinib ko\'ring.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecline = () => {
    setDeclined(true);
    // Pause briefly to show decline message, then navigate
    setTimeout(() => onDecline(), 2000);
  };

  if (declined) {
    return (
      <div className="recovery-consent" style={{ textAlign: 'center', padding: '48px 24px' }}>
        <ShieldAlert size={48} style={{ color: 'var(--recovery-fg-muted)', marginBottom: 16 }} aria-hidden="true" />
        <p style={{ fontSize: '1rem', color: 'var(--recovery-fg-muted)', lineHeight: 1.6 }}>
          {t('consent.decline_message')}
        </p>
      </div>
    );
  }

  return (
    <div className="recovery-consent">
      <h1 className="recovery-consent__heading">{t('consent.heading')}</h1>
      <p className="recovery-consent__sub">{t('consent.sub')}</p>

      {/* Consent checkboxes */}
      <div className="recovery-consent__items" role="group" aria-label={t('consent.heading')}>
        {CONSENT_KEYS.map((key, i) => (
          <label
            key={key}
            className={`recovery-consent__item ${checked[key] ? 'recovery-consent__item--checked' : ''}`}
            htmlFor={`consent-${key}`}
          >
            <input
              type="checkbox"
              id={`consent-${key}`}
              checked={checked[key]}
              onChange={() => toggleItem(key)}
              className="sr-only"
              aria-describedby={`consent-desc-${key}`}
            />
            <div className="recovery-consent__checkbox" aria-hidden="true">
              {checked[key] && <Check size={14} strokeWidth={3} />}
            </div>
            <span id={`consent-desc-${key}`} className="recovery-consent__text">
              {i + 1}. {t(`consent.${key}`)}
            </span>
          </label>
        ))}
      </div>

      {/* Error message */}
      {error && (
        <div className="recovery-consent__error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="recovery-consent__actions">
        <button
          className="recovery-btn recovery-btn--danger"
          onClick={handleDecline}
          disabled={submitting}
        >
          {t('consent.decline')}
        </button>
        <button
          className="recovery-btn recovery-btn--primary"
          onClick={handleAccept}
          disabled={!allChecked || submitting}
          aria-disabled={!allChecked || submitting}
          style={{ opacity: allChecked && !submitting ? 1 : 0.5 }}
        >
          {submitting ? (
            <>
              <span className="sr-only">Loading</span>
              <span aria-hidden="true">...</span>
            </>
          ) : (
            t('consent.accept')
          )}
        </button>
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
