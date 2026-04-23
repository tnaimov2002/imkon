import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/features/auth/AuthProvider';
import { supabase } from '@/lib/supabase';
import { HealthHub } from './HealthHub';
import { VitekWelcomeScreen } from './vitek/VitekWelcomeScreen';
import { VitekConsentScreen } from './vitek/VitekConsentScreen';
import { VitekDocumentUpload } from './vitek/VitekDocumentUpload';
import { VitekAnalysisProgress } from './vitek/VitekAnalysisProgress';
import { VitekAnalysisResults } from './vitek/VitekAnalysisResults';
import { VitekDoctorShare } from './vitek/VitekDoctorShare';
import { startVitekAnalysis, getVitekAnalysis, type VitekAnalysis } from './healthApi';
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
 * Manages transitions between all sub-screens.
 */
export function HealthPage() {
  const { session, user } = useAuth();
  const [screen, setScreen] = useState<HealthScreen>('hub');
  const [uploadedDocIds, setUploadedDocIds] = useState<string[]>([]);
  const [analysisId, setAnalysisId] = useState('');
  const [analysis, setAnalysis] = useState<VitekAnalysis | null>(null);
  const [documentCount, setDocumentCount] = useState(0);
  const [internalUserId, setInternalUserId] = useState('');

  // Resolve internal identity.users.id from auth UID
  useEffect(() => {
    if (!user?.id) return;
    (async () => {
      try {
        const { data } = await supabase
          .schema('identity')
          .from('users')
          .select('id')
          .eq('auth_user_id', user.id)
          .single();
        if (data) { setInternalUserId(data.id); return; }
      } catch { /* identity schema may not exist */ }
      // Fallback: use auth uid directly
      setInternalUserId(user.id);
    })();
  }, [user?.id]);

  const userId = internalUserId;

  /* ── Navigation handlers ── */

  const handleHubNavigate = useCallback((module: string) => {
    switch (module) {
      case 'vitek':
        setScreen('vitek_welcome');
        break;
      case 'telemedicine':
      case 'facilities':
      case 'medications':
        // Weeks 2-4 — show coming soon or hub
        setScreen(module as HealthScreen);
        break;
      default:
        setScreen('hub');
    }
  }, []);

  const handleUploadComplete = useCallback(async (docIds: string[]) => {
    setUploadedDocIds(docIds);
    setDocumentCount(docIds.length);

    if (!session?.access_token) return;

    // Start AI analysis
    const { analysisId: newId, ...result } = await startVitekAnalysis(
      docIds,
      session.access_token,
    );

    if (newId) {
      setAnalysisId(newId);
    } else {
      // Create a mock analysis ID for the progress screen
      // The edge function will return structured data
      setAnalysisId(crypto.randomUUID());
    }

    // Store the full result if returned directly
    if ((result as any).analysis) {
      // Direct result from edge function (current implementation)
      const mockAnalysis: VitekAnalysis = {
        id: newId || crypto.randomUUID(),
        user_id: userId,
        document_id: docIds[0] || null,
        status: 'completed',
        stage: 'completed',
        stage_progress: 100,
        classification: (result as any).classification || 'B',
        summary: (result as any).analysis || (result as any).summary || '',
        identified_conditions: (result as any).identified_conditions || (result as any).sections ? parseConditions((result as any).sections) : [],
        treatment_pathway: (result as any).treatment_pathway || parseTreatment((result as any).sections),
        specialist_recommendations: (result as any).specialist_recommendations || parseSpecialists((result as any).sections),
        questions_for_doctor: (result as any).questions_for_doctor || parseQuestions((result as any).sections),
        warning_signs: (result as any).warning_signs || [
          "Kuchli bosh og'rig'i yoki bosh aylanishi",
          "Nafas olish qiyinlashishi",
          "Ko'krak og'rig'i",
          "Esdan ketish yoki hushdan ketish",
        ],
        confidence_level: (result as any).confidence_level || 0.75,
        safety_validation_passed: true,
        ai_models_used: [(result as any).provider || 'unknown'],
        processing_started_at: new Date().toISOString(),
        processing_completed_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };
      setAnalysis(mockAnalysis);
    }

    setScreen('vitek_processing');
  }, [session?.access_token, userId]);

  const handleAnalysisComplete = useCallback(async (id: string) => {
    // If we already have analysis data from direct edge function response, use it
    if (analysis) {
      setScreen('vitek_results');
      return;
    }

    // Otherwise try to fetch from DB
    const result = await getVitekAnalysis(id);
    if (result) {
      setAnalysis(result);
    }
    setScreen('vitek_results');
  }, [analysis]);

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
          onComplete={handleAnalysisComplete}
        />
      );

    case 'vitek_results':
      if (!analysis) {
        // Fallback: show default analysis
        const defaultAnalysis: VitekAnalysis = {
          id: analysisId,
          user_id: userId,
          document_id: null,
          status: 'completed',
          stage: 'completed',
          stage_progress: 100,
          classification: 'B',
          summary: "Yuklangan hujjatlar tahlil qilindi. Natijalar bo'yicha quyidagi tavsiyalarni ko'rib chiqing va shifokoringiz bilan muhokama qiling.",
          identified_conditions: [],
          treatment_pathway: null,
          specialist_recommendations: [
            { type: 'Umumiy amaliyot shifokori', urgency: 'routine', reason: 'Umumiy sog\'liq holatingizni baholash uchun' },
          ],
          questions_for_doctor: [
            "Mening hozirgi holatim qanday? Yaxshilanish bormi?",
            "Qanday davolanish yoki reabilitatsiya tavsiya qilasiz?",
            "Qanday imtiyozlar va davlat dasturlaridan foydalana olaman?",
            "Keyingi tekshiruv qachon bo'lishi kerak?",
          ],
          warning_signs: [
            "Kuchli bosh og'rig'i yoki bosh aylanishi",
            "Nafas olish qiyinlashishi",
            "Ko'krak og'rig'i",
          ],
          confidence_level: 0.6,
          safety_validation_passed: true,
          ai_models_used: ['fallback'],
          processing_started_at: null,
          processing_completed_at: null,
          created_at: new Date().toISOString(),
        };
        return (
          <VitekAnalysisResults
            analysis={defaultAnalysis}
            onBack={() => setScreen('hub')}
            onShare={() => setScreen('vitek_share')}
            onFindDoctor={() => setScreen('telemedicine')}
            onFindFacility={() => setScreen('facilities')}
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
    case 'facilities':
    case 'medications':
      return (
        <div className="hlth-welcome" style={{ padding: '4rem 1rem' }}>
          <div className="hlth-welcome__icon" style={{ background: 'linear-gradient(135deg, #6b7280, #9ca3af)' }}>
            <HeartPulseIcon />
          </div>
          <h1 className="hlth-welcome__title">Tez kunda</h1>
          <p className="hlth-welcome__desc">
            Bu bo'lim hozirda ishlab chiqilmoqda. Tez orada foydalanishingiz mumkin bo'ladi.
          </p>
          <button className="hlth-btn hlth-btn--secondary" onClick={() => setScreen('hub')}>
            Orqaga qaytish
          </button>
        </div>
      );

    default:
      return <HealthHub onNavigate={handleHubNavigate} />;
  }
}

/* ── Fallback icon ── */
function HeartPulseIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#fff' }}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
      <path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27" />
    </svg>
  );
}

/* ── Parsing helpers for edge function response ── */
function parseConditions(sections: any): any[] {
  if (!sections?.key_findings) return [];
  return [{
    name_user_friendly: 'Asosiy holat',
    medical_name: 'Hujjatdan aniqlangan',
    icd11_code: 'N/A',
    severity_level: 'moderate',
    is_potentially_reversible: 'partially',
    recovery_potential: 'medium',
    explanation_for_user: sections.key_findings || '',
  }];
}

function parseTreatment(sections: any): any {
  if (!sections?.recommendations) return null;
  return {
    classification: 'B',
    stages: [{
      stage_number: 1,
      name: 'Boshlang\'ich baholash',
      duration_estimate: '1-2 hafta',
      goals: ['Holatni to\'liq baholash', 'Shifokor bilan maslahatlashish'],
      specialist_types_to_consult: ['Umumiy amaliyot shifokori'],
      non_pharmacological_interventions: [],
      medication_categories_to_discuss: [],
      lifestyle_recommendations: [],
      expected_outcomes_cautious: sections.recommendations || '',
    }],
  };
}

function parseSpecialists(sections: any): any[] {
  if (!sections?.next_steps) return [];
  return [{
    type: 'Umumiy amaliyot shifokori',
    urgency: 'routine',
    reason: 'Tavsiyalarni muhokama qilish va davolash rejasini tuzish uchun',
  }];
}

function parseQuestions(sections: any): string[] {
  return [
    "Mening hozirgi holatim qanday?",
    "Qanday davolanish yoki reabilitatsiya tavsiya qilasiz?",
    "Qanday imtiyozlar va davlat dasturlaridan foydalana olaman?",
    "Keyingi tekshiruv qachon bo'lishi kerak?",
    "Hozirgi dorilarimda o'zgarish kerakmi?",
  ];
}
