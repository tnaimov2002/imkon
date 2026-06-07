import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { TwinNotice } from './TwinStates';
import { loadProfile, type TwinProfile } from './twinApi';

interface Props {
  onBack: () => void;
  onGoCreate: () => void;
}

export function TwinDashboard({ onBack, onGoCreate }: Props) {
  const { t } = useTranslation('digital-twin');
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [profile, setProfile] = useState<TwinProfile | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await loadProfile(user.id);
    if (res.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (res.error) toast.error(t('dashboardScreen.loadError'));
    setProfile(res.data);
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div>
      <button className="twin-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('dashboardScreen.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>{t('dashboardScreen.subtitle')}</p>

      {loading ? (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      ) : backendMissing ? (
        <TwinNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
      ) : !profile ? (
        <TwinNotice icon="🪞" tone="neutral" title={t('dashboardScreen.noProfileTitle')} body={t('dashboardScreen.noProfileBody')}>
          <button className="twin-btn twin-btn-primary" onClick={onGoCreate} style={{ marginTop: '1rem' }}>
            {t('dashboardScreen.createNow')}
          </button>
        </TwinNotice>
      ) : (
        <>
          {/* Twin summary — real avatar + status, no fabricated narrative */}
          <div style={{ background: 'white', borderRadius: 16, padding: '1.25rem', border: '1.5px solid #99f6e4', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--twin-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }} aria-hidden="true">
                {profile.avatar ?? '🪞'}
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: '1rem', color: '#111827' }}>{t('dashboardScreen.title')}</div>
                <div style={{ fontSize: '0.78rem', color: profile.isActive ? '#0f766e' : '#6b7280', fontWeight: 600 }}>
                  {profile.isActive ? t('dashboardScreen.active') : t('dashboardScreen.inactive')}
                </div>
                {profile.lastUpdatedAt && (
                  <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>
                    {t('dashboardScreen.lastUpdated')}: {new Date(profile.lastUpdatedAt).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Enabled data sources — real */}
          <div className="twin-section">
            <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>{t('dashboardScreen.sourcesTitle')}</h2>
            {profile.dataSourcesEnabled.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#4b5563' }}>{t('dashboardScreen.noSources')}</p>
            ) : (
              <div style={{ display: 'grid', gap: '0.4rem' }}>
                {profile.dataSourcesEnabled.map((s) => (
                  <div key={s} style={{ background: 'white', borderRadius: 12, padding: '0.6rem 0.85rem', border: '1.5px solid #f3f4f6' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>{t(`dataSources.${s}`)}</span>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280', marginLeft: '0.4rem' }}>{t(`dataSources.${s}Desc`)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Style + avatar */}
          <div className="twin-section">
            <div style={{ display: 'grid', gap: '0.4rem' }}>
              <div style={{ background: 'white', borderRadius: 12, padding: '0.6rem 0.85rem', border: '1.5px solid #f3f4f6', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', color: '#4b5563' }}>{t('dashboardScreen.styleTitle')}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>
                  {profile.communicationStyle ? t(`styles.${profile.communicationStyle}`) : '—'}
                </span>
              </div>
            </div>
          </div>

          {/* Honest capability note (replaces fabricated health/behavior narrative) */}
          <div style={{ background: '#f0fdfa', borderRadius: 12, padding: '0.85rem 1rem', fontSize: '0.78rem', color: '#115e59', lineHeight: 1.5 }}>
            {t('dashboardScreen.honestNote')}
          </div>
        </>
      )}
    </div>
  );
}
