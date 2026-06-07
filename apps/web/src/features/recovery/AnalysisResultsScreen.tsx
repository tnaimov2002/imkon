/**
 * AnalysisResultsScreen — AI analysis results presentation
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All classification labels,
 * descriptions, recommendation framing, and disclaimers must be
 * reviewed by medical legal counsel.
 *
 * Renders ONLY real results fetched from recovery.analyses via
 * getAnalysisStatus(analysisId). There is no demo/fallback clinical content:
 * if the analysis is missing, not completed, or fails to load, an honest
 * loading / error / empty state is shown instead.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp, AlertTriangle, Stethoscope, Building, HelpCircle,
  AlertCircle, Share2, RefreshCw, ShieldAlert, Check,
  ChevronDown, ChevronUp, Clock,
} from 'lucide-react';
import { Skeleton } from '@/components/ui';
import * as api from './recoveryApi';
import type { AnalysisResult } from './recoveryApi';

const CLASS_COLORS = {
  A: { bg: '#ecfdf5', border: '#a7f3d0', text: '#059669', icon: '#059669' },
  B: { bg: '#eff6ff', border: '#93c5fd', text: '#2563eb', icon: '#2563eb' },
  C: { bg: '#fef3c7', border: '#fde68a', text: '#d97706', icon: '#d97706' },
} as const;

interface AnalysisResultsScreenProps {
  analysisId: string;
  onShareWithDoctor: () => void;
  onNewAnalysis: () => void;
  onViewProgress: () => void;
}

type LoadState = 'loading' | 'ready' | 'error' | 'empty';

export function AnalysisResultsScreen({
  analysisId,
  onShareWithDoctor,
  onNewAnalysis,
  onViewProgress,
}: AnalysisResultsScreenProps) {
  const { t } = useTranslation('recovery');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(['conditions', 'recovery', 'treatment'])
  );
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [state, setState] = useState<LoadState>('loading');

  const load = useCallback(async () => {
    if (!analysisId || analysisId === 'demo') {
      setState('empty');
      return;
    }
    setState('loading');
    try {
      const result = await api.getAnalysisStatus(analysisId);
      if (result.status !== 'completed') {
        setAnalysis(result);
        setState('empty');
        return;
      }
      setAnalysis(result);
      setState('ready');
    } catch {
      setState('error');
    }
  }, [analysisId]);

  useEffect(() => {
    void load();
  }, [load]);

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const isExpanded = (key: string) => expandedSections.has(key);

  // ── Loading ──
  if (state === 'loading') {
    return (
      <div className="recovery-results" aria-busy="true">
        <span className="sr-only" role="status">{t('loading')}</span>
        <Skeleton className="h-8 w-2/3 mb-3" />
        <Skeleton className="h-4 w-full mb-6" />
        <Skeleton className="h-28 w-full mb-4 rounded-2xl" />
        <Skeleton className="h-14 w-full mb-2 rounded-xl" />
        <Skeleton className="h-14 w-full mb-2 rounded-xl" />
        <Skeleton className="h-14 w-full mb-2 rounded-xl" />
      </div>
    );
  }

  // ── Error ──
  if (state === 'error') {
    return (
      <div className="recovery-results">
        <div className="recovery-processing__card" style={{ textAlign: 'center' }}>
          <div className="recovery-processing__icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <AlertTriangle size={48} aria-hidden="true" />
          </div>
          <h1 className="recovery-consent__heading">{t('results.load_error_heading')}</h1>
          <p className="recovery-consent__sub" role="alert">{t('results.load_error')}</p>
          <button className="recovery-btn recovery-btn--primary" onClick={() => void load()} style={{ margin: '0 auto' }}>
            <RefreshCw size={16} aria-hidden="true" />
            {t('results.retry')}
          </button>
        </div>
      </div>
    );
  }

  // ── Empty / not completed ──
  if (state === 'empty' || !analysis || analysis.classification === null) {
    return (
      <div className="recovery-results">
        <div className="recovery-processing__card" style={{ textAlign: 'center' }}>
          <div className="recovery-processing__icon">
            <Stethoscope size={48} aria-hidden="true" />
          </div>
          <h1 className="recovery-consent__heading">{t('results.empty_heading')}</h1>
          <p className="recovery-consent__sub">{t('results.empty_desc')}</p>
          <button className="recovery-btn recovery-btn--primary" onClick={onNewAnalysis} style={{ margin: '0 auto' }}>
            <RefreshCw size={16} aria-hidden="true" />
            {t('results.new_analysis')}
          </button>
        </div>
        <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 16 }}>
          <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
          <span>{t('crisis_banner')}</span>
        </div>
      </div>
    );
  }

  const classification = analysis.classification;
  const classColor = CLASS_COLORS[classification];
  const confidence = analysis.classification_confidence ?? 0;
  const conditions = analysis.identified_conditions ?? [];
  const potential = analysis.recovery_potential_assessment ?? { overall_score: 0, areas: [] };
  const treatment = analysis.treatment_plan ?? [];
  const specialists = analysis.specialist_recommendations ?? [];
  const facilities = analysis.facility_recommendations ?? [];
  const questions = analysis.questions_for_doctor ?? [];
  const warnings = analysis.warning_signs ?? [];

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
            {classification}
          </div>
          <div>
            <h2 className="recovery-results__class-title" style={{ color: classColor.text }}>
              {t(`results.class_${classification}`)}
            </h2>
            <p className="recovery-results__class-desc">
              {t(`results.class_${classification}_desc`)}
            </p>
          </div>
        </div>
        <div className="recovery-results__class-confidence">
          <span style={{ fontSize: '0.75rem', color: 'var(--recovery-fg-muted)' }}>
            {t('results.confidence', { value: confidence })}
          </span>
          <div className="recovery-results__confidence-bar">
            <div
              className="recovery-results__confidence-fill"
              style={{ width: `${confidence}%`, background: classColor.icon }}
            />
          </div>
        </div>
      </div>

      {/* Conditions */}
      {conditions.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('conditions')} aria-expanded={isExpanded('conditions')}>
            <Stethoscope size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
            <span>{t('results.conditions')}</span>
            <span className="recovery-results__section-count">{conditions.length}</span>
            {isExpanded('conditions') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('conditions') && (
            <div className="recovery-results__section-body">
              {conditions.map((c, i) => (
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
      )}

      {/* Recovery potential */}
      {potential.areas.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('recovery')} aria-expanded={isExpanded('recovery')}>
            <TrendingUp size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
            <span>{t('results.recovery_potential')}</span>
            <span className="recovery-results__section-count">{potential.overall_score}%</span>
            {isExpanded('recovery') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('recovery') && (
            <div className="recovery-results__section-body">
              {potential.areas.map((area, i) => (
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
      )}

      {/* Treatment plan */}
      {treatment.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('treatment')} aria-expanded={isExpanded('treatment')}>
            <Check size={18} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
            <span>{t('results.treatment_plan')}</span>
            <span className="recovery-results__section-count">{treatment.length}</span>
            {isExpanded('treatment') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('treatment') && (
            <div className="recovery-results__section-body">
              {treatment.map((step) => (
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
      )}

      {/* Specialists */}
      {specialists.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('specialists')} aria-expanded={isExpanded('specialists')}>
            <Stethoscope size={18} style={{ color: '#7c3aed' }} aria-hidden="true" />
            <span>{t('results.specialist_recs')}</span>
            <span className="recovery-results__section-count">{specialists.length}</span>
            {isExpanded('specialists') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('specialists') && (
            <div className="recovery-results__section-body">
              {specialists.map((spec, i) => (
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
      )}

      {/* Facilities */}
      {facilities.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('facilities')} aria-expanded={isExpanded('facilities')}>
            <Building size={18} style={{ color: '#0891b2' }} aria-hidden="true" />
            <span>{t('results.facility_recs')}</span>
            <span className="recovery-results__section-count">{facilities.length}</span>
            {isExpanded('facilities') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('facilities') && (
            <div className="recovery-results__section-body">
              {facilities.map((fac, i) => (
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
      )}

      {/* Questions for doctor */}
      {questions.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('questions')} aria-expanded={isExpanded('questions')}>
            <HelpCircle size={18} style={{ color: '#d97706' }} aria-hidden="true" />
            <span>{t('results.questions_for_doctor')}</span>
            <span className="recovery-results__section-count">{questions.length}</span>
            {isExpanded('questions') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('questions') && (
            <div className="recovery-results__section-body">
              <ul className="recovery-results__questions-list">
                {questions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Warning signs */}
      {warnings.length > 0 && (
        <div className="recovery-results__section">
          <button className="recovery-results__section-header" onClick={() => toggleSection('warnings')} aria-expanded={isExpanded('warnings')}>
            <AlertCircle size={18} style={{ color: '#ef4444' }} aria-hidden="true" />
            <span>{t('results.warning_signs')}</span>
            <span className="recovery-results__section-count">{warnings.length}</span>
            {isExpanded('warnings') ? <ChevronUp size={16} aria-hidden="true" /> : <ChevronDown size={16} aria-hidden="true" />}
          </button>
          {isExpanded('warnings') && (
            <div className="recovery-results__section-body" style={{ background: '#fef2f2', borderColor: '#fecaca' }}>
              <ul className="recovery-results__warnings-list">
                {warnings.map((w, i) => (
                  <li key={i}>
                    <AlertTriangle size={14} style={{ color: '#ef4444', flexShrink: 0 }} aria-hidden="true" />
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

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

      {/* Disclaimer (prefer the analysis' own mandatory disclaimer when present) */}
      <p className="recovery-disclaimer" role="note" style={{ marginTop: 24 }}>
        {analysis.mandatory_disclaimer || t('disclaimer')}
      </p>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 16 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
