import { useState } from 'react';
import { ArrowLeft, Star, MapPin, Globe, Phone, Video, Send, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSupabaseQuery } from '@/hooks/useSupabase';
import { SkeletonCard } from '@/components/ui';
import { localize } from './localized';
import type { TherapistRow } from './mentalHealthApi';

interface Props { onBack: () => void; }

type FilterKey = 'all' | 'online' | 'inPerson' | 'accessible' | 'sign';

const FILTERS: { key: FilterKey; labelKey: string }[] = [
  { key: 'all', labelKey: 'therapists.filterAll' },
  { key: 'online', labelKey: 'therapists.filterOnline' },
  { key: 'inPerson', labelKey: 'therapists.filterInPerson' },
  { key: 'accessible', labelKey: 'therapists.filterAccessible' },
  { key: 'sign', labelKey: 'therapists.filterSign' },
];

function matchesFilter(t: TherapistRow, filter: FilterKey): boolean {
  switch (filter) {
    case 'online': return t.online;
    case 'inPerson': return t.in_person;
    case 'accessible': return (t.accessibility_features?.length ?? 0) > 0;
    case 'sign':
      return (t.accessibility_features ?? []).includes('sign_language') ||
        (t.languages ?? []).some((l) => l.toLowerCase().includes('sign'));
    default: return true;
  }
}

export function TherapistFinder({ onBack }: Props) {
  const { t, i18n } = useTranslation('mental-health');
  const [filter, setFilter] = useState<FilterKey>('all');
  const { data, loading, error, refetch } = useSupabaseQuery<TherapistRow>('mh_therapists', {
    filters: { is_active: true },
    orderBy: { column: 'rating', ascending: false },
  });

  const filtered = data.filter((th) => matchesFilter(th, filter));

  return (
    <div>
      <button className="mh-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>{t('therapists.title')}</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }} role="status">
        {loading ? t('common.loading') : t('therapists.count', { count: data.length })}
      </p>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem' }} role="group" aria-label={t('therapists.title')}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            aria-pressed={filter === f.key}
            className={`mh-likert-btn ${filter === f.key ? 'selected' : ''}`}
            style={{ fontSize: '0.78rem' }}
            onClick={() => setFilter(f.key)}
          >
            {t(f.labelKey)}
          </button>
        ))}
      </div>

      {loading && (
        <div className="mh-grid-2" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {!loading && error && (
        <div role="alert" style={{ background: '#fee2e2', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #fecaca', textAlign: 'center' }}>
          <p style={{ color: '#991b1b', fontSize: '0.85rem', marginBottom: '0.75rem' }}>{t('common.error')}</p>
          <button className="mh-btn mh-btn-outline" onClick={() => void refetch()}>
            <RefreshCw size={14} aria-hidden="true" /> {t('common.retry')}
          </button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div role="status" style={{ background: 'white', borderRadius: '14px', padding: '2rem', border: '1.5px solid #f3f4f6', textAlign: 'center', color: '#6b7280', fontSize: '0.85rem' }}>
          {t('therapists.empty')}
        </div>
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="mh-grid-2">
          {filtered.map((th) => {
            const phone = th.contact_info?.phone ?? null;
            const telegram = th.contact_info?.telegram?.replace(/^@/, '') ?? null;
            const bioText = localize(th.bio, i18n.language);
            return (
              <article key={th.id} className="mh-therapist-card" aria-label={th.name}>
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
                  <div aria-hidden="true" style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'white', fontWeight: 800, flexShrink: 0 }}>{th.name[0]}</div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{th.name}</span>
                      {th.verified && <span className="mh-badge mh-badge-green">{t('therapists.verified')}</span>}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      {th.title}{th.experience_years ? ` · ${t('therapists.yearsExp', { count: th.experience_years })}` : ''}
                    </div>
                    {th.rating != null && (
                      <div style={{ fontSize: '0.75rem', color: '#b45309', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                        <Star size={12} fill="#f59e0b" aria-hidden="true" /> {th.rating}
                      </div>
                    )}
                  </div>
                </div>

                {bioText && <p style={{ fontSize: '0.78rem', color: '#374151', marginBottom: '0.5rem', lineHeight: 1.4 }}>{bioText}</p>}

                {(th.specializations?.length ?? 0) > 0 && (
                  <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                    {th.specializations!.map((s) => <span key={s} className="mh-badge mh-badge-violet">{s}</span>)}
                  </div>
                )}

                <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  {th.location && <><MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {th.location} </>}
                  {(th.languages?.length ?? 0) > 0 && <>· <Globe size={11} style={{ display: 'inline', verticalAlign: '-2px' }} aria-hidden="true" /> {th.languages!.join(', ')}</>}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid #f3f4f6', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {th.price_uzs != null && (
                    <span style={{ fontWeight: 700, color: '#5b21b6' }}>
                      {th.price_uzs.toLocaleString('ru-RU')} <span style={{ fontWeight: 400, fontSize: '0.7rem', color: '#9ca3af' }}>{t('therapists.perSession')}</span>
                    </span>
                  )}
                  <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
                    {phone && (
                      <a href={`tel:${phone}`} className="mh-btn mh-btn-outline" style={{ padding: '0.4rem 0.7rem', fontSize: '0.72rem', textDecoration: 'none' }} aria-label={`${t('therapists.call')} ${th.name}`}>
                        <Phone size={12} aria-hidden="true" /> {t('therapists.call')}
                      </a>
                    )}
                    {telegram && (
                      <a href={`https://t.me/${telegram}`} target="_blank" rel="noopener noreferrer" className="mh-btn mh-btn-primary" style={{ padding: '0.4rem 0.7rem', fontSize: '0.72rem', textDecoration: 'none' }} aria-label={`${t('therapists.telegram')} ${th.name}`}>
                        {th.online ? <Video size={12} aria-hidden="true" /> : <Send size={12} aria-hidden="true" />} {t('therapists.telegram')}
                      </a>
                    )}
                    {!phone && !telegram && (
                      <span style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{t('therapists.noContact')}</span>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
