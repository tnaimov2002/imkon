/**
 * RecoveryPage — Router hub for the Recovery Pathway module
 *
 * Full flow state machine:
 * 1. Welcome → 2. Consent → 3. Emotional Readiness →
 * 4. Medical History → 5. Document Upload → 6. Analysis Initiation →
 * 7. Processing → 8. Results → 9. Progress → Hub
 *
 * Uses internal state machine rather than URL params for the onboarding flow
 * because the user flows through screens sequentially and shouldn't bookmark
 * intermediate consent states.
 *
 * Privacy: this orchestrator never logs PHI/PII. All failures are surfaced to
 * the user via toasts and honest in-screen states.
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import * as api from './recoveryApi';
import type { ConsentItem } from './recoveryApi';
import { RecoveryWelcomeScreen } from './RecoveryWelcomeScreen';
import { RecoveryConsentScreen } from './RecoveryConsentScreen';
import { EmotionalReadinessCheck } from './EmotionalReadinessCheck';
import { MedicalHistoryIntake } from './MedicalHistoryIntake';
import { RecoveryDocumentUpload } from './RecoveryDocumentUpload';
import { AnalysisInitiationScreen } from './AnalysisInitiationScreen';
import { AnalysisProcessingScreen } from './AnalysisProcessingScreen';
import { AnalysisResultsScreen } from './AnalysisResultsScreen';
import { DoctorShareDialog } from './DoctorShareDialog';
import { ProgressTracker } from './ProgressTracker';
import { RecoveryLandingPage } from './RecoveryLandingPage';
import './recovery.css';

type FlowStep =
  | 'loading'
  | 'welcome'
  | 'consent'
  | 'readiness'
  | 'history'
  | 'documents'
  | 'analysis_init'
  | 'processing'
  | 'results'
  | 'progress'
  | 'hub';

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

/** Convert chat messages into structured summary for DB */
function buildHistorySummary(messages: unknown[]): Record<string, unknown> {
  const byTopic: Record<string, string[]> = {};
  for (const msg of messages) {
    const m = msg as { role?: string; content?: string; topic?: string };
    if (m.role === 'user' && m.topic && m.content) {
      if (!byTopic[m.topic]) byTopic[m.topic] = [];
      byTopic[m.topic]!.push(m.content);
    }
  }
  return { topics: byTopic, message_count: messages.length };
}

export function RecoveryPage() {
  const { t } = useTranslation('recovery');
  const navigate = useNavigate();
  const [step, setStep] = useState<FlowStep>('loading');
  const [status, setStatus] = useState<RecoveryStatus | null>(null);
  const [consentItems, setConsentItems] = useState<ConsentItem[] | null>(null);
  const [topicsCovered, setTopicsCovered] = useState(0);
  const [docsUploaded, setDocsUploaded] = useState(0);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [startError, setStartError] = useState<string | undefined>(undefined);
  const [planItems, setPlanItems] = useState<string[]>([]);
  const [showShareDialog, setShowShareDialog] = useState(false);

  const loadStatus = useCallback(async () => {
    try {
      const s = await api.getRecoveryStatus();
      setStatus(s);

      if (s.has_analysis && s.latest_analysis_id) {
        setCurrentAnalysisId(s.latest_analysis_id);
        setStep('hub');
      } else if (s.has_pending_analysis) {
        setStep('processing');
      } else if (s.has_documents) {
        setDocsUploaded(s.document_count);
        setStep('hub');
      } else if (s.has_history) {
        setStep('hub');
      } else if (s.has_consent) {
        setStep('hub');
      } else {
        setStep('welcome');
      }
    } catch {
      // Could not determine status — start from the beginning rather than
      // blocking. No PHI is logged.
      setStep('welcome');
    }
  }, []);

  // Load recovery status on mount
  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  // Fetch the analysis treatment_plan so ProgressTracker shows real plan items.
  useEffect(() => {
    let cancelled = false;
    if (!currentAnalysisId || currentAnalysisId === 'demo') {
      setPlanItems([]);
      return;
    }
    api.getAnalysisStatus(currentAnalysisId)
      .then((result) => {
        if (cancelled) return;
        const items = (result.treatment_plan ?? [])
          .map((stepItem) => stepItem.title)
          .filter((title): title is string => Boolean(title));
        setPlanItems(items);
      })
      .catch(() => {
        if (!cancelled) setPlanItems([]);
      });
    return () => { cancelled = true; };
  }, [currentAnalysisId]);

  // ── Flow handlers ──

  const handleStartFromWelcome = () => setStep('consent');

  const handleConsentAccepted = (_id: string, items: ConsentItem[]) => {
    setConsentItems(items);
    setStep('readiness');
  };

  const handleConsentDeclined = () => {
    navigate('/dashboard');
  };

  const handleReadinessContinue = async (answers: Record<string, number>) => {
    // Persist the readiness assessment against a consent record. The deployed
    // record_recovery_consent RPC accepts the readiness score + answers; we
    // re-record with the captured consent items so the assessment is durable.
    if (consentItems && Object.keys(answers).length > 0) {
      try {
        const values = Object.values(answers);
        const avgScore = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
        await api.recordConsent(consentItems, avgScore, answers);
      } catch {
        // Non-blocking: readiness is optional. Surface a soft notice only.
        toast.error(t('readiness.save_error'));
      }
    }
    setStep('history');
  };

  const handleReadinessSkip = () => {
    setStep('history');
  };

  const handleWaitAndReturn = () => {
    navigate('/dashboard');
  };

  // Medical history complete
  const handleHistoryComplete = async (data: { topics: string[]; messages: unknown[] }) => {
    setTopicsCovered(data.topics.length);
    try {
      const summary = buildHistorySummary(data.messages);
      await api.saveMedicalHistory(summary, data.topics, false);
      setStep('documents');
    } catch {
      toast.error(t('history.save_error'));
    }
  };

  const handleHistorySaveDraft = async (data: { topics: string[]; messages: unknown[] }) => {
    setTopicsCovered(data.topics.length);
    try {
      const summary = buildHistorySummary(data.messages);
      await api.saveMedicalHistory(summary, data.topics, true);
      toast.success(t('history.draft_saved'));
      setStep('hub');
      void loadStatus();
    } catch {
      toast.error(t('history.save_error'));
    }
  };

  // Documents complete
  const handleDocsContinue = (files: unknown[]) => {
    setDocsUploaded(Array.isArray(files) ? files.length : 0);
    setStep('analysis_init');
  };

  const handleDocsBack = () => {
    setStep('history');
  };

  // Analysis initiation → processing
  const handleStartAnalysis = async () => {
    setStartError(undefined);
    try {
      const result = await api.startAnalysis();
      setCurrentAnalysisId(result.analysisId);
      if (!result.invoked) {
        // The row exists, but the analysis could not be kicked off. Surface
        // this honestly; the processing screen shows the error + retry.
        setStartError(result.invokeError ?? 'failed');
        toast.error(t('processing.start_failed'));
      }
      setStep('processing');
    } catch {
      toast.error(t('processing.start_failed'));
    }
  };

  const handleAnalysisBack = () => {
    setStep('documents');
  };

  // Processing complete → results
  const handleProcessingComplete = useCallback((analysisId: string) => {
    setCurrentAnalysisId(analysisId);
    setStep('results');
  }, []);

  const handleProcessingFailed = useCallback(() => {
    // Stay on the processing screen's error state; nothing to advance to.
  }, []);

  const handleProcessingRetry = useCallback(async () => {
    setStartError(undefined);
    try {
      const result = await api.startAnalysis();
      setCurrentAnalysisId(result.analysisId);
      if (!result.invoked) {
        setStartError(result.invokeError ?? 'failed');
        toast.error(t('processing.start_failed'));
      }
    } catch {
      toast.error(t('processing.start_failed'));
    }
  }, [t]);

  // Results actions
  const handleShareWithDoctor = () => {
    setShowShareDialog(true);
  };

  const handleNewAnalysis = () => {
    setStep('history');
  };

  const handleViewProgress = () => {
    setStep('progress');
  };

  // Progress back → results
  const handleProgressBack = () => {
    if (currentAnalysisId) {
      setStep('results');
    } else {
      setStep('hub');
    }
  };

  // Hub navigation to specific steps
  const handleHubNavigate = (target: FlowStep) => {
    setStep(target);
  };

  // Loading
  if (step === 'loading') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }} role="status">
        <Loader2 className="animate-spin motion-reduce:animate-none" size={32} style={{ color: 'var(--recovery-primary)' }} aria-hidden="true" />
        <span className="sr-only">{t('loading')}</span>
      </div>
    );
  }

  return (
    <>
      {/* Share dialog overlay */}
      {showShareDialog && currentAnalysisId && (
        <DoctorShareDialog
          analysisId={currentAnalysisId}
          onClose={() => setShowShareDialog(false)}
        />
      )}

      {/* Flow screens */}
      {step === 'welcome' && (
        <RecoveryWelcomeScreen onStart={handleStartFromWelcome} />
      )}
      {step === 'consent' && (
        <RecoveryConsentScreen onAccept={handleConsentAccepted} onDecline={handleConsentDeclined} />
      )}
      {step === 'readiness' && (
        <EmotionalReadinessCheck
          onContinue={handleReadinessContinue}
          onSkip={handleReadinessSkip}
          onWaitAndReturn={handleWaitAndReturn}
        />
      )}
      {step === 'history' && (
        <MedicalHistoryIntake
          onComplete={handleHistoryComplete}
          onSaveDraft={handleHistorySaveDraft}
        />
      )}
      {step === 'documents' && (
        <RecoveryDocumentUpload
          onContinue={handleDocsContinue}
          onBack={handleDocsBack}
        />
      )}
      {step === 'analysis_init' && (
        <AnalysisInitiationScreen
          topicsCovered={topicsCovered}
          documentsUploaded={docsUploaded}
          onStartAnalysis={handleStartAnalysis}
          onBack={handleAnalysisBack}
        />
      )}
      {step === 'processing' && (
        <AnalysisProcessingScreen
          {...(currentAnalysisId ? { analysisId: currentAnalysisId } : {})}
          {...(startError ? { startError } : {})}
          onComplete={handleProcessingComplete}
          onFailed={handleProcessingFailed}
          onRetry={handleProcessingRetry}
        />
      )}
      {step === 'results' && (
        <AnalysisResultsScreen
          analysisId={currentAnalysisId || 'demo'}
          onShareWithDoctor={handleShareWithDoctor}
          onNewAnalysis={handleNewAnalysis}
          onViewProgress={handleViewProgress}
        />
      )}
      {step === 'progress' && (
        <ProgressTracker
          analysisId={currentAnalysisId || 'demo'}
          planItems={planItems}
          onBack={handleProgressBack}
        />
      )}
      {step === 'hub' && (
        <RecoveryLandingPage status={status} onRefresh={loadStatus} onNavigate={handleHubNavigate} />
      )}
    </>
  );
}
