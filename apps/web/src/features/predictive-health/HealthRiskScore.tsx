import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useUserData } from '@/hooks/useSupabase';
import { PhAuthGate, PhEmpty, PhError, PhLoading, PhMedicalDisclaimer } from './components';
import { PH_VIEWS, type RiskAssessment } from './types';

interface Props { onBack: () => void; }

function scoreColor(score: number): string {
  if (score < 25) return '#10b981';
  if (score < 50) return '#f59e0b';
  return '#dc2626';
}

/** Accessible score ring: conic gradient is decorative (aria-hidden); the
 *  numeric value is real text and the wrapper carries a descriptive label. */
function ScoreRing({ score, label }: { score: number; label: string }) {
  const color = scoreColor(score);
  const deg = Math.max(0, Math.min(100, score)) * 3.6;
  return (
    <div className="ph-score-ring" role="img" aria-label={label} style={{ margin: '0 auto 0.75rem' }}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute', width: 120, height: 120, borderRadius: '50%',
          background: `conic-gradient(${color} 0deg, ${color} ${deg}deg, #e5e7eb ${deg}deg)`,
        }}
      />
      <div style={{ position: 'relative', width: 96, height: 96, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <div style={{ fontSize: '1.8rem', fontWeight: 800, color }}>{score}</div>
        <div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>/ 100</div>
      </div>
    </div>
  );
}

export function HealthRiskScore({ onBack }: Props) {
  const { t } = useTranslation('predictive-health');
  const { user, isLoading: authLoading } = useAuth();
  const { data, loading, error, refetch } = useUserData<RiskAssessment>(PH_VIEWS.risk, {
    orderBy: { column: 'assessed_at', ascending: false },
    limit: 1,
  });

  const latest = data[0];

  const riskLevelText = (score: number): string => {
    if (score < 25) return t('risk.levelLow');
    if (score < 50) return t('risk.levelModerate');
    return t('risk.levelHigh');
  };

  const categoryEntries: Array<[string, number]> = latest?.category_scores
    ? Object.entries(latest.category_scores).filter(
        (e): e is [string, number] => typeof e[1] === 'number',
      )
    : [];

  return (
    <div>
      <button type="button" className="ph-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('risk.heading')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>{t('risk.sub')}</p>

      <PhMedicalDisclaimer />

      {authLoading ? null : !user ? (
        <PhAuthGate />
      ) : loading ? (
        <PhLoading rows={2} />
      ) : error ? (
        <PhError message={error} onRetry={refetch} />
      ) : !latest || latest.overall_score === null ? (
        <PhEmpty title={t('risk.emptyTitle')} body={t('risk.emptyBody')} />
      ) : (
        <>
          {/* Overall score (real row only) */}
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', textAlign: 'center', position: 'relative' }}>
            <ScoreRing
              score={latest.overall_score}
              label={t('risk.ringLabel', { score: latest.overall_score, level: riskLevelText(latest.overall_score) })}
            />
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>{t('risk.overallTitle')}</div>
            <div style={{ fontSize: '0.82rem', color: scoreColor(latest.overall_score), fontWeight: 600 }}>
              {riskLevelText(latest.overall_score)}
            </div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af', marginTop: '0.4rem' }}>
              {t('risk.assessedAt', { date: new Date(latest.assessed_at).toLocaleDateString() })}
            </div>
          </div>

          {/* Per-category scores — only what the real row stored */}
          {categoryEntries.length > 0 && (
            <div className="ph-section">
              <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('risk.categories')}</h2>
              {categoryEntries.map(([name, score]) => {
                const color = scoreColor(score);
                return (
                  <div key={name} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{name}</div>
                      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                        <span style={{ fontWeight: 800, color }}>{score}%</span>
                        <span className="ph-badge" style={{ background: '#f1f5f9', color: '#334155', border: 'none' }}>{riskLevelText(score)}</span>
                      </div>
                    </div>
                    <div
                      role="img"
                      aria-label={t('risk.barLabel', { name, score, level: riskLevelText(score) })}
                      style={{ height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}
                    >
                      <div aria-hidden="true" style={{ height: '100%', width: `${Math.max(0, Math.min(100, score))}%`, background: color, borderRadius: 3 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Recommendations from the real row */}
          {latest.recommendations && latest.recommendations.length > 0 && (
            <div className="ph-section">
              <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>{t('risk.recommendations')}</h2>
              <ul style={{ margin: 0, paddingLeft: '1.1rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {latest.recommendations.map((r, i) => (
                  <li key={i} style={{ fontSize: '0.8rem', color: '#374151' }}>{r}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
