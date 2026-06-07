import { useState, useCallback } from 'react';
import { ArrowLeft, ShieldCheck, Lock, PartyPopper } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { EmoSwitch } from './EmotionStates';
import {
  saveConfig,
  isSensitiveSource,
  EMOTION_SOURCES,
  type EmotionSource,
} from './emotionApi';

interface Props {
  onBack: () => void;
  onComplete: () => void;
}

type Step = 0 | 1 | 2;

export function EmotionSetup({ onBack, onComplete }: Props) {
  const { t } = useTranslation('emotion-aware');
  const { user } = useAuth();

  const [step, setStep] = useState<Step>(0);
  const [selected, setSelected] = useState<Set<EmotionSource>>(new Set());
  const [saving, setSaving] = useState(false);

  const STEP_LABELS = [
    t('setupScreen.steps.intro'),
    t('setupScreen.steps.sources'),
    t('setupScreen.steps.review'),
  ];

  const toggle = useCallback((source: EmotionSource, next: boolean) => {
    setSelected((prev) => {
      const set = new Set(prev);
      if (next) set.add(source);
      else set.delete(source);
      return set;
    });
  }, []);

  const handleFinish = useCallback(async () => {
    if (!user || saving) return;
    setSaving(true);
    const sources = Array.from(selected);
    const res = await saveConfig(user.id, {
      enabled: sources.length > 0,
      enabledSources: sources,
      cameraPermission: sources.includes('camera'),
      microphonePermission: sources.includes('voice'),
      dataRetentionDays: 30,
    });
    setSaving(false);
    if (res.backendMissing) {
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error) {
      toast.error(t('setupScreen.saveError'));
      return;
    }
    // Wizard completes ONLY after a real persisted save.
    toast.success(t('setupScreen.saved'));
    onComplete();
  }, [user, saving, selected, t, onComplete]);

  return (
    <div>
      <button className="emo-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="emo-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
        {t('setupScreen.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.8rem', marginBottom: '1rem' }}>{t('setupScreen.subtitle')}</p>

      <div
        style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={step + 1}
        aria-label={STEP_LABELS[step]}
      >
        {STEP_LABELS.map((label, i) => (
          <div
            key={label}
            style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--emo-gradient)' : '#e5e7eb' }}
          />
        ))}
      </div>

      {step === 0 && (
        <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }} aria-hidden="true">💜</div>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem', color: '#111827' }}>
            {t('setupScreen.introHeading')}
          </h2>
          <p style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '1rem', lineHeight: 1.6 }}>
            {t('setupScreen.introBody')}
          </p>
          <div style={{ background: '#f5f3ff', borderRadius: 12, padding: '0.75rem', marginBottom: '1rem', fontSize: '0.8rem', color: '#5b21b6', lineHeight: 1.5 }}>
            {t('setupScreen.introPrivacy')}
          </div>
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(1)} style={{ width: '100%' }}>
            {t('setupScreen.continue')}
          </button>
        </div>
      )}

      {step === 1 && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.75rem', color: '#111827' }}>
            {t('setupScreen.sourcesHeading')}
          </h2>
          {EMOTION_SOURCES.map((source) => {
            const checked = selected.has(source);
            const sensitive = isSensitiveSource(source);
            const descId = `emo-setup-desc-${source}`;
            return (
              <div
                key={source}
                style={{
                  background: 'white',
                  borderRadius: 12,
                  padding: '0.75rem',
                  border: '1.5px solid #f3f4f6',
                  marginBottom: '0.4rem',
                  display: 'flex',
                  gap: '0.5rem',
                  alignItems: 'center',
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{t(`sources.${source}`)}</div>
                  <div style={{ fontSize: '0.72rem', color: '#4b5563' }} id={descId}>{t(`sources.${source}Desc`)}</div>
                  <span className={`emo-badge ${sensitive ? 'emo-badge-violet' : 'emo-badge-green'}`} style={{ marginTop: '0.25rem' }}>
                    {sensitive ? <Lock size={11} aria-hidden="true" /> : <ShieldCheck size={11} aria-hidden="true" />}{' '}
                    {sensitive ? t('settingsScreen.needsPermission') : t('settingsScreen.safe')}
                  </span>
                </div>
                <EmoSwitch
                  checked={checked}
                  onChange={(next) => toggle(source, next)}
                  label={t(`sources.${source}`)}
                  describedById={descId}
                />
              </div>
            );
          })}
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(2)} style={{ width: '100%', marginTop: '0.75rem' }}>
            {t('setupScreen.continue')}
          </button>
        </div>
      )}

      {step === 2 && (
        <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem', border: '1.5px solid #ddd6fe', textAlign: 'center' }}>
          <PartyPopper size={36} color="#6d28d9" aria-hidden="true" style={{ margin: '0 auto 0.5rem' }} />
          <h2 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827', marginBottom: '0.5rem' }}>
            {t('setupScreen.reviewHeading')}
          </h2>
          {selected.size === 0 ? (
            <p style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '1rem', lineHeight: 1.6 }}>
              {t('setupScreen.reviewNone')}
            </p>
          ) : (
            <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111827', marginBottom: '0.4rem' }}>
                {t('setupScreen.reviewSelected')}:
              </div>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', fontSize: '0.82rem', color: '#4b5563', lineHeight: 1.6 }}>
                {Array.from(selected).map((s) => (
                  <li key={s}>{t(`sources.${s}`)}</li>
                ))}
              </ul>
            </div>
          )}
          <button className="emo-btn emo-btn-primary" onClick={handleFinish} disabled={saving} style={{ width: '100%' }}>
            {saving ? t('setupScreen.finishing') : t('setupScreen.finish')}
          </button>
        </div>
      )}
    </div>
  );
}
