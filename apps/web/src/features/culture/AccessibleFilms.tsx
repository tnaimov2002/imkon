/**
 * AccessibleFilms — Films with real accessibility features.
 *
 * Films come from cul_films (localized jsonb). Accessibility badges derive from
 * the real boolean columns. 'Tomosha qilish' opens stream_url when present; for
 * every currently seeded film stream_url is NULL, so we show an honest disabled
 * "not yet available" state rather than a dead play button.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft, Star, Play, Hourglass } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCultureFilms } from './useCultureData';
import { localized } from './localized';
import { FILM_GENRES, FILM_A11Y_FLAGS, A11Y_EMOJI, formatRating } from './cultureLabels';
import { CultureListSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

const ALL = 'all';

export function AccessibleFilms({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;
  const { data: films, loading, error, refetch } = useCultureFilms();
  const [filter, setFilter] = useState<string>(ALL);

  const availableGenres = useMemo(() => {
    const present = new Set(films.map((f) => f.genre).filter(Boolean) as string[]);
    return FILM_GENRES.filter((g) => present.has(g));
  }, [films]);

  const filtered = useMemo(
    () => (filter === ALL ? films : films.filter((f) => f.genre === filter)),
    [films, filter],
  );

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🎬</span> {t('films.title', 'Moslashtirilgan filmlar')}
      </h1>
      <p className="cu-page-sub">
        {t('films.subtitle', 'Subtitr, audio tavsif va imo-ishora tarjimasi bilan filmlar')}
      </p>

      {!loading && !error && films.length > 0 && (
        <div
          className="cu-filters"
          role="group"
          aria-label={t('films.filter_label', 'Janr boʻyicha filtrlash')}
          style={{ marginBottom: '1.5rem' }}
        >
          <button
            className={`cu-filter-chip ${filter === ALL ? 'active' : ''}`}
            aria-pressed={filter === ALL}
            onClick={() => setFilter(ALL)}
          >
            {t('filter.all', 'Barchasi')}
          </button>
          {availableGenres.map((g) => (
            <button
              key={g}
              className={`cu-filter-chip ${filter === g ? 'active' : ''}`}
              aria-pressed={filter === g}
              onClick={() => setFilter(g)}
            >
              {t(`genre.${g}`, g)}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <CultureListSkeleton count={4} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <CultureEmptyState
          emoji="🎬"
          title={t('films.empty_title', 'Hozircha filmlar yoʻq')}
          description={t('films.empty_filter', 'Tanlangan janr boʻyicha film topilmadi.')}
        />
      ) : (
        filtered.map((f) => {
          const title = localized(f.title, lang);
          const ratingStr = formatRating(f.rating);
          const a11yBadges = FILM_A11Y_FLAGS.filter((flag) => f[flag.field]);
          const canWatch = Boolean(f.stream_url);

          return (
            <div key={f.id} className="cu-film-card" role="article" aria-label={title}>
              <div className="cu-film-poster" aria-hidden="true">
                🎬
              </div>
              <div style={{ flex: 1 }}>
                <div className="cu-film-head">
                  <div className="cu-film-title">{title}</div>
                  {ratingStr && (
                    <div className="cu-film-rating">
                      <Star size={13} fill="#f59e0b" stroke="#f59e0b" aria-hidden="true" />{' '}
                      <span aria-label={t('films.rating_label', 'Reyting {{rating}}', { rating: ratingStr })}>
                        {ratingStr}
                      </span>
                    </div>
                  )}
                </div>
                <div className="cu-film-meta">
                  {[
                    f.year,
                    f.genre ? t(`genre.${f.genre}`, f.genre) : null,
                    f.duration_minutes ? `${f.duration_minutes} ${t('minutes_short', 'daq')}` : null,
                    f.director,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
                {localized(f.description, lang) && (
                  <p className="cu-film-desc">{localized(f.description, lang)}</p>
                )}

                {(f.content_warnings ?? []).length > 0 && (
                  <div className="cu-card-meta" style={{ marginBottom: '0.5rem' }}>
                    {(f.content_warnings ?? []).map((cw) => (
                      <span key={cw} className="cu-badge cu-badge-amber">
                        <span aria-hidden="true">⚠️</span> {t(`content_warning.${cw}`, cw)}
                      </span>
                    ))}
                  </div>
                )}

                {a11yBadges.length > 0 && (
                  <ul className="cu-a11y-badges" aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}>
                    {a11yBadges.map((flag) => {
                      const label = t(`a11y.${flag.code}`, flag.code);
                      return (
                        <li key={flag.code} className="cu-a11y-badge" title={label}>
                          <span aria-hidden="true">{A11Y_EMOJI[flag.code] ?? '•'}</span>
                          <span className="cu-sr-only">{label}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <div className="cu-event-actions">
                  {canWatch ? (
                    <a
                      className="cu-btn cu-btn-primary cu-btn-sm"
                      href={f.stream_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Play size={14} aria-hidden="true" /> {t('films.watch', 'Tomosha qilish')}
                    </a>
                  ) : (
                    <div className="cu-tour-pending" role="note">
                      <Hourglass size={14} aria-hidden="true" />{' '}
                      <span>{t('films.unavailable', 'Tez orada tomosha uchun ochiladi')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
