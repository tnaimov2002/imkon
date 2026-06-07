import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { HealthHub } from './HealthHub';
import { VitekWelcomeScreen } from './vitek/VitekWelcomeScreen';
import { VitekConsentScreen } from './vitek/VitekConsentScreen';
import { VitekDocumentUpload } from './vitek/VitekDocumentUpload';
import { VitekAnalysisProgress } from './vitek/VitekAnalysisProgress';
import { VitekAnalysisResults } from './vitek/VitekAnalysisResults';
import { VitekDoctorShare } from './vitek/VitekDoctorShare';
import { HealthFacilities } from './vitek/HealthFacilities';
import { HealthMedications } from './vitek/HealthMedications';
import { HealthTelemedicine } from './vitek/HealthTelemedicine';
import {
  startVitekAnalysis,
  resolveInternalUserId,
  type VitekAnalysis,
} from './healthApi';
import './health.css';

type HealthScreen =
  | 'hub'
  | 'vitek_welcome'
  | 'vitek_consent'
  | 'vitek_upload'
  | 'vitek_processing'
  | 'vitek_results'
  | 'vitek_share'
  | 'telemedicine'
  | 'facilities'
  | 'medications';

/**
 * Health Page — state machine router for the Health module.
 *
 * SAFETY-CRITICAL: the results screen renders ONLY from a real, persisted
 * hlth_vitek_analyses row. There are no defaultAnalysis / mockAnalysis
 * fallbacks and safety_validation_passed is never set client-side.
 */
export function HealthPage() {
  const { user } = useAuth();
  const [screen, setScreen] = useState<HealthScreen>('hub');
  const [documentCount, setDocumentCount] = useState(0);
  const [analysisId, setAnalysisId] = useState('');
  const [analysis, setAnalysis] = useState<VitekAnalysis | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [internalUserId, setInternalUserId] = useState('');

  // Resolve the internal user id via a client-reachable RPC (falls back to the
  // auth uid, which is what the health.* tables key on).
  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    (async () => {
      const resolved = await resolveInternalUserId(user.id);
      if (!cancelled) setInternalUserId(resolved);
    })();
    return () => { cancelled = true; };
  }, [user?.id]);

  const userId = internalUserId || user?.id || '';

  /* ── Navigation handlers ── */

  const handleHubNavigate = useCallback((module: string) => {
    switch (module) {
      case 'vitek':
        setScreen('vitek_welcome');
        break;
      case 'telemedicine':
      case 'facilities':
      case 'medications':
        setScreen(module as HealthScreen);
        break;
      default:
        setScreen('hub');
    }
  }, []);

  /**
   * After uploads succeed, invoke the analysis edge function. We capture only
   * the returned analysis_id and any honest error — never fabricated content.
   */
  const handleUploadComplete = useCallback(async (docIds: string[]) => {
    setDocumentCount(docIds.length);
    setAnalysis(null);
    setAnalysisId('');
    setStartError(null);
    setScreen('vitek_processing');

    const { analysisId: newId, persisted, error } = await startVitekAnalysis(docIds);
    if (error || !newId) {
      setStartError(error || 'start');
      return;
    }
    if (!persisted) {
      // The edge function could not persist a durable analysis row, so there is
      // nothing to poll. Surface an honest unavailable state — never fabricate.
      setStartError('unavailable');
      return;
    }
    setAnalysisId(newId);
  }, []);

  /** Called by the progress screen when the real persisted row is terminal. */
  const handleAnalysisComplete = useCallback((completed: VitekAnalysis) => {
    setAnalysis(completed);
    setScreen('vitek_results');
  }, []);

  /** Retry: re-run the same documents is not possible (files are gone), so we
   * send the user back to upload to re-attempt the flow honestly. */
  const handleAnalysisRetry = useCallback(() => {
    setStartError(null);
    setAnalysis(null);
    setAnalysisId('');
    setScreen('vitek_upload');
  }, []);

  /* ═══ RENDER ═══ */

  switch (screen) {
    case 'hub':
      return <HealthHub onNavigate={handleHubNavigate} />;

    case 'vitek_welcome':
      return (
        <VitekWelcomeScreen
          onStart={() => setScreen('vitek_consent')}
          onBack={() => setScreen('hub')}
        />
      );

    case 'vitek_consent':
      return (
        <VitekConsentScreen
          userId={userId}
          onAccept={() => setScreen('vitek_upload')}
          onBack={() => setScreen('vitek_welcome')}
        />
      );

    case 'vitek_upload':
      return (
        <VitekDocumentUpload
          userId={userId}
          onUploadComplete={handleUploadComplete}
          onBack={() => setScreen('vitek_consent')}
        />
      );

    case 'vitek_processing':
      return (
        <VitekAnalysisProgress
          analysisId={analysisId}
          documentCount={documentCount}
          startError={startError}
          onComplete={handleAnalysisComplete}
          onRetry={handleAnalysisRetry}
          onBack={() => setScreen('hub')}
        />
      );

    case 'vitek_results':
      // Gate strictly on a real, persisted analysis row. No fabricated fallback.
      if (!analysis) {
        return (
          <VitekAnalysisProgress
            analysisId={analysisId}
            documentCount={documentCount}
            startError={startError}
            onComplete={handleAnalysisComplete}
            onRetry={handleAnalysisRetry}
            onBack={() => setScreen('hub')}
          />
        );
      }
      return (
        <VitekAnalysisResults
          analysis={analysis}
          onBack={() => setScreen('hub')}
          onShare={() => setScreen('vitek_share')}
          onFindDoctor={() => setScreen('telemedicine')}
          onFindFacility={() => setScreen('facilities')}
        />
      );

    case 'vitek_share':
      return (
        <VitekDoctorShare
          analysisId={analysisId}
          userId={userId}
          onBack={() => setScreen('vitek_results')}
        />
      );

    case 'telemedicine':
      return <HealthTelemedicine userId={userId} onBack={() => setScreen('hub')} />;

    case 'facilities':
      return <HealthFacilities onBack={() => setScreen('hub')} />;

    case 'medications':
      return <HealthMedications onBack={() => setScreen('hub')} />;

    default:
      return <HealthHub onNavigate={handleHubNavigate} />;
  }
}
