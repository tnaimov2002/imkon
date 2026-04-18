/**
 * EmotionalReadinessCheck — Screen 3 of the Recovery Pathway (Optional)
 *
 * Three simple Likert-scale (1-5) questions to check user's
 * emotional readiness. NOT a gate — user can always proceed.
 * If any answer ≤ 2, show gentle prompt with resources.
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: Mental health resource
 * recommendations and crisis flow must be reviewed.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, ShieldAlert, ArrowRight, RotateCcw } from 'lucide-react';

const QUESTIONS = ['q1', 'q2', 'q3'] as const;
const SCALE = [1, 2, 3, 4, 5] as const;
const SCALE_LABELS = ['scale_1', 'scale_2', 'scale_3', 'scale_4', 'scale_5'] as const;

interface EmotionalReadinessCheckProps {
  onContinue: (answers: Record<string, number>) => void;
  onSkip: () => void;
  onWaitAndReturn: () => void;
}

export function EmotionalReadinessCheck({
  onContinue,
  onSkip,
  onWaitAndReturn,
}: EmotionalReadinessCheckProps) {
  const { t } = useTranslation('recovery');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showGentlePrompt, setShowGentlePrompt] = useState(false);

  const allAnswered = QUESTIONS.every(q => answers[q] !== undefined);
  const hasLowScore = Object.values(answers).some(v => v <= 2);
  const avgScore = allAnswered
    ? Math.round(Object.values(answers).reduce((a, b) => a + b, 0) / QUESTIONS.length)
    : null;

  const handleSelect = (question: string, value: number) => {
    const updated = { ...answers, [question]: value };
    setAnswers(updated);

    // Check if all answered and any is low
    const nowAllAnswered = QUESTIONS.every(q => updated[q] !== undefined);
    if (nowAllAnswered) {
      const nowHasLow = Object.values(updated).some(v => v <= 2);
      if (nowHasLow) {
        setShowGentlePrompt(true);
      }
    }
  };

  const handleContinue = () => {
    onContinue(answers);
  };

  return (
    <div className="recovery-readiness">
      <h1 className="recovery-consent__heading">{t('readiness.heading')}</h1>
      <p className="recovery-consent__sub">{t('readiness.sub')}</p>

      {/* Questions */}
      {QUESTIONS.map(qKey => (
        <div key={qKey} className="recovery-readiness__question">
          <p className="recovery-readiness__question-text">{t(`readiness.${qKey}`)}</p>
          <div className="recovery-readiness__scale" role="radiogroup" aria-label={t(`readiness.${qKey}`)}>
            {SCALE.map((val, si) => (
              <button
                key={val}
                type="button"
                className={`recovery-readiness__scale-btn ${answers[qKey] === val ? 'recovery-readiness__scale-btn--active' : ''}`}
                onClick={() => handleSelect(qKey, val)}
                aria-pressed={answers[qKey] === val}
                aria-label={`${val} - ${t(`readiness.${SCALE_LABELS[si]}`)}`}
              >
                <span className="recovery-readiness__scale-num">{val}</span>
                <span className="recovery-readiness__scale-label">{t(`readiness.${SCALE_LABELS[si]}`)}</span>
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Gentle prompt for low scores */}
      {showGentlePrompt && hasLowScore && (
        <div className="recovery-gentle-prompt" role="alert">
          <div className="recovery-gentle-prompt__title">
            <Heart size={18} aria-hidden="true" />
            {t('readiness.gentle_prompt_title')}
          </div>
          <p className="recovery-gentle-prompt__desc">
            {t('readiness.gentle_prompt_desc')}
          </p>
          <div className="recovery-gentle-prompt__actions">
            <button className="recovery-btn recovery-btn--primary" onClick={handleContinue}>
              {t('readiness.continue_anyway')}
            </button>
            <button className="recovery-btn recovery-btn--secondary" onClick={onWaitAndReturn}>
              <RotateCcw size={16} aria-hidden="true" />
              {t('readiness.wait_and_return')}
            </button>
          </div>
        </div>
      )}

      {/* Actions (normal flow, no low scores or not yet shown) */}
      {!(showGentlePrompt && hasLowScore) && (
        <div className="recovery-consent__actions" style={{ marginTop: 24 }}>
          <button className="recovery-btn recovery-btn--ghost" onClick={onSkip}>
            {t('readiness.skip')}
          </button>
          <button
            className="recovery-btn recovery-btn--primary"
            onClick={handleContinue}
            disabled={!allAnswered}
            style={{ opacity: allAnswered ? 1 : 0.5 }}
          >
            {t('welcome.cta_start')}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
