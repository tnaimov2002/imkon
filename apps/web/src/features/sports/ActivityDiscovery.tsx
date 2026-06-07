/**
 * ActivityDiscovery — adapted sports/activities grid, from real sp_activities.
 */
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, ChevronDown } from 'lucide-react';
import { useActivities } from './useSportsData';
import { localizedText, localizedList } from './localized';
import {
  activityEmoji,
  SportsError,
  SportsEmpty,
  SportsSkeletonGrid,
} from './sportsShared';

interface Props {
  onBack: () => void;
}

type FilterKey = 'all' | 'paralympic' | 'competitive' | 'team' | 'aquatic' | 'athletics' | 'mind';

const FILTER_KEYS: FilterKey[] = ['all', 'paralympic', 'competitive', 'team', 'aquatic', 'athletics', 'mind'];

const KNOWN_DISABILITIES = new Set([
  'mobility',
  'visual',
  'amputation',
  'cerebral_palsy',
  'spinal_cord_injury',
  'cognitive',
]);

export function ActivityDiscovery({ onBack }: Props) {
  const { t, i18n } = useTranslation('sports');
  const lang = i18n.language;
  const { data: activities, loading, error, refetch } = useActivities();

  const [filter, setFilter] = useState<FilterKey>('all');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((a) => {
      const name = localizedText(a.name, lang).toLowerCase();
      if (q && !name.includes(q)) return false;
      switch (filter) {
        case 'all':
          return true;
        case 'paralympic':
          return a.is_paralympic;
        case 'competitive':
          return a.is_competitive;
        default:
          return a.category === filter;
      }
    });
  }, [activities, search, filter, lang]);

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        {t('discover.title')}
      </h1>
      <p style={{ color: '#4b5563', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        {t('discover.subtitle')}
      </p>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search
          size={16}
          aria-hidden="true"
          style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#6b7280' }}
        />
        <input
          type="search"
          placeholder={t('discover.search_placeholder')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: '100%',
            padding: '0.7rem 1rem 0.7rem 2.5rem',
            borderRadius: '12px',
            border: '1.5px solid #d1d5db',
            fontSize: '0.85rem',
            minHeight: '44px',
            outline: 'none',
          }}
          aria-label={t('discover.search_placeholder')}
        />
      </div>

      {/* Filters */}
      <div className="sp-filters" role="group" aria-label={t('common.search')} style={{ marginBottom: '1.5rem' }}>
        {FILTER_KEYS.map((f) => (
          <button
            key={f}
            type="button"
            className={`sp-filter-chip ${filter === f ? 'active' : ''}`}
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
          >
            {t(`discover.filters.${f}`)}
          </button>
        ))}
      </div>

      {loading && <SportsSkeletonGrid count={6} label={t('common.loading')} />}

      {!loading && error && (
        <SportsError
          title={t('states.error_title')}
          description={t('states.error_desc')}
          retryLabel={t('common.retry')}
          onRetry={() => void refetch()}
        />
      )}

      {!loading && !error && filtered.length === 0 && (
        <SportsEmpty title={t('states.empty_title')} description={t('states.empty_desc')} />
      )}

      {!loading && !error && filtered.length > 0 && (
        <div className="sp-activity-grid">
          {filtered.map((a) => {
            const isOpen = expanded === a.id;
            const name = localizedText(a.name, lang);
            const desc = localizedText(a.description_md, lang);
            const benefits = localizedList(a.benefits, lang);
            const adaptations = localizedText(a.adaptations, lang);
            const equipment = localizedList(a.equipment_required, lang);
            const disabilities = (a.suitable_for_disabilities ?? []).filter((d) =>
              KNOWN_DISABILITIES.has(d),
            );
            return (
              <div key={a.id} className="sp-activity-card" style={{ alignItems: 'stretch', textAlign: 'left' }}>
                <button
                  type="button"
                  className="sp-activity-toggle"
                  aria-expanded={isOpen}
                  aria-controls={`act-${a.id}`}
                  onClick={() => setExpanded(isOpen ? null : a.id)}
                >
                  <span className="sp-activity-emoji" aria-hidden="true">
                    {activityEmoji(a.slug, a.category)}
                  </span>
                  <span style={{ flex: 1 }}>
                    <span className="sp-activity-name" style={{ display: 'block' }}>{name}</span>
                    <span className="sp-activity-desc" style={{ display: 'block' }}>{desc}</span>
                  </span>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    style={{ color: '#6b7280', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }}
                  />
                </button>

                <div className="sp-activity-badges" style={{ justifyContent: 'flex-start', marginTop: '0.5rem' }}>
                  {a.is_paralympic && <span className="sp-badge paralympic">🏅 {t('discover.badge_paralympic')}</span>}
                  {a.is_competitive && <span className="sp-badge">{t('discover.badge_competitive')}</span>}
                </div>

                {isOpen && (
                  <div id={`act-${a.id}`} className="sp-activity-detail">
                    {benefits.length > 0 && (
                      <div className="sp-detail-block">
                        <h3 className="sp-detail-h">{t('discover.benefits')}</h3>
                        <ul className="sp-detail-list">
                          {benefits.map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {adaptations && (
                      <div className="sp-detail-block">
                        <h3 className="sp-detail-h">{t('discover.adaptations')}</h3>
                        <p className="sp-detail-p">{adaptations}</p>
                      </div>
                    )}
                    {equipment.length > 0 && (
                      <div className="sp-detail-block">
                        <h3 className="sp-detail-h">{t('discover.equipment')}</h3>
                        <p className="sp-detail-p">{equipment.join(', ')}</p>
                      </div>
                    )}
                    {disabilities.length > 0 && (
                      <div className="sp-detail-block">
                        <h3 className="sp-detail-h">{t('discover.suitable_for')}</h3>
                        <div className="sp-activity-badges" style={{ justifyContent: 'flex-start' }}>
                          {disabilities.map((d) => (
                            <span key={d} className="sp-badge">{t(`discover.disability.${d}`)}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
