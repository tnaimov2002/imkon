import { useState, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { TwinSwitch } from './TwinStates';
import {
  saveProfile,
  TWIN_DATA_SOURCES,
  COMMUNICATION_STYLES,
  TWIN_AVATARS,
  type TwinDataSource,
  type CommunicationStyle,
} from './twinApi';

interface Props {
  onBack: () => void;
  onComplete: () => void;
}

type Step = 0 | 1 | 2 | 3 | 4;

export function TwinCreation({ onBack, onComplete }: Props) {
  const { t } = useTranslation('digital-twin');
  const { user } = useAuth();

  const [step, setStep] = useState<Step>(0);
  const [sources, setSources] = useState<Set<TwinDataSource>>(new Set());
  const [style, setStyle] = useState<CommunicationStyle | null>(null);
  const [avatar, setAvatar] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const STEP_LABELS = [
    t('createScreen.steps.intro'),
    t('createScreen.steps.consent'),
    t('createScreen.steps.style'),
    t('createScreen.steps.avatar'),
    t('createScreen.steps.review'),
  ];

  const toggleSource = useCallback((source: TwinDataSource, next: boolean) => {
    setSources((prev) => {
      const set = new Set(prev);
      if (next) set.add(source);
      else set.delete(source);
      return set;
    });
  }, []);

  const handleCreate = useCallback(async () => {
    if (!user || saving) return;
    setSaving(true);
    const res = await saveProfile(user.id, {
      dataSourcesEnabled: Array.from(sources),
      communicationStyle: style,
      avatar,
    });
    setSaving(false);
    if (res.backendMissing) {
      toast.error(t('backendMissing.title'));
      return;
    }
    if (res.error || !res.data) {
      toast.error(t('createScreen.createError'));
      return;
    }
    // Wizard completes ONLY after a real persisted insert/upsert.
    toast.success(t('createScreen.created'));
    onComplete();
  }, [user, saving, sources, style, avatar, t, onComplete]);

  return (
    <div>
      <button className="twin-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="twin-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>
        {t('createScreen.title')}
      </h1>

      <div
        style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem' }}
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={5}
        aria-valuenow={step + 1}
        aria-label={STEP_LABELS[step]}
      >
        {STEP_LABELS.map((label, i) => (
          <div key={label} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--twin-gradient)' : '#e5e7eb' }} />
        ))}
      </div>

      {/* Step 0 — intro */}
      {step === 0 && (
        <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }} aria-hidden="true">🪞</div>
          <h2 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem', color: '#111827' }}>{t('createScreen.introHeading')}</h2>
          <p style={{ fontSize: '0.85rem', color: '#4b5563', marginBottom: '1rem', lineHeight: 1.6 }}>{t('createScreen.introBody')}</p>
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(1)} style={{ width: '100%' }}>{t('createScreen.introUnderstood')}</button>
        </div>
      )}

      {/* Step 1 — consent toggles */}
      {step === 1 && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem', color: '#111827' }}>{t('createScreen.consentHeading')}</h2>
          <p style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '0.75rem' }}>{t('createScreen.consentHint')}</p>
          {TWIN_DATA_SOURCES.map((source) => {
            const checked = sources.has(source);
            const descId = `twin-src-desc-${source}`;
            return (
              <div key={source} style={{ background: 'white', borderRadius: 12, padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{t(`dataSources.${source}`)}</div>
                  <div style={{ fontSize: '0.72rem', color: '#4b5563' }} id={descId}>{t(`dataSources.${source}Desc`)}</div>
                </div>
                <TwinSwitch checked={checked} onChange={(next) => toggleSource(source, next)} label={t(`dataSources.${source}`)} describedById={descId} />
              </div>
            );
          })}
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(2)} style={{ width: '100%', marginTop: '0.75rem' }}>{t('createScreen.continue')}</button>
        </div>
      )}

      {/* Step 2 — communication style */}
      {step === 2 && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.25rem', color: '#111827' }}>{t('createScreen.styleHeading')}</h2>
          <p style={{ fontSize: '0.78rem', color: '#4b5563', marginBottom: '0.75rem' }}>{t('createScreen.styleHint')}</p>
          <div role="radiogroup" aria-label={t('createScreen.styleHeading')} style={{ display: 'grid', gap: '0.5rem' }}>
            {COMMUNICATION_STYLES.map((s) => {
              const selected = style === s;
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setStyle(s)}
                  className="twin-btn"
                  style={{
                    justifyContent: 'flex-start',
                    background: selected ? 'var(--twin-gradient)' : 'white',
                    color: selected ? 'white' : '#374151',
                    border: selected ? 'none' : '1.5px solid #d1d5db',
                  }}
                >
                  {t(`styles.${s}`)}
                </button>
              );
            })}
          </div>
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(3)} style={{ width: '100%', marginTop: '0.75rem' }}>{t('createScreen.continue')}</button>
        </div>
      )}

      {/* Step 3 — avatar */}
      {step === 3 && (
        <div>
          <h2 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.75rem', color: '#111827', textAlign: 'center' }}>{t('createScreen.avatarHeading')}</h2>
          <div role="radiogroup" aria-label={t('createScreen.avatarHeading')} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
            {TWIN_AVATARS.map((a) => {
              const selected = avatar === a;
              return (
                <button
                  key={a}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={`Avatar ${a}`}
                  onClick={() => setAvatar(a)}
                  style={{
                    fontSize: '2rem',
                    background: '#f0fdfa',
                    borderRadius: 12,
                    padding: '0.5rem',
                    cursor: 'pointer',
                    border: selected ? '2px solid #0d9488' : '2px solid transparent',
                    minHeight: 56,
                  }}
                >
                  <span aria-hidden="true">{a}</span>
                </button>
              );
            })}
          </div>
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(4)} style={{ width: '100%' }}>{t('createScreen.continue')}</button>
        </div>
      )}

      {/* Step 4 — review + real create */}
      {step === 4 && (
        <div style={{ background: 'white', borderRadius: 16, padding: '1.5rem', border: '1.5px solid #99f6e4' }}>
          <h2 style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827', marginBottom: '0.75rem', textAlign: 'center' }}>{t('createScreen.reviewHeading')}</h2>

          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111827' }}>{t('createScreen.reviewSources')}:</div>
            {sources.size === 0 ? (
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{t('createScreen.reviewNoneSources')}</div>
            ) : (
              <ul style={{ margin: '0.25rem 0 0', paddingLeft: '1.1rem', fontSize: '0.82rem', color: '#4b5563', lineHeight: 1.5 }}>
                {Array.from(sources).map((s) => <li key={s}>{t(`dataSources.${s}`)}</li>)}
              </ul>
            )}
          </div>

          <div style={{ marginBottom: '0.75rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111827' }}>{t('createScreen.reviewStyle')}:</div>
            <div style={{ fontSize: '0.82rem', color: '#4b5563' }}>{style ? t(`styles.${style}`) : t('createScreen.reviewNoneStyle')}</div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#111827' }}>{t('createScreen.reviewAvatar')}:</div>
            <div style={{ fontSize: '1.5rem' }} aria-hidden="true">{avatar ?? '—'}</div>
          </div>

          <button className="twin-btn twin-btn-primary" onClick={handleCreate} disabled={saving} style={{ width: '100%' }}>
            {saving ? t('createScreen.creating') : t('createScreen.create')}
          </button>
        </div>
      )}
    </div>
  );
}
