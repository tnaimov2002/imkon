/**
 * AnalysisInitiationScreen — Final summary + consent before AI analysis
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: The "confirm_correct" and
 * "confirm_start" consent items must be reviewed by legal.
 *
 * Shows a summary of collected data, requires two final checkboxes,
 * and provides estimated analysis time and safety information.
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  FileText, Brain, Clock, Shield, Check, ArrowRight,
  ShieldAlert, AlertCircle, ChevronLeft, Info,
} from 'lucide-react';

interface AnalysisInitiationScreenProps {
  topicsCovered: number;
  documentsUploaded: number;
  onStartAnalysis: () => void;
  onBack: () => void;
}

export function AnalysisInitiationScreen({
  topicsCovered,
  documentsUploaded,
  onStartAnalysis,
  onBack,
}: AnalysisInitiationScreenProps) {
  const { t } = useTranslation('recovery');
  const [confirmCorrect, setConfirmCorrect] = useState(false);
  const [confirmStart, setConfirmStart] = useState(false);
  const [isStarting, setIsStarting] = useState(false);

  const canStart = confirmCorrect && confirmStart && !isStarting;

  const handleStart = async () => {
    setIsStarting(true);
    // Small delay for UX before passing control
    setTimeout(() => {
      onStartAnalysis();
    }, 500);
  };

  return (
    <div className="recovery-analysis-init">
      <h1 className="recovery-consent__heading">{t('analysis_init.heading')}</h1>
      <p className="recovery-consent__sub">{t('analysis_init.sub')}</p>

      {/* Summary cards */}
      <div className="recovery-analysis-init__summary">
        <div className="recovery-analysis-init__summary-card">
          <div className="recovery-analysis-init__summary-icon recovery-analysis-init__summary-icon--history">
            <FileText size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="recovery-analysis-init__summary-value">{topicsCovered}</div>
            <div className="recovery-analysis-init__summary-label">
              {t('analysis_init.history_collected', { count: topicsCovered })}
            </div>
          </div>
        </div>
        <div className="recovery-analysis-init__summary-card">
          <div className="recovery-analysis-init__summary-icon recovery-analysis-init__summary-icon--docs">
            <Brain size={20} aria-hidden="true" />
          </div>
          <div>
            <div className="recovery-analysis-init__summary-value">{documentsUploaded}</div>
            <div className="recovery-analysis-init__summary-label">
              {t('analysis_init.docs_uploaded', { count: documentsUploaded })}
            </div>
          </div>
        </div>
      </div>

      {/* Info items */}
      <div className="recovery-analysis-init__info">
        <div className="recovery-analysis-init__info-item">
          <Clock size={16} style={{ color: 'var(--recovery-primary)', flexShrink: 0 }} aria-hidden="true" />
          <span>{t('analysis_init.estimated_time')}</span>
        </div>
        <div className="recovery-analysis-init__info-item">
          <Shield size={16} style={{ color: 'var(--recovery-primary)', flexShrink: 0 }} aria-hidden="true" />
          <span>{t('analysis_init.can_stop')}</span>
        </div>
      </div>

      {/* Final consent */}
      <div className="recovery-consent__items" style={{ marginTop: 24 }}>
        <label
          className={`recovery-consent__item ${confirmCorrect ? 'recovery-consent__item--checked' : ''}`}
          htmlFor="confirm-correct"
        >
          <input
            type="checkbox"
            id="confirm-correct"
            checked={confirmCorrect}
            onChange={() => setConfirmCorrect(!confirmCorrect)}
            className="sr-only"
          />
          <div className="recovery-consent__checkbox" aria-hidden="true">
            {confirmCorrect && <Check size={14} strokeWidth={3} />}
          </div>
          <span className="recovery-consent__text">{t('analysis_init.confirm_correct')}</span>
        </label>

        <label
          className={`recovery-consent__item ${confirmStart ? 'recovery-consent__item--checked' : ''}`}
          htmlFor="confirm-start"
        >
          <input
            type="checkbox"
            id="confirm-start"
            checked={confirmStart}
            onChange={() => setConfirmStart(!confirmStart)}
            className="sr-only"
          />
          <div className="recovery-consent__checkbox" aria-hidden="true">
            {confirmStart && <Check size={14} strokeWidth={3} />}
          </div>
          <span className="recovery-consent__text">{t('analysis_init.confirm_start')}</span>
        </label>
      </div>

      {/* Actions */}
      <div className="recovery-consent__actions" style={{ marginTop: 24 }}>
        <button className="recovery-btn recovery-btn--secondary" onClick={onBack} disabled={isStarting}>
          <ChevronLeft size={16} aria-hidden="true" />
          {t('analysis_init.back')}
        </button>
        <button
          className="recovery-btn recovery-btn--primary"
          onClick={handleStart}
          disabled={!canStart}
          style={{ opacity: canStart ? 1 : 0.5 }}
        >
          {isStarting ? (
            <>
              <span className="sr-only">Loading</span>
              <span aria-hidden="true">...</span>
            </>
          ) : (
            <>
              {t('analysis_init.start_analysis')}
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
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
