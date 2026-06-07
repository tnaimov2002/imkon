import { useState, useCallback } from 'react';
import { CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';
import { logConsent } from '../healthApi';
import { useAuth } from '@/features/auth/AuthProvider';

interface VitekConsentScreenProps {
  onAccept: () => void;
  onBack: () => void;
  userId: string;
}

const CONSENT_ITEMS = [
  'Men tibbiy hujjatlarimni IMKON AI tahlili uchun topshirishga roziman',
  'Men tushunaman, AI tahlili tibbiy tashxis emas',
  'Men tushunaman, barcha natijalar uchun shifokor tasdig\'i zarur',
  'Men tushunaman, ma\'lumotlarim AES-256 bilan shifrlanadi',
  'Men xohlagan paytda ma\'lumotlarimni o\'chira olaman',
  'Men 18 yoshdan kattaman yoki vasiy roziligi bilan foydalanyapman',
];

/**
 * VITEK Consent Screen — 6 individual checkboxes, all must be checked.
 * Consent is stored in audit log with text hash, IP, user agent.
 */
export function VitekConsentScreen({ onAccept, onBack, userId }: VitekConsentScreenProps) {
  const [checks, setChecks] = useState<boolean[]>(new Array(CONSENT_ITEMS.length).fill(false));
  const [submitting, setSubmitting] = useState(false);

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

    // Log consent to audit table
    await logConsent(userId, CONSENT_ITEMS);

    setSubmitting(false);
    onAccept();
  }, [allChecked, submitting, userId, onAccept]);

  return (
    <div className="hlth-consent">
      <h1 className="hlth-consent__title">AI tahlil uchun rozilik</h1>
      <p className="hlth-consent__subtitle">
        Davom etish uchun quyidagi barcha bandlarni o'qib, tasdiqlang
      </p>

      <div className="hlth-consent__list">
        {CONSENT_ITEMS.map((text, i) => (
          <div
            key={i}
            className={`hlth-consent-item ${checks[i] ? 'hlth-consent-item--checked' : ''}`}
            onClick={() => toggleCheck(i)}
            role="checkbox"
            aria-checked={checks[i]}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCheck(i);
              }
            }}
          >
            <div className="hlth-consent-item__checkbox">
              {checks[i] && <CheckCircle />}
            </div>
            <span className="hlth-consent-item__text">{text}</span>
          </div>
        ))}
      </div>

      <p className="hlth-consent__progress">
        {checkedCount} / {CONSENT_ITEMS.length} tasdiqlangan
      </p>

      <div className="hlth-consent__actions">
        <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
          <ArrowLeft />
          Orqaga
        </button>
        <button
          className="hlth-btn hlth-btn--primary"
          onClick={handleAccept}
          disabled={!allChecked || submitting}
          style={{ flex: 1 }}
        >
          {submitting ? 'Yuklanmoqda...' : 'Keyingi'}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
