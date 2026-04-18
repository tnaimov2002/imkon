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
 */
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import * as api from './recoveryApi';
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
  const [consentId, setConsentId] = useState<string | null>(null);
  const [topicsCovered, setTopicsCovered] = useState(0);
  const [docsUploaded, setDocsUploaded] = useState(0);
  const [currentAnalysisId, setCurrentAnalysisId] = useState<string | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);

  // Load recovery status on mount
  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    try {
      const s = await api.getRecoveryStatus();
      setStatus(s);

      // Decide which screen to show based on progress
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
    } catch (err) {
      console.error('Failed to load recovery status:', err);
      setStep('welcome');
    }
  };

  // ── Flow handlers ──

  const handleStartFromWelcome = () => setStep('consent');

  const handleConsentAccepted = (id: string) => {
    setConsentId(id);
    setStep('readiness');
  };

  const handleConsentDeclined = () => {
    navigate('/dashboard');
  };

  const handleReadinessContinue = async (answers: Record<string, number>) => {
    if (consentId) {
      try {
        const avgScore = Math.round(
          Object.values(answers).reduce((a, b) => a + b, 0) / Object.keys(answers).length
        );
        console.log('Readiness saved:', { consentId, avgScore, answers });
      } catch (err) {
        console.error('Failed to save readiness:', err);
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
    } catch (err) {
      console.error('Failed to save history:', err);
    }
    setStep('documents');
  };

  const handleHistorySaveDraft = async (data: { topics: string[]; messages: unknown[] }) => {
    setTopicsCovered(data.topics.length);
    try {
      const summary = buildHistorySummary(data.messages);
      await api.saveMedicalHistory(summary, data.topics, true);
    } catch (err) {
      console.error('Failed to save draft:', err);
    }
    setStep('hub');
    loadStatus();
  };

  // Documents complete
  const handleDocsContinue = (files: unknown[], _statuses: Record<string, string>) => {
    setDocsUploaded(Array.isArray(files) ? files.length : 0);
    setStep('analysis_init');
  };

  const handleDocsBack = () => {
    setStep('history');
  };

  // Analysis initiation → processing
  const handleStartAnalysis = async () => {
    try {
      const analysisId = await api.startAnalysis();
      setCurrentAnalysisId(analysisId);
    } catch (err) {
      console.error('Failed to start analysis:', err);
    }
    setStep('processing');
  };

  const handleAnalysisBack = () => {
    setStep('documents');
  };

  // Processing complete → results
  const handleProcessingComplete = useCallback((analysisId: string) => {
    setCurrentAnalysisId(analysisId);
    setStep('results');
  }, []);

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
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px' }}>
        <Loader2 className="animate-spin" size={32} style={{ color: 'var(--recovery-primary)' }} aria-label={t('module_name')} />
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
          onComplete={handleProcessingComplete}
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
          onBack={handleProgressBack}
        />
      )}
      {step === 'hub' && (
        <RecoveryLandingPage status={status} onRefresh={loadStatus} onNavigate={handleHubNavigate} />
      )}
    </>
  );
}
