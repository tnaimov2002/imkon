import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, AlertTriangle, Phone, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { insertAssessment, insertCrisisEvent } from './mentalHealthApi';

interface Props { onBack: () => void; onGoCrisis: () => void; }

const PHQ9_KEYS = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9'] as const;
const OPTION_SCORES = [0, 1, 2, 3] as const;
const SELF_HARM_INDEX = 8; // PHQ-9 item 9 (0-based)

type SeverityKey = 'minimal' | 'mild' | 'moderate' | 'moderatelySevere' | 'severe';

function severityKey(score: number): SeverityKey {
  if (score <= 4) return 'minimal';
  if (score <= 9) return 'mild';
  if (score <= 14) return 'moderate';
  if (score <= 19) return 'moderatelySevere';
  return 'severe';
}

const SEVERITY_COLOR: Record<SeverityKey, string> = {
  minimal: '#10b981',
  mild: '#f59e0b',
  moderate: '#f97316',
  moderatelySevere: '#ef4444',
  severe: '#dc2626',
};

export function MentalHealthAssessment({ onBack, onGoCrisis }: Props) {
  const { t } = useTranslation('mental-health');
  const { user } = useAuth();
  const [answers, setAnswers] = useState<(number | null)[]>(Array(9).fill(null));
  const [showResults, setShowResults] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'error' | 'unsaved'>('idle');
  const resultsHeadingRef = useRef<HTMLHeadingElement>(null);
  const selfHarmRef = useRef<HTMLDivElement>(null);
  const crisisLoggedRef = useRef(false);

  const total = answers.reduce<number>((s, a) => s + (a ?? 0), 0);
  const allAnswered = answers.every((a) => a !== null);
  const sevKey = severityKey(total);
  const progress = (answers.filter((a) => a !== null).length / 9) * 100;
  const selfHarmFlag = (answers[SELF_HARM_INDEX] ?? 0) >= 1;

  // Immediately escalate the moment item 9 is answered positively (not gated
  // behind "view results"). This records a crisis event and surfaces the panel.
  const logCrisisEvent = useCallback(async () => {
    if (crisisLoggedRef.current) return;
    crisisLoggedRef.current = true;
    if (!user?.id) return; // RLS-scoped; honest no-op for signed-out preview
    const { ok } = await insertCrisisEvent({
      user_id: user.id,
      event_type: 'suicidal_ideation',
      severity: 'high',
      action_taken: 'phq9_item9_positive_panel_shown',
      called_helpline: false,
    });
    if (ok) {
      toast.warning(t('assessment.crisisLogged'));
    }
  }, [user?.id, t]);

  // Move focus to the crisis panel as soon as it appears (keyboard + SR users).
  useEffect(() => {
    if (selfHarmFlag) {
      void logCrisisEvent();
      requestAnimationFrame(() => selfHarmRef.current?.focus());
    }
  }, [selfHarmFlag, logCrisisEvent]);

  const handleSelect = (qIndex: number, score: number) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[qIndex] = score;
      return next;
    });
  };

  const handleSubmit = async () => {
    if (!allAnswered) return;
    setShowResults(true);
    requestAnimationFrame(() => resultsHeadingRef.current?.focus());

    if (!user?.id) {
      setSaveState('unsaved');
      toast.error(t('assessment.loginToSave'));
      return;
    }

    setSaveState('saving');
    const { ok, error } = await insertAssessment({
      user_id: user.id,
      assessment_type: 'PHQ9',
      answers: { items: answers },
      total_score: total,
      severity: sevKey,
      suicidal_flag: selfHarmFlag,
      crisis_referred: selfHarmFlag,
    });

    if (ok) {
      setSaveState('saved');
      toast.success(t('assessment.saved'));
    } else {
      setSaveState('error');
      toast.error(error ?? t('assessment.saveError'));
    }
  };

  const handleReset = () => {
    setAnswers(Array(9).fill(null));
    setShowResults(false);
    setSaveState('idle');
    crisisLoggedRef.current = false;
  };

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <section className="mh-crisis-bar" aria-label={t('crisisBar.regionLabel')}>
        <span>{t('crisisBar.label')}</span>
        <a href="tel:1187" className="mh-crisis-btn">
          <Phone size={14} aria-hidden="true" /> 1187
        </a>
      </section>

      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('assessment.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', lineHeight: 1.5, marginBottom: '0.5rem' }}>
        {t('assessment.intro')}
      </p>

      <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.72rem', color: '#92400e', marginBottom: '1rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        <AlertTriangle size={13} aria-hidden="true" /> {t('assessment.notDiagnosis')}
      </div>

      <div className="mh-progress-bar" role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100} aria-label={t('assessment.title')}>
        <div className="mh-progress-fill" style={{ width: `${progress}%` }} />
      </div>

      {/* Crisis panel renders the moment item 9 is positive — even before submit. */}
      {selfHarmFlag && (
        <div
          ref={selfHarmRef}
          role="alert"
          aria-live="assertive"
          tabIndex={-1}
          style={{ background: '#fee2e2', borderRadius: '14px', padding: '1rem', border: '2px solid #dc2626', margin: '1rem 0', outline: 'none' }}
        >
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#991b1b', marginBottom: '0.35rem' }}>
            {t('assessment.selfHarmHeading')}
          </div>
          <p style={{ fontSize: '0.82rem', color: '#991b1b', lineHeight: 1.5 }}>{t('assessment.selfHarmBody')}</p>
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem', flexWrap: 'wrap' }}>
            <a href="tel:1187" className="mh-btn mh-btn-danger" style={{ textDecoration: 'none' }}>
              <Phone size={14} aria-hidden="true" /> {t('assessment.callLine')}
            </a>
            <button className="mh-btn mh-btn-outline" onClick={onGoCrisis}>{t('assessment.crisisResources')}</button>
          </div>
        </div>
      )}

      {!showResults ? (
        <>
          {PHQ9_KEYS.map((qKey, i) => (
            <fieldset key={qKey} className={`mh-assessment-q ${answers[i] !== null ? '' : 'active'}`} style={{ border: 'none', padding: '1.5rem', margin: '0 0 0.75rem' }}>
              <legend style={{ fontWeight: 600, fontSize: '0.88rem', color: '#111827', marginBottom: '0.25rem', padding: 0 }}>
                <span style={{ color: '#9ca3af', marginRight: '0.5rem' }}>{i + 1}.</span>
                {t(`phq9.${qKey}`)}
                {i === SELF_HARM_INDEX && (
                  <span className="mh-badge mh-badge-red" style={{ marginLeft: '0.5rem' }}>{t('assessment.important')}</span>
                )}
              </legend>
              <div className="mh-likert" role="radiogroup" aria-label={t(`phq9.${qKey}`)}>
                {OPTION_SCORES.map((score) => {
                  const selected = answers[i] === score;
                  return (
                    <button
                      key={score}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      className={`mh-likert-btn ${selected ? 'selected' : ''}`}
                      onClick={() => handleSelect(i, score)}
                    >
                      {t(`phq9Options.${score}`)}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
          <button className="mh-btn mh-btn-primary" disabled={!allAnswered} onClick={handleSubmit} style={{ width: '100%', marginTop: '1rem' }}>
            {t('assessment.viewResults')}
          </button>
        </>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <div role="status" aria-live="polite" style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center', marginBottom: '1.25rem' }}>
            <h2 ref={resultsHeadingRef} tabIndex={-1} style={{ outline: 'none', fontSize: '0.95rem', fontWeight: 700, color: '#374151', marginBottom: '0.75rem' }}>
              {t('assessment.resultsHeading')}
            </h2>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: SEVERITY_COLOR[sevKey], marginBottom: '0.25rem' }}>
              {t('assessment.scoreOf', { score: total })}
            </div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: SEVERITY_COLOR[sevKey], marginBottom: '0.5rem' }}>
              {t(`severity.${sevKey}`)}
            </div>
            <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.5, marginBottom: '0.5rem' }}>{t(`severity.${sevKey}Text`)}</p>
            <p style={{ fontSize: '0.82rem', color: '#6b7280', lineHeight: 1.5 }}>{t(`severity.${sevKey}Action`)}</p>
          </div>

          {/* Persisted state — honest, never claims success before resolution. */}
          <div role="status" aria-live="polite" style={{ fontSize: '0.75rem', marginBottom: '1rem', display: 'flex', gap: '0.4rem', alignItems: 'center', justifyContent: 'center', color: saveState === 'error' || saveState === 'unsaved' ? '#991b1b' : '#065f46' }}>
            {saveState === 'saving' && (<><Loader2 size={13} className="motion-safe:animate-spin" aria-hidden="true" /> {t('assessment.saving')}</>)}
            {saveState === 'saved' && <span>{t('assessment.saved')}</span>}
            {saveState === 'error' && <span>{t('assessment.saveError')}</span>}
            {saveState === 'unsaved' && <span>{t('assessment.loginToSave')}</span>}
          </div>

          <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.75rem', fontSize: '0.72rem', color: '#92400e', lineHeight: 1.5 }}>
            <AlertTriangle size={13} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {t('assessment.resultDisclaimer')}
          </div>

          <button className="mh-btn mh-btn-outline" onClick={handleReset} style={{ width: '100%', marginTop: '0.75rem' }}>
            {t('assessment.retake')}
          </button>
        </div>
      )}
    </div>
  );
}
