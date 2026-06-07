import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  HeartPulse, AlertTriangle, Stethoscope, MessageSquare,
  ShieldAlert, BookOpen,
} from 'lucide-react';
import {
  getSharedAnalysis, getMandatoryDisclaimer,
  type VitekAnalysis,
} from '../healthApi';
import '../health.css';

type ViewerState = 'loading' | 'ok' | 'not_found' | 'unavailable';

/**
 * VitekShareViewer — PUBLIC read-only viewer for a shared VITEK analysis.
 *
 * Resolves the analysis by the URL token via getSharedAnalysis (a SECURITY
 * DEFINER RPC). Renders honest loading / not-found / unavailable states and
 * shows the mandatory disclaimer. Requires a public route to be registered (see
 * shared-requests-health.md).
 */
export function VitekShareViewer() {
  const { token } = useParams<{ token: string }>();
  const { t, i18n } = useTranslation('health');
  const [state, setState] = useState<ViewerState>('loading');
  const [analysis, setAnalysis] = useState<VitekAnalysis | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setState('not_found'); return; }
    let cancelled = false;
    (async () => {
      const result = await getSharedAnalysis(token);
      if (cancelled) return;
      if (result.state === 'ok' && result.analysis) {
        setAnalysis(result.analysis);
        setExpiresAt(result.expiresAt);
        setState('ok');
      } else if (result.state === 'unavailable') {
        setState('unavailable');
      } else {
        setState('not_found');
      }
    })();
    return () => { cancelled = true; };
  }, [token]);

  if (state === 'loading') {
    return (
      <div className="hlth-viewer">
        <div className="hlth-list" aria-busy="true">
          {[0, 1, 2].map((i) => <div key={i} className="hlth-skeleton-card" />)}
        </div>
        <p className="hlth-sr-only" role="status" aria-live="polite">{t('vitek.viewer.loading')}</p>
      </div>
    );
  }

  if (state === 'not_found') {
    return (
      <div className="hlth-viewer">
        <div className="hlth-state" role="alert">
          <AlertTriangle aria-hidden="true" />
          <h1 className="hlth-state__title">{t('vitek.viewer.not_found_title')}</h1>
          <p>{t('vitek.viewer.not_found_desc')}</p>
        </div>
      </div>
    );
  }

  if (state === 'unavailable') {
    return (
      <div className="hlth-viewer">
        <div className="hlth-state" role="status">
          <AlertTriangle aria-hidden="true" />
          <h1 className="hlth-state__title">{t('vitek.viewer.unavailable_title')}</h1>
          <p>{t('vitek.viewer.unavailable_desc')}</p>
        </div>
      </div>
    );
  }

  if (!analysis) return null;

  const conditions = analysis.identified_conditions || [];
  const specialists = analysis.specialist_recommendations || [];
  const questions = analysis.questions_for_doctor || [];
  const warnings = analysis.warning_signs || [];

  return (
    <div className="hlth-viewer">
      <div className="hlth-results">
        {/* Mandatory disclaimer */}
        <div className="hlth-results__disclaimer-bar" role="note">
          <AlertTriangle aria-hidden="true" />
          <p>{getMandatoryDisclaimer(i18n.language)}</p>
        </div>

        <header className="hlth-viewer__header">
          <div className="hlth-viewer__icon" aria-hidden="true"><HeartPulse /></div>
          <h1 className="hlth-viewer__title">{t('vitek.viewer.title')}</h1>
          <p className="hlth-viewer__subtitle">{t('vitek.viewer.subtitle')}</p>
          {expiresAt && (
            <p className="hlth-viewer__expires">{t('vitek.viewer.expires', { date: new Date(expiresAt).toLocaleDateString() })}</p>
          )}
        </header>

        {analysis.classification && (
          <div className={`hlth-classification hlth-classification--${analysis.classification}`}>
            <div className="hlth-classification__letter" aria-hidden="true">{analysis.classification}</div>
            <div className="hlth-classification__label">{t(`vitek.results.class_${analysis.classification}_label`)}</div>
            <div className="hlth-classification__desc">{t(`vitek.results.class_${analysis.classification}_desc`)}</div>
          </div>
        )}

        {/* Summary */}
        <div className="hlth-results__section">
          <div className="hlth-results__section-header" style={{ cursor: 'default' }}>
            <div className="hlth-results__section-icon" style={{ background: '#eff6ff' }} aria-hidden="true">
              <BookOpen />
            </div>
            <span className="hlth-results__section-title">{t('vitek.results.summary_title')}</span>
          </div>
          <div className="hlth-results__section-body">
            <p style={{ fontSize: '0.9375rem', color: '#374151', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
              {analysis.summary || t('vitek.results.summary_empty')}
            </p>
          </div>
        </div>

        {/* Conditions */}
        {conditions.length > 0 && (
          <div className="hlth-results__section">
            <div className="hlth-results__section-header" style={{ cursor: 'default' }}>
              <div className="hlth-results__section-icon" style={{ background: '#f5f3ff' }} aria-hidden="true">
                <Stethoscope />
              </div>
              <span className="hlth-results__section-title">{t('vitek.results.conditions_title', { count: conditions.length })}</span>
            </div>
            <div className="hlth-results__section-body">
              {conditions.map((c, i) => (
                <div key={i} className="hlth-condition-card">
                  <div className="hlth-condition-card__name">{c.name_user_friendly}</div>
                  <div className="hlth-condition-card__medical">{c.medical_name} · {c.icd11_code}</div>
                  <p className="hlth-condition-card__explanation">{c.explanation_for_user}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Specialists */}
        {specialists.length > 0 && (
          <div className="hlth-results__section">
            <div className="hlth-results__section-header" style={{ cursor: 'default' }}>
              <div className="hlth-results__section-icon" style={{ background: '#e6f4ff' }} aria-hidden="true">
                <Stethoscope />
              </div>
              <span className="hlth-results__section-title">{t('vitek.results.specialists_title', { count: specialists.length })}</span>
            </div>
            <div className="hlth-results__section-body">
              {specialists.map((s, i) => (
                <div key={i} className="hlth-specialist-card" style={{ cursor: 'default' }}>
                  <div className="hlth-specialist-card__icon" aria-hidden="true"><Stethoscope /></div>
                  <div className="hlth-specialist-card__info">
                    <div className="hlth-specialist-card__type">{s.type}</div>
                    <div className="hlth-specialist-card__reason">{s.reason}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions */}
        {questions.length > 0 && (
          <div className="hlth-results__section">
            <div className="hlth-results__section-header" style={{ cursor: 'default' }}>
              <div className="hlth-results__section-icon" style={{ background: '#faf5ff' }} aria-hidden="true">
                <MessageSquare />
              </div>
              <span className="hlth-results__section-title">{t('vitek.results.questions_title', { count: questions.length })}</span>
            </div>
            <div className="hlth-results__section-body">
              <ul style={{ paddingLeft: '1.25rem', margin: 0 }}>
                {questions.map((q, i) => (
                  <li key={i} style={{ fontSize: '0.875rem', color: '#374151', marginBottom: '0.375rem' }}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Warning signs */}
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
      </div>
    </div>
  );
}
