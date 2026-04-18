/**
 * AnalysisProcessingScreen — Animated progress during AI analysis
 *
 * Shows a multi-stage pipeline animation while the AI processes
 * the user's medical data. In production, this polls the analysis
 * status from the DB. For now, simulates progression.
 *
 * PRE-LAUNCH: Connect to real Edge Function analysis pipeline.
 */
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Brain, ShieldAlert, Loader2, CheckCircle, Clock,
  FileText, Stethoscope, TrendingUp, Shield, Eye,
} from 'lucide-react';

const STAGES = [
  { key: 'pending', icon: Clock, dur: 800 },
  { key: 'processing', icon: FileText, dur: 2000 },
  { key: '1', icon: Stethoscope, dur: 2500 },
  { key: '2', icon: FileText, dur: 2000 },
  { key: '3', icon: Brain, dur: 2500 },
  { key: '4', icon: TrendingUp, dur: 2000 },
  { key: '5', icon: FileText, dur: 1500 },
  { key: '6', icon: Shield, dur: 2000 },
  { key: '7', icon: Eye, dur: 1500 },
  { key: 'validating', icon: Shield, dur: 1500 },
  { key: 'completed', icon: CheckCircle, dur: 1000 },
] as const;

interface AnalysisProcessingScreenProps {
  analysisId?: string;
  onComplete: (analysisId: string) => void;
}

export function AnalysisProcessingScreen({ analysisId, onComplete }: AnalysisProcessingScreenProps) {
  const { t } = useTranslation('recovery');
  const [currentStageIdx, setCurrentStageIdx] = useState(0);

  const currentStage = STAGES[currentStageIdx];
  const progress = Math.round((currentStageIdx / (STAGES.length - 1)) * 100);

  // Simulate stage progression (in production: poll analysis status)
  useEffect(() => {
    if (currentStageIdx >= STAGES.length - 1) {
      // Analysis complete — wait a moment, then navigate
      const t = setTimeout(() => {
        onComplete(analysisId || 'demo-analysis');
      }, 1500);
      return () => clearTimeout(t);
    }

    const stage = STAGES[currentStageIdx];
    if (!stage) return;
    const timer = setTimeout(() => {
      setCurrentStageIdx(prev => prev + 1);
    }, stage.dur);

    return () => clearTimeout(timer);
  }, [currentStageIdx, analysisId, onComplete]);

  const isComplete = currentStageIdx >= STAGES.length - 1;

  return (
    <div className="recovery-processing">
      <div className="recovery-processing__card">
        {/* Animated brain icon */}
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

        {/* Progress bar */}
        <div className="recovery-processing__progress">
          <div className="recovery-processing__progress-bar">
            <div
              className="recovery-processing__progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="recovery-processing__progress-pct">{progress}%</span>
        </div>

        {/* Stage list */}
        <div className="recovery-processing__stages">
          {STAGES.map((stage, i) => {
            const Icon = stage.icon;
            const isDone = i < currentStageIdx;
            const isCurrent = i === currentStageIdx;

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

        {/* Wait notice */}
        {!isComplete && (
          <div className="recovery-processing__wait">
            <Clock size={14} style={{ color: 'var(--recovery-fg-muted)' }} aria-hidden="true" />
            <span>{t('processing.please_wait')}</span>
          </div>
        )}
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
