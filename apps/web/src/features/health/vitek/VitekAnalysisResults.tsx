import { useState, useEffect, useCallback } from 'react';
import {
  HeartPulse, AlertTriangle, ChevronDown, Phone,
  Printer, Share2, ArrowLeft, Stethoscope,
  MapPin, CheckCircle, Save, MessageSquare,
  ShieldAlert, BookOpen,
} from 'lucide-react';
import {
  type VitekAnalysis,
  MANDATORY_DISCLAIMER_UZ,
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
      <div className="hlth-breathe__icon">
        <HeartPulse />
      </div>
      <h1 className="hlth-breathe__title">Natijalar tayyor</h1>
      <p className="hlth-breathe__text">
        Iltimos, chuqur nafas oling.
        <br />
        Qanday natija bo'lmasin, biz yoningizdamiz.
      </p>
      <button
        className="hlth-btn hlth-btn--primary"
        onClick={onContinue}
        style={{ minWidth: 200 }}
      >
        {countdown > 0 ? `Natijalarni ko'rish (${countdown})` : "Natijalarni ko'rish"}
      </button>
    </div>
  );
}

/* ── Classification Banner ── */
function ClassificationBanner({ classification }: { classification: 'A' | 'B' | 'C' }) {
  const config = {
    A: { letter: 'A', label: "Aniq yo'nalish mavjud", desc: 'Tahlil natijalariga ko\'ra, davolanish va reabilitatsiya uchun aniq yo\'nalishlar mavjud.' },
    B: { letter: 'B', label: 'Qisman yaxshilanish mumkin', desc: 'Ba\'zi holatlar yaxshilanishi mumkin, boshqalari uchun boshqarish strategiyasi mavjud.' },
    C: { letter: 'C', label: 'Joriy holatni boshqarish', desc: 'Hozirgi holatingizni yaxshi boshqarish va hayot sifatini oshirish uchun choralar mavjud.' },
  };
  const c = config[classification];

  return (
    <div className={`hlth-classification hlth-classification--${classification}`}>
      <div className="hlth-classification__letter">{c.letter}</div>
      <div className="hlth-classification__label">{c.label}</div>
      <div className="hlth-classification__desc">{c.desc}</div>
    </div>
  );
}

/* ── Expandable Section ── */
function Section({
  title, icon: Icon, iconBg, children, defaultOpen = false,
}: {
  title: string;
  icon: React.ElementType;
  iconBg: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="hlth-results__section">
      <div className="hlth-results__section-header" onClick={() => setOpen(!open)}>
        <div className="hlth-results__section-icon" style={{ background: iconBg }}>
          <Icon />
        </div>
        <span className="hlth-results__section-title">{title}</span>
        <ChevronDown className={`hlth-results__section-toggle ${open ? 'hlth-results__section-toggle--open' : ''}`} />
      </div>
      {open && <div className="hlth-results__section-body">{children}</div>}
    </div>
  );
}

/**
 * VITEK Analysis Results — full structured results display.
 * Includes breathe screen, classification, conditions, treatment,
 * specialists, questions, warnings, and emergency contacts.
 */
export function VitekAnalysisResults({
  analysis,
  onBack,
  onShare,
  onFindDoctor,
  onFindFacility,
}: VitekAnalysisResultsProps) {
  const [showResults, setShowResults] = useState(false);
  const [checkedQuestions, setCheckedQuestions] = useState<Set<number>>(new Set());

  const toggleQuestion = useCallback((idx: number) => {
    setCheckedQuestions((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) next.delete(idx);
      else next.add(idx);
      return next;
    });
  }, []);

  if (!showResults) {
    return <BreatheScreen onContinue={() => setShowResults(true)} />;
  }

  const conditions = analysis.identified_conditions || [];
  const pathway = analysis.treatment_pathway;
  const specialists = analysis.specialist_recommendations || [];
  const questions = analysis.questions_for_doctor || [];
  const warnings = analysis.warning_signs || [];

  return (
    <div className="hlth-results">
      {/* Sticky disclaimer bar */}
      {/* LEGAL-REVIEW-REQUIRED before production */}
      <div className="hlth-results__disclaimer-bar">
        <AlertTriangle />
        <p>{MANDATORY_DISCLAIMER_UZ}</p>
      </div>

      {/* Back + title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="hlth-upload__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 20, height: 20, color: '#374151' }} />
        </button>
        <h1 style={{ fontSize: '1.375rem', fontWeight: 700, color: '#111827' }}>Tahlil natijalari</h1>
      </div>

      {/* Classification banner */}
      {analysis.classification && (
        <ClassificationBanner classification={analysis.classification} />
      )}

      {/* Section 1: AI Summary */}
      <Section title="AI xulosasi" icon={BookOpen} iconBg="#eff6ff" defaultOpen>
        <p style={{ fontSize: '0.9375rem', color: '#374151', lineHeight: 1.7 }}>
          {analysis.summary || 'Tahlil natijasi mavjud emas.'}
        </p>
      </Section>

      {/* Section 2: Conditions */}
      {conditions.length > 0 && (
        <Section title={`Aniqlangan holatlar (${conditions.length})`} icon={Stethoscope} iconBg="#f5f3ff" defaultOpen>
          {conditions.map((c, i) => (
            <div key={i} className="hlth-condition-card">
              <div className="hlth-condition-card__name">{c.name_user_friendly}</div>
              <div className="hlth-condition-card__medical">
                {c.medical_name} · {c.icd11_code}
              </div>
              <div className="hlth-condition-card__chips">
                <span className={`hlth-chip hlth-chip--severity-${c.severity_level}`}>
                  {c.severity_level === 'mild' ? 'Yengil' : c.severity_level === 'moderate' ? "O'rtacha" : 'Og\'ir'}
                </span>
                <span className={`hlth-chip ${
                  c.is_potentially_reversible === true ? 'hlth-chip--reversible' :
                  c.is_potentially_reversible === 'partially' ? 'hlth-chip--partial' :
                  'hlth-chip--not-reversible'
                }`}>
                  {c.is_potentially_reversible === true ? 'Teskari qaytarilishi mumkin' :
                   c.is_potentially_reversible === 'partially' ? 'Qisman' : 'Doimiy'}
                </span>
              </div>
              <p className="hlth-condition-card__explanation">{c.explanation_for_user}</p>
            </div>
          ))}
        </Section>
      )}

      {/* Section 3: Treatment Pathway */}
      {pathway && pathway.stages && pathway.stages.length > 0 && (
        <Section title="Davolanish yo'li" icon={HeartPulse} iconBg="#ecfdf5">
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
                }}>
                  {stage.stage_number}
                </div>
                <div>
                  <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: '#111827' }}>{stage.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Taxminan: {stage.duration_estimate}</div>
                </div>
              </div>
              {stage.goals.length > 0 && (
                <div style={{ marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', marginBottom: '0.25rem' }}>Maqsadlar:</div>
                  <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
                    {stage.goals.map((g, i) => (
                      <li key={i} style={{ fontSize: '0.8125rem', color: '#374151', marginBottom: '0.125rem' }}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
              {stage.specialist_types_to_consult.length > 0 && (
                <div style={{ fontSize: '0.8125rem', color: '#6b7280' }}>
                  <strong>Mutaxassislar:</strong> {stage.specialist_types_to_consult.join(', ')}
                </div>
              )}
            </div>
          ))}
        </Section>
      )}

      {/* Section 4: Specialist Recommendations */}
      {specialists.length > 0 && (
        <Section title={`Tavsiya etilgan mutaxassislar (${specialists.length})`} icon={Stethoscope} iconBg="#e6f4ff">
          {specialists.map((s, i) => (
            <div key={i} className="hlth-specialist-card" onClick={() => onFindDoctor(s.type)}>
              <div className="hlth-specialist-card__icon"><Stethoscope /></div>
              <div className="hlth-specialist-card__info">
                <div className="hlth-specialist-card__type">{s.type}</div>
                <div className="hlth-specialist-card__reason">{s.reason}</div>
              </div>
              <span className={`hlth-specialist-card__urgency hlth-specialist-card__urgency--${s.urgency}`}>
                {s.urgency === 'immediate' ? 'Zudlik bilan' : s.urgency === 'soon' ? 'Tez orada' : 'Odatiy'}
              </span>
            </div>
          ))}
          <button className="hlth-btn hlth-btn--secondary hlth-btn--sm" onClick={() => onFindFacility()} style={{ marginTop: '0.75rem' }}>
            <MapPin style={{ width: 14, height: 14 }} /> Xaritada ko'rish
          </button>
        </Section>
      )}

      {/* Section 5: Questions for Doctor */}
      {questions.length > 0 && (
        <Section title={`Shifokorga savollar (${questions.length})`} icon={MessageSquare} iconBg="#faf5ff">
          {questions.map((q, i) => (
            <div key={i} className="hlth-question" onClick={() => toggleQuestion(i)}>
              <div className={`hlth-question__check ${checkedQuestions.has(i) ? 'hlth-question__check--done' : ''}`}>
                {checkedQuestions.has(i) && <CheckCircle />}
              </div>
              <span className="hlth-question__text" style={{
                textDecoration: checkedQuestions.has(i) ? 'line-through' : 'none',
                opacity: checkedQuestions.has(i) ? 0.6 : 1,
              }}>
                {q}
              </span>
            </div>
          ))}
        </Section>
      )}

      {/* Warning Signs */}
      {warnings.length > 0 && (
        <div className="hlth-warnings">
          <div className="hlth-warnings__title">
            <ShieldAlert style={{ width: 20, height: 20 }} />
            Shularni sezsangiz darhol 103 ga qo'ng'iroq qiling
          </div>
          <ul className="hlth-warnings__list">
            {warnings.map((w, i) => <li key={i}>{w}</li>)}
          </ul>
        </div>
      )}

      {/* Action buttons */}
      <div className="hlth-results__actions">
        <button className="hlth-btn hlth-btn--primary" onClick={() => onFindDoctor()}>
          <Stethoscope /> Shifokor bilan muhokama qilish
        </button>
        <button className="hlth-btn hlth-btn--secondary" onClick={onShare}>
          <Share2 /> Shifokorim bilan baham ko'rish
        </button>
        <button className="hlth-btn hlth-btn--secondary" onClick={() => window.print()}>
          <Printer /> Rejani chop etish
        </button>
        <button className="hlth-btn hlth-btn--secondary">
          <Save /> Xotirada saqlash
        </button>
      </div>

      {/* Emergency bar */}
      <div className="hlth-emergency-bar">
        <a href="tel:103" className="hlth-emergency-bar__item">
          <Phone /> Shoshilinch yordam: 103
        </a>
        <a href="tel:1187" className="hlth-emergency-bar__item">
          <Phone /> Ruhiy yordam: 1187
        </a>
      </div>
    </div>
  );
}
