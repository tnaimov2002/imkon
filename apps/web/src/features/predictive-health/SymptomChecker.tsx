import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { ArrowLeft, Save, Hourglass, ClipboardList } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { useSupabaseMutation } from '@/hooks/useSupabase';
import { PhAuthGate, PhMedicalDisclaimer } from './components';
import { PH_VIEWS, type SymptomSession } from './types';

interface Props { onBack: () => void; }

/** Body parts and their symptom catalogue. Keys are i18n keys in the
 *  predictive-health namespace (symptoms.parts.* / symptoms.catalogue.*). */
const SYMPTOM_DB: Record<string, string[]> = {
  head: ['headache', 'dizziness', 'memoryLoss', 'concentration'],
  eye: ['visionBlur', 'eyePain', 'eyeRedness', 'doubleVision'],
  ear: ['hearingLoss', 'earPain', 'tinnitus', 'balance'],
  throat: ['soreThroat', 'swallowing', 'voiceChange', 'cough'],
  chest: ['chestPain', 'shortBreath', 'palpitations', 'chestTight'],
  abdomen: ['abdominalPain', 'nausea', 'diarrhea', 'vomiting', 'constipation'],
  back: ['backPain', 'stiffness', 'numbness'],
  general: ['fatigue', 'fever', 'sweating', 'weightChange', 'appetiteLoss'],
};
const BODY_PARTS = Object.keys(SYMPTOM_DB);

const sessionSchema = z.object({
  body_part: z.string().min(1),
  selected_symptoms: z.array(z.string().min(1)).min(1),
});

export function SymptomChecker({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();
  const { insert, loading } = useSupabaseMutation<SymptomSession>(PH_VIEWS.symptoms);

  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  const toggleSymptom = (s: string) =>
    setSelectedSymptoms((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  // Move focus to the result heading once the session is saved (a11y).
  useEffect(() => {
    if (saved) resultHeadingRef.current?.focus();
  }, [saved]);

  const handleSubmit = async () => {
    if (!user?.id) {
      toast.error(t('common.authBody'));
      return;
    }
    // Persist the user-reported symptoms, with the resolved labels so the
    // saved record is human-readable regardless of locale changes later.
    const symptomLabels = selectedSymptoms.map((s) =>
      t(`symptoms.catalogue.${s}`, { defaultValue: s }),
    );
    const bodyPartLabel = selectedPart
      ? t(`symptoms.parts.${selectedPart}`, { defaultValue: selectedPart })
      : '';

    const parsed = sessionSchema.safeParse({
      body_part: bodyPartLabel,
      selected_symptoms: symptomLabels,
    });
    if (!parsed.success) {
      toast.error(t('symptoms.validation'));
      return;
    }

    const row = await insert({
      user_id: user.id,
      body_part: parsed.data.body_part,
      selected_symptoms: parsed.data.selected_symptoms,
      // No fabricated AI output. Triage stays pending until a real model is
      // configured server-side; we honestly record the unprocessed state.
      severity_assessment: 'pending',
      ai_results: null,
    });

    if (row) {
      setSaved(true);
      toast.success(t('symptoms.savedToast'));
    } else {
      toast.error(t('common.saveError'));
    }
  };

  const resetForm = () => {
    setSaved(false);
    setSelectedSymptoms([]);
    setSelectedPart(null);
  };

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('symptoms.heading')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>{t('symptoms.sub')}</p>

      <PhMedicalDisclaimer emphatic />

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : !saved ? (
        <>
          <div className="ph-section">
            <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('symptoms.step1')}</h2>
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }} role="group" aria-label={t('symptoms.step1')}>
              {BODY_PARTS.map((p) => {
                const active = selectedPart === p;
                return (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={active}
                    onClick={() => { setSelectedPart(p); setSelectedSymptoms([]); }}
                    className="ph-toggle"
                    style={{
                      background: active ? 'var(--ph-gradient)' : '#f8fafc',
                      color: active ? 'white' : '#374151',
                      border: active ? 'none' : '1px solid #e5e7eb',
                    }}
                  >
                    {active ? '✓ ' : ''}{t(`symptoms.parts.${p}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {selectedPart && SYMPTOM_DB[selectedPart] && (
            <div className="ph-section">
              <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('symptoms.step2')}</h2>
              <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }} role="group" aria-label={t('symptoms.step2')}>
                {SYMPTOM_DB[selectedPart].map((s) => {
                  const active = selectedSymptoms.includes(s);
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleSymptom(s)}
                      className="ph-toggle"
                      style={{
                        background: active ? '#ffe4e6' : '#f8fafc',
                        color: active ? '#be123c' : '#374151',
                        border: `1.5px solid ${active ? '#fda4af' : '#e5e7eb'}`,
                      }}
                    >
                      {active ? '✓ ' : ''}{t(`symptoms.catalogue.${s}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {selectedSymptoms.length > 0 && (
            <button
              type="button"
              className="ph-btn ph-btn-primary"
              onClick={handleSubmit}
              disabled={loading}
              aria-busy={loading || undefined}
              style={{ width: '100%' }}
            >
              <Save size={16} aria-hidden="true" />{' '}
              {loading
                ? t('common.saving')
                : t('symptoms.submit', { count: selectedSymptoms.length })}
            </button>
          )}
        </>
      ) : (
        <div aria-live="polite">
          {/* Honest confirmation: the report is saved; AI triage is pending. */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
            <h2
              ref={resultHeadingRef}
              tabIndex={-1}
              className="ph-section-title"
              style={{ fontSize: '0.95rem', marginBottom: '0.75rem', outline: 'none' }}
            >
              <ClipboardList size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem' }} aria-hidden="true" />
              {t('symptoms.savedTitle')}
            </h2>
            <p style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.75rem' }}>
              {t('symptoms.savedBody')}
            </p>

            <div
              role="status"
              style={{
                display: 'flex', gap: '0.6rem', alignItems: 'flex-start',
                background: '#eff6ff', border: '1.5px solid #bfdbfe', borderRadius: '12px', padding: '0.85rem 1rem',
              }}
            >
              <Hourglass size={18} style={{ color: '#1d4ed8', flexShrink: 0 }} aria-hidden="true" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#1e3a8a' }}>{t('symptoms.pendingTitle')}</div>
                <div style={{ fontSize: '0.76rem', color: '#1e40af' }}>{t('symptoms.pendingBody')}</div>
              </div>
            </div>
          </div>
          <button type="button" className="ph-btn ph-btn-outline" onClick={resetForm} style={{ width: '100%' }}>
            {t('symptoms.again')}
          </button>
        </div>
      )}
    </div>
  );
}
