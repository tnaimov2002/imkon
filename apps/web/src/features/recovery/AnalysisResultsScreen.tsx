/**
 * AnalysisResultsScreen — AI analysis results presentation
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All classification labels,
 * descriptions, recommendation framing, and disclaimers must be
 * reviewed by medical legal counsel.
 *
 * Shows classification (A/B/C), identified conditions, treatment
 * plan, specialist recommendations, questions for doctor, and
 * warning signs. Includes doctor sharing functionality.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp, AlertTriangle, Stethoscope, Building, HelpCircle,
  AlertCircle, Share2, Download, RefreshCw, ShieldAlert, Check,
  ChevronDown, ChevronUp, Clock,
} from 'lucide-react';

interface AnalysisData {
  id: string;
  classification: 'A' | 'B' | 'C';
  classification_confidence: number;
  identified_conditions: Array<{ name: string; severity: string; notes: string }>;
  recovery_potential_assessment: {
    overall_score: number;
    areas: Array<{ area: string; potential: string; description: string }>;
  };
  treatment_plan: Array<{ step: number; title: string; description: string; timeline: string }>;
  specialist_recommendations: Array<{ type: string; reason: string; priority: string }>;
  facility_recommendations: Array<{ name: string; type: string; location: string }>;
  questions_for_doctor: string[];
  warning_signs: string[];
  mandatory_disclaimer: string;
  completed_at: string;
}

// Demo data for development
const DEMO_ANALYSIS: AnalysisData = {
  id: 'demo-001',
  classification: 'B',
  classification_confidence: 72,
  identified_conditions: [
    { name: "Bola falaji (Cerebral Palsy)", severity: "O'rtacha", notes: "Spastik diplegia turi" },
    { name: "Mushak gipertoniyasi", severity: "Engil", notes: "Past oyoqlarda" },
  ],
  recovery_potential_assessment: {
    overall_score: 65,
    areas: [
      { area: "Harakatlanish", potential: "Yuqori", description: "Fizioterapiya va botoks injeksiyalari bilan sezilarli yaxshilanish mumkin" },
      { area: "Nutq", potential: "O'rtacha", description: "Logoped bilan ishlash tavsiya etiladi" },
      { area: "Kundalik faoliyat", potential: "Yuqori", description: "Maxsus jihozlar bilan mustaqillik oshishi mumkin" },
    ],
  },
  treatment_plan: [
    { step: 1, title: "Fizioterapiya kursini boshlash", description: "Haftasiga 3 marta, 3 oy davomida", timeline: "1-3 oy" },
    { step: 2, title: "Ortopedik baholash", description: "Maxsus poyabzal va ortez kerakligi", timeline: "1 oy ichida" },
    { step: 3, title: "Botoks injeksiyasi — baholash", description: "Nevrolog maslahati bilan", timeline: "2-3 oy" },
    { step: 4, title: "Reabilitatsiya markazi", description: "Intensiv kurs (2-4 hafta)", timeline: "4-6 oy" },
  ],
  specialist_recommendations: [
    { type: "Nevrolog", reason: "Spastikani boshqarish", priority: "Yuqori" },
    { type: "Fizioterapevt", reason: "Harakatlanish rejasi", priority: "Yuqori" },
    { type: "Ortoped", reason: "Suyak-mushak tizimi", priority: "O'rtacha" },
    { type: "Logoped", reason: "Nutq rivojlantirish", priority: "O'rtacha" },
  ],
  facility_recommendations: [
    { name: "Toshkent shahar reabilitatsiya markazi", type: "Davlat", location: "Toshkent" },
    { name: "Bolalar nevrologiya instituti", type: "Davlat", location: "Toshkent" },
  ],
  questions_for_doctor: [
    "Botoks injeksiyasi menga mos keladimi?",
    "Qanday fizioterapiya mashqlari eng samarali?",
    "Operatsiya kerak bo'lishi mumkinmi?",
    "Dori-darmonlar rejimini o'zgartirish kerakmi?",
  ],
  warning_signs: [
    "Og'riqning keskin kuchayishi",
    "Mushak spazmlari tezlashishi",
    "Yutish qiyinlashishi",
    "Ko'rish yoki eshitish o'zgarishlari",
  ],
  mandatory_disclaimer: "Bu AI tahlili shifokor tashxisi o'rnini bosa olmaydi.",
  completed_at: new Date().toISOString(),
};

const CLASS_COLORS = {
  A: { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', icon: '#059669' },
  B: { bg: '#eff6ff', border: '#93c5fd', text: '#2563eb', icon: '#2563eb' },
  C: { bg: '#fef3c7', border: '#fde68a', text: '#d97706', icon: '#d97706' },
};

interface AnalysisResultsScreenProps {
  analysisId: string;
  onShareWithDoctor: () => void;
  onNewAnalysis: () => void;
  onViewProgress: () => void;
}

export function AnalysisResultsScreen({
  analysisId,
  onShareWithDoctor,
  onNewAnalysis,
  onViewProgress,
}: AnalysisResultsScreenProps) {
  const { t } = useTranslation('recovery');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['classification', 'conditions', 'treatment'])
  );

  // In production, fetch from DB via analysisId
  const analysis = DEMO_ANALYSIS;
  const classColor = CLASS_COLORS[analysis.classification];

  const toggleSection = (key: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isExpanded = (key: string) => expandedSections.has(key);

  return (
    <div className="recovery-results">
      <h1 className="recovery-consent__heading">{t('results.heading')}</h1>
      <p className="recovery-consent__sub">{t('results.sub')}</p>

      {/* Classification card */}
      <div
        className="recovery-results__classification"
        style={{ background: classColor.bg, borderColor: classColor.border }}
      >
        <div className="recovery-results__class-header">
          <div className="recovery-results__class-letter" style={{ background: classColor.icon }}>
            {analysis.classification}
          </div>
          <div>
            <h2 className="recovery-results__class-title" style={{ color: classColor.text }}>
              {t(`results.class_${analysis.classification}`)}
            </h2>
            <p className="recovery-results__class-desc">
              {t(`results.class_${analysis.classification}_desc`)}
            </p>
          </div>
        </div>
        <div className="recovery-results__class-confidence">
          <span style={{ fontSize: '0.75rem', color: 'var(--recovery-fg-muted)' }}>
            {t('results.confidence', { value: analysis.classification_confidence })}
          </span>
          <div className="recovery-results__confidence-bar">
            <div
              className="recovery-results__confidence-fill"
              style={{ width: `${analysis.classification_confidence}%`, background: classColor.icon }}
            />
          </div>
        </div>
      </div>

      {/* Collapsible sections */}
      {/* Conditions */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('conditions')}>
          <Stethoscope size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <span>{t('results.conditions')}</span>
          <span className="recovery-results__section-count">{analysis.identified_conditions.length}</span>
          {isExpanded('conditions') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('conditions') && (
          <div className="recovery-results__section-body">
            {analysis.identified_conditions.map((c, i) => (
              <div key={i} className="recovery-results__condition-item">
                <div className="recovery-results__condition-name">{c.name}</div>
                <div className="recovery-results__condition-meta">
                  <span className="recovery-results__severity-badge">{c.severity}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--recovery-fg-muted)' }}>{c.notes}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recovery potential */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('recovery')}>
          <TrendingUp size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <span>{t('results.recovery_potential')}</span>
          <span className="recovery-results__section-count">{analysis.recovery_potential_assessment.overall_score}%</span>
          {isExpanded('recovery') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('recovery') && (
          <div className="recovery-results__section-body">
            {analysis.recovery_potential_assessment.areas.map((area, i) => (
              <div key={i} className="recovery-results__potential-item">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{area.area}</span>
                  <span className={`recovery-results__potential-badge recovery-results__potential-badge--${area.potential.toLowerCase().replace(/[^a-z]/g, '')}`}>
                    {area.potential}
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--recovery-fg-muted)', margin: '4px 0 0', lineHeight: 1.5 }}>
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Treatment plan */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('treatment')}>
          <Check size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <span>{t('results.treatment_plan')}</span>
          <span className="recovery-results__section-count">{analysis.treatment_plan.length}</span>
          {isExpanded('treatment') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('treatment') && (
          <div className="recovery-results__section-body">
            {analysis.treatment_plan.map((step) => (
              <div key={step.step} className="recovery-results__plan-step">
                <div className="recovery-results__plan-step-num">{step.step}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{step.title}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--recovery-fg-muted)', lineHeight: 1.5 }}>{step.description}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--recovery-primary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Clock size={12} aria-hidden="true" /> {step.timeline}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Specialists */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('specialists')}>
          <Stethoscope size={18} style={{ color: '#7c3aed' }} aria-hidden="true" />
          <span>{t('results.specialist_recs')}</span>
          <span className="recovery-results__section-count">{analysis.specialist_recommendations.length}</span>
          {isExpanded('specialists') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('specialists') && (
          <div className="recovery-results__section-body">
            {analysis.specialist_recommendations.map((spec, i) => (
              <div key={i} className="recovery-results__specialist-item">
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{spec.type}</span>
                <span style={{ fontSize: '0.8125rem', color: 'var(--recovery-fg-muted)' }}>{spec.reason}</span>
                <span className={`recovery-results__priority-badge recovery-results__priority-badge--${spec.priority.toLowerCase().replace(/[^a-z]/g, '')}`}>
                  {spec.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Facilities */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('facilities')}>
          <Building size={18} style={{ color: '#0891b2' }} aria-hidden="true" />
          <span>{t('results.facility_recs')}</span>
          <span className="recovery-results__section-count">{analysis.facility_recommendations.length}</span>
          {isExpanded('facilities') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('facilities') && (
          <div className="recovery-results__section-body">
            {analysis.facility_recommendations.map((fac, i) => (
              <div key={i} className="recovery-results__facility-item">
                <span style={{ fontWeight: 600, fontSize: '0.875rem' }}>{fac.name}</span>
                <div style={{ display: 'flex', gap: 8, fontSize: '0.75rem', color: 'var(--recovery-fg-muted)' }}>
                  <span>{fac.type}</span>
                  <span>• {fac.location}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Questions for doctor */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('questions')}>
          <HelpCircle size={18} style={{ color: '#d97706' }} aria-hidden="true" />
          <span>{t('results.questions_for_doctor')}</span>
          <span className="recovery-results__section-count">{analysis.questions_for_doctor.length}</span>
          {isExpanded('questions') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('questions') && (
          <div className="recovery-results__section-body">
            <ul className="recovery-results__questions-list">
              {analysis.questions_for_doctor.map((q, i) => (
                <li key={i}>{q}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Warning signs */}
      <div className="recovery-results__section">
        <button className="recovery-results__section-header" onClick={() => toggleSection('warnings')}>
          <AlertCircle size={18} style={{ color: '#ef4444' }} aria-hidden="true" />
          <span>{t('results.warning_signs')}</span>
          <span className="recovery-results__section-count">{analysis.warning_signs.length}</span>
          {isExpanded('warnings') ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
        {isExpanded('warnings') && (
          <div className="recovery-results__section-body" style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
            <ul className="recovery-results__warnings-list">
              {analysis.warning_signs.map((w, i) => (
                <li key={i}>
                  <AlertTriangle size={14} style={{ color: '#ef4444', flexShrink: 0 }} aria-hidden="true" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Action buttons */}
      <div className="recovery-results__actions">
        <button className="recovery-btn recovery-btn--primary" onClick={onShareWithDoctor}>
          <Share2 size={16} aria-hidden="true" />
          {t('results.share_with_doctor')}
        </button>
        <button className="recovery-btn recovery-btn--secondary" onClick={onViewProgress}>
          <TrendingUp size={16} aria-hidden="true" />
          {t('progress.heading')}
        </button>
        <button className="recovery-btn recovery-btn--ghost" onClick={onNewAnalysis}>
          <RefreshCw size={16} aria-hidden="true" />
          {t('results.new_analysis')}
        </button>
      </div>

      {/* Disclaimer */}
      <p className="recovery-disclaimer" role="note" style={{ marginTop: 24 }}>
        {t('disclaimer')}
      </p>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 16 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
