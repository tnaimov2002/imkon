import { ArrowLeft, TrendingUp, TrendingDown, Minus, Lock, AlertTriangle, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useUserData } from '@/hooks/useSupabase';
import type { MoodEntryRow, AssessmentRow } from './mentalHealthApi';

interface Props { onBack: () => void; }

const MAX_MOOD = 7;
const MIN_TREND_ENTRIES = 2;

type TrendKey = 'trendImproving' | 'trendDeclining' | 'trendStable' | 'trendInsufficient';

/** Compute a simple trend by comparing first vs second half of recent entries. */
function computeTrend(orderedOldToNew: number[]): TrendKey {
  if (orderedOldToNew.length < MIN_TREND_ENTRIES) return 'trendInsufficient';
  const mid = Math.floor(orderedOldToNew.length / 2);
  const firstHalf = orderedOldToNew.slice(0, mid);
  const secondHalf = orderedOldToNew.slice(mid);
  const avg = (arr: number[]) => arr.reduce((s, n) => s + n, 0) / arr.length;
  const diff = avg(secondHalf) - avg(firstHalf);
  if (diff > 0.5) return 'trendImproving';
  if (diff < -0.5) return 'trendDeclining';
  return 'trendStable';
}

const TREND_STYLE: Record<TrendKey, { badge: string; icon: typeof TrendingUp }> = {
  trendImproving: { badge: 'mh-badge-green', icon: TrendingUp },
  trendDeclining: { badge: 'mh-badge-amber', icon: TrendingDown },
  trendStable: { badge: 'mh-badge-blue', icon: Minus },
  trendInsufficient: { badge: 'mh-badge-violet', icon: Minus },
};

export function MentalHealthJourney({ onBack }: Props) {
  const { t, i18n } = useTranslation('mental-health');

  const moods = useUserData<MoodEntryRow>('mh_mood_entries', {
    orderBy: { column: 'created_at', ascending: false },
    limit: 7,
  });
  const assessments = useUserData<AssessmentRow>('mh_assessments', {
    orderBy: { column: 'created_at', ascending: false },
    limit: 10,
  });

  // newest-first → oldest-first for the chart
  const moodChart = [...moods.data].reverse();
  const trendKey = computeTrend(moodChart.map((m) => m.mood_score));
  const TrendIcon = TREND_STYLE[trendKey].icon;

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('journey.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '0.5rem' }}>{t('journey.subtitle')}</p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
        <Lock size={13} style={{ color: '#6b7280' }} aria-hidden="true" />
        <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t('journey.privacy')}</span>
      </div>

      {/* Weekly mood chart from real entries */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.5rem', flexWrap: 'wrap' }}>
          <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{t('journey.weeklyMood')}</h2>
          {moodChart.length >= MIN_TREND_ENTRIES && (
            <span className={`mh-badge ${TREND_STYLE[trendKey].badge}`}>
              <TrendIcon size={11} aria-hidden="true" /> {t(`journey.${trendKey}`)}
            </span>
          )}
        </div>

        {moods.loading && (
          <div role="status" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', color: '#6b7280', fontSize: '0.8rem' }}>
            <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" /> {t('common.loading')}
          </div>
        )}

        {!moods.loading && moodChart.length === 0 && (
          <div role="status" style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.82rem', padding: '1.5rem 0' }}>
            {t('journey.moodEmpty')}
          </div>
        )}

        {!moods.loading && moodChart.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, gap: '0.25rem' }}>
            {moodChart.map((m) => {
              const day = new Date(m.created_at).toLocaleDateString(i18n.language, { weekday: 'short' });
              const label = t(`mood.labels.${m.mood_score}`);
              return (
                <div key={m.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', flex: 1 }} title={`${day}: ${label}`}>
                  {m.mood_emoji && <span style={{ fontSize: '1rem' }} aria-hidden="true">{m.mood_emoji}</span>}
                  <div
                    className="mh-mood-bar"
                    role="img"
                    aria-label={`${day}: ${label}`}
                    style={{ width: 28, height: `${(m.mood_score / MAX_MOOD) * 80}px`, background: 'var(--mh-gradient)', borderRadius: 6 }}
                  />
                  <span style={{ fontSize: '0.65rem', color: '#9ca3af', fontWeight: 600 }}>{day}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Screening history from real assessments */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
        <h2 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.75rem' }}>{t('journey.screeningHistory')}</h2>

        {assessments.loading && (
          <div role="status" style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', color: '#6b7280', fontSize: '0.8rem' }}>
            <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" /> {t('common.loading')}
          </div>
        )}

        {!assessments.loading && assessments.data.length === 0 && (
          <div role="status" style={{ textAlign: 'center', color: '#6b7280', fontSize: '0.82rem', padding: '1rem 0' }}>
            {t('journey.screeningEmpty')}
          </div>
        )}

        {!assessments.loading && assessments.data.length > 0 && (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {assessments.data.map((a) => (
              <li key={a.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: '1px solid #f9fafb', gap: '0.5rem', flexWrap: 'wrap' }}>
                <div>
                  <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#111827' }}>{a.assessment_type}</span>
                  <span style={{ fontSize: '0.72rem', color: '#9ca3af', marginLeft: '0.5rem' }}>{new Date(a.created_at).toLocaleDateString(i18n.language)}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.78rem', color: '#374151' }}>{t('journey.scoreLabel', { score: a.total_score })}</span>
                  {a.severity && <span className="mh-badge mh-badge-violet">{t(`severity.${a.severity}`, { defaultValue: a.severity })}</span>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.72rem', color: '#92400e', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        <AlertTriangle size={13} aria-hidden="true" /> {t('journey.medNote')}
      </div>
    </div>
  );
}
