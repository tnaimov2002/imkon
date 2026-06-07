import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { HeartPulse, CheckCircle, Bell, AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';
import { pollVitekAnalysis, type VitekAnalysis } from '../healthApi';

// Display stages mapped to the persisted `stage` column. The active index is
// derived from the REAL stage of the persisted row — there is no timer.
const STAGE_KEYS = [
  'security_scan',
  'text_extraction',
  'ocr',
  'structuring',
  'icd_validation',
  'treatment_search',
  'specialist_selection',
  'plan_building',
  'safety_validation',
] as const;

type StageKey = (typeof STAGE_KEYS)[number];

interface VitekAnalysisProgressProps {
  onComplete: (analysis: VitekAnalysis) => void;
  onRetry: () => void;
  onBack: () => void;
  analysisId: string;
  documentCount: number;
  /** Honest error from the start-analysis invoke (before any id exists). */
  startError: string | null;
}

type ProgressError = 'start' | 'timeout' | 'failed' | 'unavailable';

/**
 * VITEK Analysis Progress — driven by the REAL persisted analysis row.
 *
 * Polls hlth_vitek_analyses by id, advancing the visible stage from the row's
 * `stage`/`stage_progress`, and only calls onComplete when the row reaches a
 * terminal `completed` status. On start failure, missing backend, timeout, or a
 * `failed` row it shows an honest error with retry — it never auto-completes.
 */
export function VitekAnalysisProgress({
  onComplete,
  onRetry,
  onBack,
  analysisId,
  documentCount,
  startError,
}: VitekAnalysisProgressProps) {
  const { t } = useTranslation('health');
  const [currentStage, setCurrentStage] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<ProgressError | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Elapsed time counter (purely informational; not driving completion).
  useEffect(() => {
    const timer = setInterval(() => setElapsed((p) => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  // Surface the start error if the invoke failed before we got an id.
  useEffect(() => {
    if (startError === 'unavailable') setError('unavailable');
    else if (startError) setError('start');
  }, [startError]);

  // Poll the real persisted row.
  useEffect(() => {
    if (!analysisId || startError) return;
    const controller = new AbortController();
    setError(null);

    (async () => {
      const result = await pollVitekAnalysis(analysisId, {
        signal: controller.signal,
        onTick: (analysis) => {
          // Map the persisted stage to a display index; fall back to progress %.
          const idx = STAGE_KEYS.indexOf(analysis.stage as StageKey);
          if (idx >= 0) {
            setCurrentStage(idx);
          } else if (typeof analysis.stage_progress === 'number') {
            setCurrentStage(Math.min(
              STAGE_KEYS.length - 1,
              Math.floor((analysis.stage_progress / 100) * STAGE_KEYS.length),
            ));
          }
        },
      });

      if (controller.signal.aborted) return;

      if (result.backendMissing) { setError('unavailable'); return; }
      if (result.error === 'timeout') { setError('timeout'); return; }
      if (result.error === 'aborted') return;
      if (!result.analysis) { setError('timeout'); return; }
      if (result.analysis.status === 'completed') {
        setCurrentStage(STAGE_KEYS.length - 1);
        onCompleteRef.current(result.analysis);
        return;
      }
      // failed / error terminal status
      setError('failed');
    })();

    return () => controller.abort();
  }, [analysisId, startError]);

  const estimatedTotal = documentCount * 30 + 60; // rough seconds
  const estimatedRemaining = Math.max(0, estimatedTotal - elapsed);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}:${String(s).padStart(2, '0')}` : `${s}s`;
  };

  /* ── Error state — honest, no fabricated completion ── */
  if (error) {
    const messageKey: Record<ProgressError, string> = {
      start: 'vitek.processing.error_start',
      timeout: 'vitek.processing.error_timeout',
      failed: 'vitek.processing.error_failed',
      unavailable: 'vitek.processing.error_unavailable',
    };
    return (
      <div className="hlth-progress">
        <div className="hlth-progress__error-icon" aria-hidden="true">
          <AlertTriangle />
        </div>
        <h1 className="hlth-progress__title">{t('vitek.processing.error_title')}</h1>
        <p className="hlth-progress__time" role="alert">{t(messageKey[error])}</p>
        <div className="hlth-progress__error-actions">
          <button className="hlth-btn hlth-btn--secondary" onClick={onBack}>
            <ArrowLeft aria-hidden="true" /> {t('vitek.processing.back')}
          </button>
          <button className="hlth-btn hlth-btn--primary" onClick={onRetry}>
            <RefreshCw aria-hidden="true" /> {t('vitek.processing.retry')}
          </button>
        </div>
      </div>
    );
  }

  const activeStageLabel = t(`vitek.processing.stages.${STAGE_KEYS[currentStage]}`);

  return (
    <div className="hlth-progress">
      <div className="hlth-progress__animation" aria-hidden="true">
        <HeartPulse />
      </div>

      <h1 className="hlth-progress__title">{t('vitek.processing.title')}</h1>
      <p className="hlth-progress__time">
        {t('vitek.processing.subtitle', { time: formatTime(estimatedRemaining), count: documentCount })}
      </p>

      {/* Live region announcing the real current stage to assistive tech */}
      <p className="hlth-sr-only" role="status" aria-live="polite">
        {t('vitek.processing.live_stage', { stage: activeStageLabel })}
      </p>

      <div className="hlth-progress__stages">
        {STAGE_KEYS.map((key, i) => {
          const status = i < currentStage ? 'done' : i === currentStage ? 'active' : 'pending';
          return (
            <div key={key} className={`hlth-stage hlth-stage--${status}`}>
              <div className="hlth-stage__dot" aria-hidden="true">
                {status === 'done' ? (
                  <CheckCircle style={{ width: 16, height: 16 }} />
                ) : (
                  i + 1
                )}
              </div>
              <span className="hlth-stage__text">{t(`vitek.processing.stages.${key}`)}</span>
            </div>
          );
        })}
      </div>

      <div className="hlth-progress__later">
        <Bell style={{ width: 16, height: 16, flexShrink: 0 }} aria-hidden="true" />
        {t('vitek.processing.later')}
      </div>
    </div>
  );
}
