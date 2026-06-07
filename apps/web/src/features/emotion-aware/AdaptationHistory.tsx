import { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, Check, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmoNotice } from './EmotionStates';
import { fetchAdaptations, type AdaptationRow } from './emotionApi';

interface Props {
  onBack: () => void;
}

interface DayGroup {
  date: string;
  items: AdaptationRow[];
}

/** Group adaptation rows by local calendar day, newest first. */
function groupByDay(rows: AdaptationRow[]): DayGroup[] {
  const map = new Map<string, AdaptationRow[]>();
  for (const r of rows) {
    const key = r.applied_at ? new Date(r.applied_at).toLocaleDateString() : '—';
    const arr = map.get(key) ?? [];
    arr.push(r);
    map.set(key, arr);
  }
  return Array.from(map.entries()).map(([date, items]) => ({ date, items }));
}

export function AdaptationHistory({ onBack }: Props) {
  const { t } = useTranslation('emotion-aware');
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [backendMissing, setBackendMissing] = useState(false);
  const [rows, setRows] = useState<AdaptationRow[]>([]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const res = await fetchAdaptations(user.id, 500);
    if (res.backendMissing) {
      setBackendMissing(true);
      setLoading(false);
      return;
    }
    if (res.error) toast.error(t('historyScreen.loadError'));
    setRows(res.data);
    setLoading(false);
  }, [user, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = useMemo(() => {
    const total = rows.length;
    const accepted = rows.filter((r) => r.user_accepted === true).length;
    const declined = rows.filter((r) => r.user_accepted === false).length;
    const rate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    return { total, accepted, declined, rate };
  }, [rows]);

  const groups = useMemo(() => groupByDay(rows), [rows]);

  return (
    <div>
      <button className="emo-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back')}
      </button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>
        {t('historyScreen.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
        {t('historyScreen.subtitle')}
      </p>

      {loading ? (
        <div style={{ display: 'grid', gap: '0.75rem' }}>
          <Skeleton className="h-20 w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-2xl" />
        </div>
      ) : backendMissing ? (
        <EmoNotice icon="🔌" tone="info" title={t('backendMissing.title')} body={t('backendMissing.body')} />
      ) : rows.length === 0 ? (
        <EmoNotice icon="📜" tone="neutral" title={t('historyScreen.title')} body={t('historyScreen.empty')} />
      ) : (
        <>
          {/* Summary computed from real rows */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
              gap: '0.5rem',
              marginBottom: '1.5rem',
            }}
          >
            {[
              { num: String(summary.total), label: t('historyScreen.summaryTotal'), color: '#6d28d9' },
              { num: String(summary.accepted), label: t('historyScreen.summaryAccepted'), color: '#047857' },
              { num: String(summary.declined), label: t('historyScreen.summaryDeclined'), color: '#b91c1c' },
              { num: `${summary.rate}%`, label: t('historyScreen.summaryRate'), color: '#0369a1' },
            ].map((s) => (
              <div key={s.label} style={{ background: 'white', borderRadius: 12, padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
                <div style={{ fontSize: '0.66rem', color: '#6b7280' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {groups.map((day) => (
            <div key={day.date} className="emo-section">
              <h2 className="emo-section-title" style={{ fontSize: '0.9rem' }}>{day.date}</h2>
              {day.items.map((item) => {
                const accepted = item.user_accepted === true;
                return (
                  <div
                    key={item.id}
                    style={{
                      background: accepted ? '#ecfdf5' : '#fffbeb',
                      borderRadius: 12,
                      padding: '0.75rem 0.85rem',
                      marginBottom: '0.4rem',
                    }}
                  >
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
                      {accepted ? (
                        <Check size={16} color="#047857" aria-label={t('dashboardScreen.accepted')} />
                      ) : (
                        <X size={16} color="#b45309" aria-label={t('dashboardScreen.declined')} />
                      )}
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', flex: 1, color: '#111827' }}>
                        {item.adaptation_type ?? '—'}
                      </span>
                      {item.applied_at && (
                        <span style={{ fontSize: '0.7rem', color: '#6b7280' }}>
                          {new Date(item.applied_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      )}
                    </div>
                    {item.reason && (
                      <div style={{ fontSize: '0.75rem', color: '#4b5563' }}>
                        {t('historyScreen.reason')}: {item.reason}
                      </div>
                    )}
                    {item.user_feedback && (
                      <div style={{ fontSize: '0.74rem', color: '#6d28d9', marginTop: '0.15rem', fontStyle: 'italic' }}>
                        “{item.user_feedback}”
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </>
      )}
    </div>
  );
}
