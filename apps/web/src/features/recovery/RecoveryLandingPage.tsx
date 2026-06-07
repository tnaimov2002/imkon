/**
 * RecoveryLandingPage — Hub for returning users who have completed onboarding
 *
 * Shows current state of user's recovery journey and actionable next steps.
 * Interactive rows/cards are real <button> elements, so they are fully
 * keyboard-operable (Enter AND Space) with visible focus.
 */
import type { CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Compass, CheckCircle, Brain, TrendingUp,
  ArrowRight, ShieldAlert, Clock, MessageSquare, Upload,
} from 'lucide-react';

interface RecoveryStatus {
  has_consent: boolean;
  has_history: boolean;
  has_draft_history: boolean;
  has_documents: boolean;
  has_analysis: boolean;
  has_pending_analysis: boolean;
  document_count: number;
  latest_classification: string | null;
  latest_analysis_id: string | null;
  progress_entries_count: number;
}

type FlowStep = 'loading' | 'welcome' | 'consent' | 'readiness' | 'history' | 'documents' | 'analysis_init' | 'results' | 'hub';

interface RecoveryLandingPageProps {
  status: RecoveryStatus | null;
  onRefresh: () => void;
  onNavigate?: (step: FlowStep) => void;
}

export function RecoveryLandingPage({ status, onNavigate }: RecoveryLandingPageProps) {
  const { t } = useTranslation('recovery');

  const steps = [
    {
      key: 'consent',
      label: t('landing.status_consent_given'),
      icon: CheckCircle,
      done: status?.has_consent ?? false,
      target: 'consent' as FlowStep,
    },
    {
      key: 'history',
      label: t('landing.status_history_done'),
      icon: MessageSquare,
      done: status?.has_history ?? false,
      target: 'history' as FlowStep,
    },
    {
      key: 'documents',
      label: status?.has_documents
        ? t('documents.files_uploaded', { count: status.document_count })
        : t('landing.status_docs_uploaded'),
      icon: Upload,
      done: status?.has_documents ?? false,
      target: 'documents' as FlowStep,
    },
    {
      key: 'analysis',
      label: status?.has_pending_analysis ? t('landing.status_analysis_pending') : t('landing.status_completed'),
      icon: Brain,
      done: status?.has_analysis ?? false,
      pending: status?.has_pending_analysis ?? false,
      target: 'analysis_init' as FlowStep,
    },
  ];

  const currentStepIdx = steps.findIndex((s) => !s.done);
  const nextStep = currentStepIdx >= 0 ? steps[currentStepIdx] : null;

  const handleCTAClick = () => {
    if (!onNavigate) return;
    if (status?.has_analysis) {
      onNavigate('results');
      return;
    }
    if (nextStep) {
      onNavigate(nextStep.target);
    }
  };

  const handleStepClick = (target: FlowStep, isDone: boolean) => {
    if (!onNavigate || isDone) return;
    onNavigate(target);
  };

  return (
    <div className="recovery-landing">
      {/* Header */}
      <div className="recovery-status-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <Compass size={28} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--recovery-fg)', margin: 0 }}>
              {t('landing.heading')}
            </h1>
            <p style={{ fontSize: '0.9375rem', color: 'var(--recovery-fg-muted)', margin: '4px 0 0', lineHeight: 1.5 }}>
              {t('landing.sub')}
            </p>
          </div>
        </div>

        {/* Progress steps */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {steps.map((step, i) => {
            const Icon = step.icon;
            const isDone = step.done;
            const isCurrent = i === currentStepIdx;
            const isPending = 'pending' in step && step.pending;
            const interactive = !isDone && !!onNavigate;

            const rowStyle: CSSProperties = {
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '12px 16px',
              width: '100%',
              textAlign: 'left',
              background: isDone ? '#f0fdf4' : isCurrent ? '#fff' : '#f9fafb',
              border: `1px solid ${isDone ? '#a7f3d0' : isCurrent ? 'var(--recovery-primary)' : '#e5e7eb'}`,
              borderRadius: 10,
              opacity: i > (currentStepIdx === -1 ? steps.length : currentStepIdx) + 1 ? 0.5 : 1,
              cursor: interactive ? 'pointer' : 'default',
              minHeight: 44,
              fontFamily: 'inherit',
            };

            const rowContent = (
              <>
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isDone ? 'var(--recovery-primary)' : isPending ? '#fbbf24' : '#f3f4f6',
                    color: isDone || isPending ? '#fff' : '#9ca3af',
                    flexShrink: 0,
                  }}
                >
                  {isDone ? (
                    <CheckCircle size={18} aria-hidden="true" />
                  ) : isPending ? (
                    <Clock size={18} aria-hidden="true" />
                  ) : (
                    <Icon size={18} aria-hidden="true" />
                  )}
                </div>
                <span style={{
                  fontSize: '0.875rem',
                  fontWeight: isDone || isCurrent ? 600 : 400,
                  color: isDone ? 'var(--recovery-primary-dark)' : isCurrent ? 'var(--recovery-fg)' : 'var(--recovery-fg-muted)',
                  flex: 1,
                }}>
                  {step.label}
                </span>
                {isDone && (
                  <CheckCircle size={16} style={{ color: 'var(--recovery-primary)' }} aria-label={t('landing.status_step_done')} />
                )}
                {isCurrent && !isDone && (
                  <ArrowRight size={16} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
                )}
              </>
            );

            return interactive ? (
              <button
                key={step.key}
                type="button"
                onClick={() => handleStepClick(step.target, isDone)}
                style={rowStyle}
              >
                {rowContent}
              </button>
            ) : (
              <div key={step.key} style={rowStyle}>
                {rowContent}
              </div>
            );
          })}
        </div>

        {/* CTA */}
        <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
          {status?.has_analysis ? (
            <button type="button" className="recovery-btn recovery-btn--primary" onClick={handleCTAClick}>
              {t('landing.cta_view_results')}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="recovery-btn recovery-btn--primary" onClick={handleCTAClick}>
              {nextStep ? t('landing.cta_continue') : t('landing.cta_start')}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Info cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: 16,
        marginBottom: 24,
      }}>
        <button
          type="button"
          className="recovery-card"
          style={{ cursor: onNavigate ? 'pointer' : 'default', textAlign: 'left', font: 'inherit', width: '100%' }}
          onClick={() => onNavigate?.('history')}
          disabled={!onNavigate}
        >
          <div className="recovery-card__icon recovery-card__icon--expect">
            <MessageSquare size={20} aria-hidden="true" />
          </div>
          <h3 className="recovery-card__title">{t('history.heading')}</h3>
          <p className="recovery-card__desc">{t('history.sub')}</p>
        </button>
        <button
          type="button"
          className="recovery-card"
          style={{ cursor: onNavigate ? 'pointer' : 'default', textAlign: 'left', font: 'inherit', width: '100%' }}
          onClick={() => onNavigate?.('documents')}
          disabled={!onNavigate}
        >
          <div className="recovery-card__icon recovery-card__icon--next">
            <Upload size={20} aria-hidden="true" />
          </div>
          <h3 className="recovery-card__title">{t('documents.heading')}</h3>
          <p className="recovery-card__desc">{t('documents.sub')}</p>
        </button>
        <div className="recovery-card">
          <div className="recovery-card__icon recovery-card__icon--cannot">
            <TrendingUp size={20} aria-hidden="true" />
          </div>
          <h3 className="recovery-card__title">{t('analysis_init.heading')}</h3>
          <p className="recovery-card__desc">{t('analysis_init.sub')}</p>
        </div>
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>

      {/* Disclaimer */}
      <p className="recovery-disclaimer" role="note">
        {t('disclaimer')}
      </p>
    </div>
  );
}
