import { useState, useEffect, useCallback, type ElementType, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  HeartPulse, AlertTriangle, ChevronDown, Phone,
  Printer, Share2, ArrowLeft, Stethoscope,
  MapPin, CheckCircle, Save, MessageSquare,
  ShieldAlert, BookOpen,
} from 'lucide-react';
import {
  type VitekAnalysis,
  getMandatoryDisclaimer,
  saveAnalysisToRecord,
} from '../healthApi';

interface VitekAnalysisResultsProps {
  analysis: VitekAnalysis;
  onBack: () => void;
  onShare: () => void;
  onFindDoctor: (specialty?: string) => void;
  onFindFacility: () => void;
}

/* ── Preparatory breathe screen ── */
function BreatheScreen({ onContinue }: { onContinue: () => void }) {
  const { t } = useTranslation('health');
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) { clearInterval(timer); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="hlth-breathe">
      <div className="hlth-breathe__icon" aria-hidden="true">
        <HeartPulse />
      </div>
      <h1 className="hlth-breathe__title">{t('vitek.results.breathe_title')}</h1>
      <p className="hlth-breathe__text">{t('vitek.results.breathe_text')}</p>
      <button
        className="hlth-btn hlth-btn--primary"
        onClick={onContinue}
        style={{ minWidth: 200 }}
      >
        {countdown > 0
          ? t('vitek.results.breathe_cta_countdown', { count: countdown })
          : t('vitek.results.breathe_cta')}
      </button>
    </div>
  );
}

/* ── Classification Banner ── */
function ClassificationBanner({ classification }: { classification: 'A' | 'B' | 'C' }) {
  const { t } = useTranslation('health');
  return (
    <div className={`hlth-classification hlth-classification--${classification}`}>
      <div className="hlth-classification__letter" aria-hidden="true">{classification}</div>
      <div className="hlth-classification__label">{t(`vitek.results.class_${classification}_label`)}</div>
      <div className="hlth-classification__desc">{t(`vitek.results.class_${classification}_desc`)}</div>
    </div>
  );
}

/* ── Expandable Section ── */
function Section({
  title, icon: Icon, iconBg, children, defaultOpen = false,
}: {
  title: string;
  icon: ElementType;
  iconBg: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="hlth-results__section">
      <button
        type="button"
        className="hlth-results__section-header"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <div className="hlth-results__section-icon" style={{ background: iconBg }} aria-hidden="true">
          <Icon />
        </div>
        <span className="hlth-results__section-title">{title}</span>
        <ChevronDown className={`hlth-results__section-toggle ${open ? 'hlth-results__section-toggle--open' : ''}`} aria-hidden="true" />
      </button>
      {open && <div className="hlth-results__section-body">{children}</div>}
    </div>
  );
}

/**
 * VITEK Analysis Results — renders ONLY from a real persisted analysis row.
 * Surfaces honest low-confidence / failed-safety-validation banners and a real
 * Save action. Fully localized.
 */
export function VitekAnalysisResults({
  analysis,
  onBack,
  onShare,
  onFindDoctor,
  onFindFacility,
}: VitekAnalysisResultsProps) {
  const { t, i18n } = useTranslation('health');
  const [showResults, setShowResults] = useState(false);
  const [checkedQuestions, setCheckedQuestions] = useState<Set<number>>(new Set());
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const toggleQuestion = useCallback((idx: number) => {
    setCheckedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (saveState === 'saving' || saveState === 'saved') return;
    setSaveState('saving');
    const result = await saveAnalysisToRecord(analysis.id);
    if (result.ok) {
      setSaveState('saved');
      toast.success(t('vitek.results.saved'));
    } else {
      setSaveState('idle');
      toast.error(result.backendMissing ? t('vitek.results.save_unavailable') : t('vitek.results.save_error'));
    }
  }, [analysis.id, saveState, t]);

  if (!showResults) {
    return <BreatheScreen onContinue={() => setShowResults(true)} />;
  }

  const conditions = analysis.identified_conditions || [];
  const pathway = analysis.treatment_pathway;
  const specialists = analysis.specialist_recommendations || [];
  const questions = analysis.questions_for_doctor || [];
  const warnings = analysis.warning_signs || [];

  const lowConfidence = typeof analysis.confidence_level === 'number' && analysis.confidence_level < 0.6;
  // safety_validation_passed comes ONLY from the server. If it is explicitly
  // false, warn loudly. (null/undefined → unknown, no false reassurance.)
  const notValidated = analysis.safety_validation_passed === false;

  return (
    <div className="hlth-results">
      {/* Sticky disclaimer bar — LEGAL-REVIEW-REQUIRED before production */}
      <div className="hlth-results__disclaimer-bar" role="note">
        <AlertTriangle aria-hidden="true" />
        <p>{getMandatoryDisclaimer(i18n.language)}</p>
      </div>

      {/* Back + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="hlth-upload__back" onClick={onBack} aria-label={t('vitek.results.back')}>
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} aria-hidden="true" />
        </button>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: '#111827' }}>{t('vitek.results.title')}</h1>
      </div>

      {/* Honesty banners */}
      {notValidated && (
        <div className="hlth-inline-error" role="alert" style={{ marginBottom: '1rem' }}>
          <ShieldAlert aria-hidden="true" />
          <span>{t('vitek.results.not_validated')}</span>
        </div>
      )}
      {lowConfidence && (
        <div className="hlth-inline-warning" role="note" style={{ marginBottom: '1rem' }}>
          <AlertTriangle aria-hidden="true" />
          <span>{t('vitek.results.low_confidence')}</span>
        </div>
      )}

      {analysis.classification && (
        <ClassificationBanner classification={analysis.classification} />
      )}

      {/* Section 1: AI Summary */}
      <Section title={t('vitek.results.summary_title')} icon={BookOpen} iconBg="#eff6ff" defaultOpen>
        <p style={{ fontSize: '0.9375rem', color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
          {analysis.summary || t('vitek.results.summary_empty')}
        </p>
      </Section>

      {/* Section 2: Conditions */}
      {conditions.length > 0 && (
        <Section title={t('vitek.results.conditions_title', { count: conditions.length })} icon={Stethoscope} iconBg="#f5f3ff" defaultOpen>
          {conditions.map((c, i) => (
            <div key={i} className="hlth-condition-card">
              <div className="hlth-condition-card__name">{c.name_user_friendly}</div>
              <div className="hlth-condition-card__medical">
                {c.medical_name} · {c.icd11_code}
              </div>
              <div className="hlth-condition-card__chips">
                <span className={`hlth-chip hlth-chip--severity-${c.severity_level}`}>
                  {c.severity_level === 'mild' ? t('vitek.results.severity_mild')
                    : c.severity_level === 'moderate' ? t('vitek.results.severity_moderate')
                    : t('vitek.results.severity_severe')}
                </span>
                <span className={`hlth-chip ${
                  c.is_potentially_reversible === true ? 'hlth-chip--reversible' :
                  c.is_potentially_reversible === 'partially' ? 'hlth-chip--partial' :
                  'hlth-chip--not-reversible'
                }`}>
                  {c.is_potentially_reversible === true ? t('vitek.results.reversible_yes')
                    : c.is_potentially_reversible === 'partially' ? t('vitek.results.reversible_partial')
                    : t('vitek.results.reversible_no')}
                </span>
              </div>
              <p className="hlth-condition-card__explanation">{c.explanation_for_user}</p>
            </div>
          ))}
        </Section>
      )}

      {/* Section 3: Treatment Pathway */}
      {pathway && pathway.stages && pathway.stages.length > 0 && (
        <Section title={t('vitek.results.treatment_title')} icon={HeartPulse} iconBg="#ecfdf5">
          {pathway.stages.map((stage) => (
            <div
              key={stage.stage_number}
              style={{
                background: '#f9fafb', border: '1px solid #e5e7eb',
                borderRadius: 12, padding: '1rem 1.25rem', marginBottom: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: '#0d9488', color: '#fff', display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.875rem', fontWeight: 700, flexShrink: 0,
                }} aria-hidden="true">
                  {stage.stage_number}
                </div>
                <div>
                  <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#111827' }}>{stage.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{t('vitek.results.duration_label', { value: stage.duration_estimate })}</div>
                </div>
              </div>
              {stage.goals.length > 0 && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', marginBottom: '0.25rem' }}>{t('vitek.results.goals')}</div>
                  <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
                    {stage.goals.map((g, i) => (
                      <li key={i} style={{ fontSize: '0.8125rem', color: '#374151', marginBottom: '0.125rem' }}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {stage.specialist_types_to_consult.length > 0 && (
                <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                  <strong>{t('vitek.results.specialists_label')}</strong> {stage.specialist_types_to_consult.join(', ')}
                </div>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Section 4: Specialist Recommendations */}
      {specialists.length > 0 && (
        <Section title={t('vitek.results.specialists_title', { count: specialists.length })} icon={Stethoscope} iconBg="#e6f4ff">
          {specialists.map((s, i) => (
            <button
              type="button"
              key={i}
              className="hlth-specialist-card"
              onClick={() => onFindDoctor(s.type)}
              style={{ width: '100%', textAlign: 'left' }}
            >
              <div className="hlth-specialist-card__icon" aria-hidden="true"><Stethoscope /></div>
              <div className="hlth-specialist-card__info">
                <div className="hlth-specialist-card__type">{s.type}</div>
                <div className="hlth-specialist-card__reason">{s.reason}</div>
              </div>
              <span className={`hlth-specialist-card__urgency hlth-specialist-card__urgency--${s.urgency}`}>
                {s.urgency === 'immediate' ? t('vitek.results.urgency_immediate')
                  : s.urgency === 'soon' ? t('vitek.results.urgency_soon')
                  : t('vitek.results.urgency_routine')}
              </span>
            </button>
          ))}
          <button className="hlth-btn hlth-btn--secondary hlth-btn--sm" onClick={() => onFindFacility()} style={{ marginTop: '0.75rem' }}>
            <MapPin style={{ width: 14, height: 14 }} aria-hidden="true" /> {t('vitek.results.view_on_map')}
          </button>
        </Section>
      )}

      {/* Section 5: Questions for Doctor */}
      {questions.length > 0 && (
        <Section title={t('vitek.results.questions_title', { count: questions.length })} icon={MessageSquare} iconBg="#faf5ff">
          {questions.map((q, i) => (
            <button
              type="button"
              key={i}
              className="hlth-question"
              onClick={() => toggleQuestion(i)}
              aria-pressed={checkedQuestions.has(i)}
              style={{ width: '100%', textAlign: 'left' }}
            >
              <div className={`hlth-question__check ${checkedQuestions.has(i) ? 'hlth-question__check--done' : ''}`} aria-hidden="true">
                {checkedQuestions.has(i) && <CheckCircle />}
              </div>
              <span className="hlth-question__text" style={{
                textDecoration: checkedQuestions.has(i) ? 'line-through' : 'none',
                opacity: checkedQuestions.has(i) ? 0.6 : 1,
              }}>
                {q}
              </span>
            </button>
          ))}
        </Section>
      )}

      {/* Warning Signs */}
      {warnings.length > 0 && (
        <div className="hlth-warnings" role="note">
          <div className="hlth-warnings__title">
            <ShieldAlert style={{ width: 20, height: 20 }} aria-hidden="true" />
            {t('vitek.results.warnings_title')}
          </div>
          <ul className="hlth-warnings__list">
            {warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      {/* Action buttons */}
      <div className="hlth-results__actions">
        <button className="hlth-btn hlth-btn--primary" onClick={() => onFindDoctor()}>
          <Stethoscope aria-hidden="true" /> {t('vitek.results.discuss_doctor')}
        </button>
        <button className="hlth-btn hlth-btn--secondary" onClick={onShare}>
          <Share2 aria-hidden="true" /> {t('vitek.results.share_doctor')}
        </button>
        <button className="hlth-btn hlth-btn--secondary" onClick={() => window.print()}>
          <Printer aria-hidden="true" /> {t('vitek.results.print')}
        </button>
        <button
          className="hlth-btn hlth-btn--secondary"
          onClick={handleSave}
          disabled={saveState !== 'idle'}
          aria-live="polite"
        >
          {saveState === 'saved' ? <CheckCircle aria-hidden="true" /> : <Save aria-hidden="true" />}
          {saveState === 'saving' ? t('vitek.results.saving')
            : saveState === 'saved' ? t('vitek.results.saved')
            : t('vitek.results.save')}
        </button>
      </div>

      {/* Emergency bar */}
      <div className="hlth-emergency-bar">
        <a href="tel:103" className="hlth-emergency-bar__item">
          <Phone aria-hidden="true" /> {t('vitek.results.emergency_medical')}
        </a>
        <a href="tel:1187" className="hlth-emergency-bar__item">
          <Phone aria-hidden="true" /> {t('vitek.results.emergency_mental')}
        </a>
      </div>
    </div>
  );
}
