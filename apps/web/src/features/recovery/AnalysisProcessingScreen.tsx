/**
 * AnalysisProcessingScreen — Live progress while the AI analysis runs
 *
 * Drives its UI from REAL analysis status, polled via getAnalysisStatus:
 *   pending / processing -> animated progress
 *   completed            -> onComplete(analysisId)
 *   failed               -> honest error state with retry
 *
 * There is NO fabricated "always succeeds" timer. If polling times out or the
 * row reports a failure, the user is shown an accurate error with a retry path.
 */
import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Brain, ShieldAlert, Loader2, CheckCircle, Clock, AlertTriangle,
  FileText, Stethoscope, TrendingUp, Shield, Eye, RefreshCw,
} from 'lucide-react';
import * as api from './recoveryApi';
import type { AnalysisStatus } from './recoveryApi';

// Visual stages shown while work is in flight. These are presentation-only
// hints; the authoritative state is the polled analysis status.
const STAGES = [
  { key: 'pending', icon: Clock },
  { key: 'processing', icon: FileText },
  { key: '1', icon: Stethoscope },
  { key: '2', icon: FileText },
  { key: '3', icon: Brain },
  { key: '4', icon: TrendingUp },
  { key: '5', icon: FileText },
  { key: '6', icon: Shield },
  { key: '7', icon: Eye },
  { key: 'validating', icon: Shield },
  { key: 'completed', icon: CheckCircle },
] as const;

const POLL_INTERVAL_MS = 2500;
const MAX_POLL_MS = 5 * 60 * 1000; // 5 minutes, then surface a timeout.

interface AnalysisProcessingScreenProps {
  analysisId?: string;
  onComplete: (analysisId: string) => void;
  /** Called when the analysis could not be started or has terminally failed. */
  onFailed?: (analysisId: string | undefined, reason: string) => void;
  /** Restart the analysis from scratch (re-invokes start + edge function). */
  onRetry?: () => void;
  /** Optional invoke error captured at start time (e.g. 'model_unavailable'). */
  startError?: string;
}

type ViewState = 'working' | 'completed' | 'error';

export function AnalysisProcessingScreen({
  analysisId,
  onComplete,
  onFailed,
  onRetry,
  startError,
}: AnalysisProcessingScreenProps) {
  const { t } = useTranslation('recovery');
  const [currentStageIdx, setCurrentStageIdx] = useState(0);
  const [view, setView] = useState<ViewState>(startError ? 'error' : 'working');
  const [errorReason, setErrorReason] = useState<string>(startError ?? '');
  const startTimeRef = useRef<number>(Date.now());

  const stageCount = STAGES.length;
  const progress = view === 'completed'
    ? 100
    : Math.min(95, Math.round((currentStageIdx / (stageCount - 1)) * 100));

  // Advance the cosmetic stage list while we are genuinely working.
  useEffect(() => {
    if (view !== 'working') return;
    if (currentStageIdx >= stageCount - 2) return;
    const timer = setTimeout(() => setCurrentStageIdx((prev) => prev + 1), POLL_INTERVAL_MS);
    return () => clearTimeout(timer);
  }, [currentStageIdx, view, stageCount]);

  // Real status polling.
  useEffect(() => {
    if (!analysisId || view === 'error') return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    startTimeRef.current = Date.now();

    const poll = async () => {
      try {
        const result = await api.getAnalysisStatus(analysisId);
        if (cancelled) return;

        const status = result.status as AnalysisStatus;
        if (status === 'completed') {
          setView('completed');
          // Brief pause so the success state is perceivable, then advance.
          timer = setTimeout(() => {
            if (!cancelled) onComplete(analysisId);
          }, 1200);
          return;
        }
        if (status === 'failed') {
          const reason = result.error_message || 'failed';
          setErrorReason(reason);
          setView('error');
          onFailed?.(analysisId, reason);
          return;
        }

        // Still pending/processing — check for timeout, else keep polling.
        if (Date.now() - startTimeRef.current > MAX_POLL_MS) {
          setErrorReason('timeout');
          setView('error');
          onFailed?.(analysisId, 'timeout');
          return;
        }
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      } catch {
        if (cancelled) return;
        // Transient read error — retry within the overall timeout budget.
        if (Date.now() - startTimeRef.current > MAX_POLL_MS) {
          setErrorReason('timeout');
          setView('error');
          onFailed?.(analysisId, 'timeout');
          return;
        }
        timer = setTimeout(poll, POLL_INTERVAL_MS);
      }
    };

    timer = setTimeout(poll, POLL_INTERVAL_MS);
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [analysisId, view, onComplete, onFailed]);

  const handleRetry = useCallback(() => {
    setErrorReason('');
    setCurrentStageIdx(0);
    setView('working');
    startTimeRef.current = Date.now();
    onRetry?.();
  }, [onRetry]);

  // ── Error state ──
  if (view === 'error') {
    const reasonLabel =
      errorReason === 'timeout'
        ? t('processing.error_timeout')
        : errorReason === 'model_unavailable'
          ? t('processing.error_model_unavailable')
          : t('processing.error_generic');

    return (
      <div className="recovery-processing">
        <div className="recovery-processing__card">
          <div className="recovery-processing__icon" style={{ background: '#fef2f2', color: '#dc2626' }}>
            <AlertTriangle size={48} aria-hidden="true" />
          </div>
          <h1 className="recovery-consent__heading" style={{ textAlign: 'center' }}>
            {t('processing.error_heading')}
          </h1>
          <p className="recovery-consent__sub" style={{ textAlign: 'center' }} role="alert">
            {reasonLabel}
          </p>
          <div className="recovery-results__actions" style={{ borderTop: 'none', paddingTop: 0 }}>
            {onRetry && (
              <button className="recovery-btn recovery-btn--primary" onClick={handleRetry}>
                <RefreshCw size={16} aria-hidden="true" />
                {t('processing.retry')}
              </button>
            )}
          </div>
        </div>

        <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
          <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
          <span>{t('crisis_banner')}</span>
        </div>
      </div>
    );
  }

  const isComplete = view === 'completed';

  return (
    <div className="recovery-processing">
      <div className="recovery-processing__card">
        <div className={`recovery-processing__icon ${isComplete ? 'recovery-processing__icon--done' : ''}`}>
          {isComplete ? (
            <CheckCircle size={48} aria-hidden="true" />
          ) : (
            <Brain size={48} className="recovery-processing__pulse" aria-hidden="true" />
          )}
        </div>

        <h1 className="recovery-consent__heading" style={{ textAlign: 'center' }}>
          {t('processing.heading')}
        </h1>
        <p className="recovery-consent__sub" style={{ textAlign: 'center' }}>
          {t('processing.sub')}
        </p>

        {/* Progress bar + live announcement */}
        <div className="recovery-processing__progress">
          <div className="recovery-processing__progress-bar">
            <div className="recovery-processing__progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <span className="recovery-processing__progress-pct">{progress}%</span>
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {isComplete
            ? t('processing.stage_completed')
            : t('processing.progress_announce', {
                percent: progress,
                stage: t(`processing.stage_${STAGES[currentStageIdx]?.key ?? 'processing'}`),
              })}
        </div>

        {/* Stage list */}
        <div className="recovery-processing__stages">
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            const isDone = isComplete || i < currentStageIdx;
            const isCurrent = !isComplete && i === currentStageIdx;

            return (
              <div
                key={stage.key}
                className={`recovery-processing__stage ${
                  isDone ? 'recovery-processing__stage--done' :
                  isCurrent ? 'recovery-processing__stage--current' : ''
                }`}
              >
                <div className="recovery-processing__stage-icon">
                  {isDone ? (
                    <CheckCircle size={16} aria-hidden="true" />
                  ) : isCurrent ? (
                    <Loader2 size={16} className="recovery-processing__spin" aria-hidden="true" />
                  ) : (
                    <Icon size={16} aria-hidden="true" />
                  )}
                </div>
                <span className="recovery-processing__stage-label">
                  {t(`processing.stage_${stage.key}`)}
                </span>
              </div>
            );
          })}
        </div>

        {!isComplete && (
          <div className="recovery-processing__wait">
            <Clock size={14} style={{ color: 'var(--recovery-fg-muted)' }} aria-hidden="true" />
            <span>{t('processing.please_wait')}</span>
          </div>
        )}
      </div>

      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
