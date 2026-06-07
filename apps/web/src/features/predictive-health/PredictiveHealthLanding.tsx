import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData } from '@/hooks/useSupabase';
import { PhEmpty, PhError, PhLoading } from './components';
import { PH_VIEWS, type VitalRecord, type VitalType } from './types';

interface Props {
  onGoDashboard: () => void;
  onGoSymptoms: () => void;
  onGoMedications: () => void;
  onGoWearables: () => void;
  onGoRisk: () => void;
  onGoAppointments: () => void;
}

const VITAL_ICON: Record<string, string> = {
  heart_rate: '❤️', blood_pressure: '🩸', oxygen: '🫁', temperature: '🌡️', weight: '⚖️', glucose: '💧',
};
const QUICK_ORDER: VitalType[] = ['heart_rate', 'blood_pressure', 'oxygen', 'temperature', 'weight', 'glucose'];

function QuickStatus() {
  const { t } = useTranslation('predictive-health');
  const { user } = useAuth();
  const { data, loading, error, refetch } = useUserData<VitalRecord>(PH_VIEWS.vitals, {
    orderBy: { column: 'recorded_at', ascending: false },
    limit: 60,
  });

  const latest = useMemo(() => {
    const map = new Map<string, VitalRecord>();
    for (const r of data) if (!map.has(r.vital_type)) map.set(r.vital_type, r);
    return QUICK_ORDER.filter((vt) => map.has(vt)).map((vt) => map.get(vt)!);
  }, [data]);

  if (!user) return null;

  return (
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.75rem' }}>{t('quick.title')}</h2>
      {loading ? (
        <PhLoading rows={2} />
      ) : error ? (
        <PhError message={error} onRetry={refetch} />
      ) : latest.length === 0 ? (
        <PhEmpty title={t('quick.emptyTitle')} body={t('quick.emptyBody')} />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem' }}>
          {latest.map((r) => (
            <div key={r.id} style={{ textAlign: 'center', padding: '0.5rem', borderRadius: '12px', background: '#f8fafc' }}>
              <div style={{ fontSize: '1.2rem' }} aria-hidden="true">{VITAL_ICON[r.vital_type] ?? '📊'}</div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111827' }}>
                {r.vital_type === 'blood_pressure' && r.secondary_value !== null ? `${r.value}/${r.secondary_value}` : r.value}
                <span style={{ fontSize: '0.6rem', fontWeight: 400, color: '#9ca3af' }}> {r.unit}</span>
              </div>
              <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{t(`vitals.types.${r.vital_type}`, { defaultValue: r.vital_type })}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function PredictiveHealthLanding({ onGoDashboard, onGoSymptoms, onGoMedications, onGoWearables, onGoRisk, onGoAppointments }: Props) {
  const { t } = useTranslation('predictive-health');

  const features = [
    { key: 'dashboard', emoji: '📊', handler: onGoDashboard, color: 'var(--ph-gradient)' },
    { key: 'symptoms', emoji: '🩺', handler: onGoSymptoms, color: 'linear-gradient(135deg, #f97316, #fb923c)' },
    { key: 'medications', emoji: '💊', handler: onGoMedications, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
    { key: 'wearables', emoji: '⌚', handler: onGoWearables, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
    { key: 'risk', emoji: '📈', handler: onGoRisk, color: 'linear-gradient(135deg, #14b8a6, #2dd4bf)' },
    { key: 'appointments', emoji: '📅', handler: onGoAppointments, color: 'linear-gradient(135deg, #6b7280, #9ca3af)' },
  ] as const;

  return (
    <div>
      <div className="ph-hero" role="banner">
        <div className="ph-hero-badge"><span aria-hidden="true">🫀</span> {t('hero.badge')}</div>
        <h1 className="ph-hero-title">{t('hero.title')}</h1>
        <p className="ph-hero-sub">{t('hero.sub')}</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button type="button" className="ph-btn ph-btn-primary" onClick={onGoDashboard}>
            <span aria-hidden="true">📊</span> {t('cards.dashboard.title')}
          </button>
          <button type="button" className="ph-btn ph-btn-outline" onClick={onGoSymptoms} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>
            <span aria-hidden="true">🩺</span> {t('cards.symptoms.title')}
          </button>
        </div>
      </div>

      {/* Medical disclaimer */}
      <div role="note" style={{ background: '#fff7ed', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #fed7aa', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '1.3rem' }} aria-hidden="true">⚕️</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#9a3412' }}>{t('disclaimer.title')}</div>
          <div style={{ fontSize: '0.75rem', color: '#c2410c' }}>{t('disclaimer.body')}</div>
        </div>
      </div>

      <div className="ph-section">
        <h2 className="ph-section-title">{t('landing.featuresTitle')}</h2>
        <div className="ph-grid">
          {features.map((f) => (
            <button key={f.key} type="button" className="ph-card" onClick={f.handler} aria-label={t(`cards.${f.key}.title`)}>
              <div className="ph-card-banner" style={{ background: f.color }} aria-hidden="true">{f.emoji}</div>
              <div className="ph-card-body">
                <div className="ph-card-title">{t(`cards.${f.key}.title`)}</div>
                <div className="ph-card-desc">{t(`cards.${f.key}.desc`)}</div>
                <span className="ph-badge ph-badge-rose">{t(`cards.${f.key}.badge`)}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <QuickStatus />
    </div>
  );
}
