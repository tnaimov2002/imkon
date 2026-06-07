import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmoNotice } from './EmotionStates';
import {
  fetchInferences,
  fetchAdaptations,
  type StateInferenceRow,
  type AdaptationRow,
} from './emotionApi';

interface Props {
  onBack: () => void;
}

/** Localize a state slug; fall back to "unknown" for anything we don't recognise. */
function useStateLabel() {
  const { t } = useTranslation('emotion-aware');
  return (slug: string | null): string => {
    if (!slug) return t('states.unknown');
    const known = ['calm', 'focused', 'positive', 'tired', 'anxious'];
    return known.includes(slug) ? t(`states.${slug}`) : slug;
  };
}

/** Parse a jsonb probabilities map into [label, pct] pairs, defensively. */
function toProbabilityPairs(raw: unknown): Array<{ key: string; pct: number }> {
  if (!raw || typeof raw !== 'object') return [];
  const entries = Object.entries(raw as Record<string, unknown>);
  return entries
    .map(([key, value]) => ({ key, pct: typeof value === 'number' ? Math.round(value * 100) : 0 }))
    .filter((p) => p.pct > 0)
    .sort((a, b) => b.pct - a.pct);
}

export function EmotionDashboard({ onBack }: Props) {
  const { t } = useTranslation('emotion-aware');
  const { user } = useAuth();
  const stateLabel = useStateLabel();

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [inferences, setInferences] = useState<StateInferenceRow[]>([]);
  const [adaptations, setAdaptations] = useState<AdaptationRow[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [inf, adp] = await Promise.all([
      fetchInferences(user.id),
      fetchAdaptations(user.id),
    ]);
    if (inf.backendMissing || adp.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (inf.error || adp.error) {
      toast.error(t('dashboardScreen.loadError'));
    }
    setInferences(inf.data);
    setAdaptations(adp.data);
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const latest = inferences[0] ?? null;
  const probabilities = latest ? toProbabilityPairs(latest.state_probabilities) : [];

  return (
    <div>
      <button className="emo-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('dashboardScreen.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        {t('dashboardScreen.subtitle')}
      </p>

      {loading ? (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
      ) : backendMissing ? (
        <EmoNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
      ) : (
        <>
          {/* Current state — honest empty when no real inference exists */}
          <div className="emo-section">
            {latest ? (
              <div style={{ background: 'white', borderRadius: 16, padding: '1.25rem', border: '1.5px solid #ddd6fe' }}>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827', marginBottom: '0.25rem' }}>
                  {t('dashboardScreen.currentTitle')}: {stateLabel(latest.inferred_state)}
                </div>
                {latest.confidence != null && (
                  <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
                    {t('dashboardScreen.confidence')}: {Math.round(latest.confidence * 100)}%
                  </div>
                )}
                {latest.inferred_at && (
                  <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.75rem' }}>
                    {t('dashboardScreen.inferredAt')}: {new Date(latest.inferred_at).toLocaleString()}
                  </div>
                )}
                {probabilities.length > 0 && (
                  <>
                    <h3 style={{ fontWeight: 700, fontSize: '0.85rem', margin: '0.5rem 0' }}>
                      {t('dashboardScreen.probabilities')}
                    </h3>
                    {probabilities.map((p) => (
                      <div key={p.key} style={{ marginBottom: '0.4rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.1rem' }}>
                          <span>{stateLabel(p.key)}</span>
                          <span style={{ fontWeight: 700, color: '#6d28d9' }}>{p.pct}%</span>
                        </div>
                        <div style={{ height: 5, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${p.pct}%`, background: 'var(--emo-gradient)', borderRadius: 3 }} />
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            ) : (
              <EmoNotice
                icon="🌙"
                tone="neutral"
                title={t('dashboardScreen.noInferencesTitle')}
                body={t('dashboardScreen.noInferencesBody')}
              />
            )}
          </div>

          {/* Applied adaptations — real rows only */}
          <div className="emo-section">
            <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>
              {t('dashboardScreen.adaptationsTitle')}
            </h2>
            {adaptations.length === 0 ? (
              <p style={{ fontSize: '0.85rem', color: '#4b5563' }}>{t('dashboardScreen.noAdaptationsBody')}</p>
            ) : (
              adaptations.map((a) => {
                const accepted = a.user_accepted === true;
                return (
                  <div
                    key={a.id}
                    style={{
                      background: accepted ? '#ecfdf5' : '#fffbeb',
                      borderRadius: 12,
                      padding: '0.6rem 0.85rem',
                      marginBottom: '0.3rem',
                      display: 'flex',
                      gap: '0.5rem',
                      alignItems: 'center',
                      fontSize: '0.82rem',
                    }}
                  >
                    {accepted ? (
                      <Check size={16} color="#047857" aria-label={t('dashboardScreen.accepted')} />
                    ) : (
                      <X size={16} color="#b45309" aria-label={t('dashboardScreen.declined')} />
                    )}
                    <div style={{ flex: 1 }}>
                      <span style={{ fontWeight: 600, color: '#111827' }}>{a.adaptation_type ?? '—'}</span>
                      {a.reason && <span style={{ color: '#6b7280', marginLeft: '0.3rem' }}>· {a.reason}</span>}
                    </div>
                    {a.applied_at && (
                      <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>
                        {new Date(a.applied_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
