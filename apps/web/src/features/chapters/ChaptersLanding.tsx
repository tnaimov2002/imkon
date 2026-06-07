import { useTranslation } from 'react-i18next';
import { MapPin, Users, Calendar } from 'lucide-react';
import { useChapters } from './useChaptersData';
import { ChapterLoading, ChapterError, ChapterEmpty } from './ChapterStates';
import type { Chapter } from './chaptersApi';

interface Props {
  onOpenChapter: (chapter: Chapter) => void;
  onJoin: (chapter: Chapter) => void;
}

export function ChaptersLanding({ onOpenChapter }: Props) {
  const { t } = useTranslation('chapters');
  const { data: chapters, state, refetch } = useChapters();

  // Real, derived aggregates (no fabricated counters).
  const totalMembers = chapters.reduce((s, c) => s + c.member_count, 0);
  const regionCount = new Set(chapters.map((c) => c.region)).size;

  return (
    <div>
      <section className="chp-hero" aria-labelledby="chp-hero-heading">
        <div className="chp-hero-badge">🗺️ {t('hero.badge')}</div>
        <h1 id="chp-hero-heading" className="chp-hero-title">{t('hero.title')}</h1>
        <p className="chp-hero-sub">{t('hero.subtitle')}</p>
      </section>

      {/* Real, derived stats — only shown once chapters exist */}
      {state === 'ready' && chapters.length > 0 && (
        <div className="chp-stat-grid" aria-label={t('stats.title')}>
          <StatTile value={String(chapters.length)} label={t('stats.chapters')} />
          <StatTile value={totalMembers.toLocaleString()} label={t('stats.members')} />
          <StatTile value={String(regionCount)} label={t('stats.regions')} />
        </div>
      )}

      <section className="chp-section" aria-labelledby="chp-list-heading">
        <h2 id="chp-list-heading" className="chp-section-title">🗺️ {t('list.title')}</h2>
        <div aria-live="polite">
          {state === 'loading' ? (
            <ChapterLoading label={t('list.loading')} />
          ) : state === 'error' ? (
            <ChapterError title={t('list.load_error')} retryLabel={t('common.retry')} onRetry={refetch} />
          ) : chapters.length === 0 ? (
            <ChapterEmpty title={t('list.empty')} hint={t('list.empty_hint')} />
          ) : (
            <div className="chp-card-grid">
              {chapters.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="chp-card chp-card--button"
                  onClick={() => onOpenChapter(c)}
                  aria-label={t('list.card_aria', { name: c.name, members: c.member_count })}
                >
                  <div className="chp-card__head" aria-hidden="true">
                    <MapPin size={22} />
                  </div>
                  <div className="chp-card__body">
                    <div className="chp-card__title">{c.name}</div>
                    <div className="chp-card__meta">
                      <Users size={13} aria-hidden="true" /> {t('list.members_count', { count: c.member_count })}
                    </div>
                    {c.meeting_schedule && (
                      <div className="chp-card__meta">
                        <Calendar size={13} aria-hidden="true" /> {c.meeting_schedule}
                      </div>
                    )}
                    {c.region && <div className="chp-card__region">{c.region}</div>}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function StatTile({ value, label }: { value: string; label: string }) {
  return (
    <div className="chp-stat-tile">
      <div className="chp-stat-tile__value">{value}</div>
      <div className="chp-stat-tile__label">{label}</div>
    </div>
  );
}
