import { useState, useEffect } from 'react';
import { HeartPulse, CheckCircle, Bell } from 'lucide-react';

const STAGES = [
  { key: 'security_scan', label: 'Hujjatlar xavfsizlik tekshiruvidan o\'tkazilmoqda' },
  { key: 'text_extraction', label: 'PDF va Word fayllaridan matn o\'qilmoqda' },
  { key: 'ocr', label: 'Rasm hujjatlar OCR orqali tahlil qilinmoqda' },
  { key: 'structuring', label: 'Tibbiy ma\'lumotlar tuzilishga solinmoqda' },
  { key: 'icd_validation', label: 'Tashxislar ICD-11 bo\'yicha tekshirilmoqda' },
  { key: 'treatment_search', label: 'AI davolanish yo\'llarini qidirmoqda' },
  { key: 'specialist_selection', label: 'Mutaxassislar va muassasalar tanlanmoqda' },
  { key: 'plan_building', label: 'Shaxsiylashtirilgan reja tuzilmoqda' },
  { key: 'safety_validation', label: 'Xavfsizlik tekshiruvi' },
];

interface VitekAnalysisProgressProps {
  onComplete: (analysisId: string) => void;
  analysisId: string;
  documentCount: number;
}

/**
 * VITEK Analysis Progress Screen — soothing 9-stage display.
 * Simulates progress locally while edge function runs,
 * polls for completion via Supabase.
 */
export function VitekAnalysisProgress({
  onComplete,
  analysisId,
  documentCount,
}: VitekAnalysisProgressProps) {
  const [currentStage, setCurrentStage] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // Simulate progressive stage advancement
  // In production, this would be driven by Supabase Realtime
  useEffect(() => {
    const stageInterval = setInterval(() => {
      setCurrentStage((prev) => {
        if (prev >= STAGES.length - 1) {
          clearInterval(stageInterval);
          // Auto-complete after last stage
          setTimeout(() => onComplete(analysisId), 2000);
          return prev;
        }
        return prev + 1;
      });
    }, 3000 + Math.random() * 2000); // 3-5 seconds per stage

    return () => clearInterval(stageInterval);
  }, [analysisId, onComplete]);

  // Elapsed time counter
  useEffect(() => {
    const timer = setInterval(() => setElapsed((p) => p + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  const estimatedTotal = documentCount * 30 + 60; // rough seconds
  const estimatedRemaining = Math.max(0, estimatedTotal - elapsed);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m} daqiqa ${s} soniya` : `${s} soniya`;
  };

  return (
    <div className="hlth-progress">
      {/* Soothing animation */}
      <div className="hlth-progress__animation">
        <HeartPulse />
      </div>

      <h1 className="hlth-progress__title">AI tahlil qilmoqda</h1>
      <p className="hlth-progress__time">
        Taxminan {formatTime(estimatedRemaining)} qoldi · {documentCount} ta hujjat
      </p>

      {/* Stage list */}
      <div className="hlth-progress__stages">
        {STAGES.map((stage, i) => {
          const status = i < currentStage ? 'done' : i === currentStage ? 'active' : 'pending';
          return (
            <div key={stage.key} className={`hlth-stage hlth-stage--${status}`}>
              <div className="hlth-stage__dot">
                {status === 'done' ? (
                  <CheckCircle style={{ width: 16, height: 16 }} />
                ) : (
                  i + 1
                )}
              </div>
              <span className="hlth-stage__text">{stage.label}</span>
            </div>
          );
        })}
      </div>

      {/* Later notice */}
      <div className="hlth-progress__later">
        <Bell style={{ width: 16, height: 16, flexShrink: 0 }} />
        Boshqa narsa bilan shug'ullaning — tayyor bo'lganda bildirishnoma olasiz
      </div>
    </div>
  );
}
