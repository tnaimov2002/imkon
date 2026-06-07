/**
 * VirtualMuseums — Virtual museum tours from real data.
 *
 * Tours come from cul_virtual_tours (localized jsonb). 'Virtual turni boshlash'
 * opens the real tour_url in a new tab when one is present; when tour_url is
 * NULL (the current seeded state for every tour) we show an honest, disabled
 * "being digitized" state instead of a dead button — no fabricated links.
 */
import { ArrowLeft, Globe, Clock, ExternalLink, Hourglass, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCultureTours } from './useCultureData';
import { localized } from './localized';
import { A11Y_EMOJI, formatRating } from './cultureLabels';
import { CultureGridSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

/** Feature-flag columns → a11y code for the badge row. */
const TOUR_FLAGS: ReadonlyArray<{ key: 'has_audio_guide' | 'has_braille_catalog' | 'has_3d_tour'; code: string }> = [
  { key: 'has_3d_tour', code: 'tour_3d' },
  { key: 'has_audio_guide', code: 'audio_description' },
  { key: 'has_braille_catalog', code: 'braille' },
];

export function VirtualMuseums({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;
  const { data: tours, loading, error, refetch } = useCultureTours();

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🏛️</span> {t('museums.title', 'Virtual muzeylar')}
      </h1>
      <p className="cu-page-sub">
        {t(
          'museums.subtitle',
          "Uyingizdan turib O'zbekiston muzeylarini kezib chiqing — barcha turlar maxsus imkoniyatlarga moslashtirilgan",
        )}
      </p>

      {loading ? (
        <CultureGridSkeleton count={3} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : tours.length === 0 ? (
        <CultureEmptyState
          emoji="🏛️"
          title={t('museums.empty_title', 'Hozircha virtual sayohatlar yoʻq')}
        />
      ) : (
        <div className="cu-grid">
          {tours.map((m) => {
            const name = localized(m.museum_name, lang);
            const hasTour = Boolean(m.tour_url);
            const ratingStr = formatRating(m.rating);
            const flags = TOUR_FLAGS.filter((f) => m[f.key]);

            return (
              <div key={m.id} className="cu-tour-card" role="article" aria-label={name}>
                <div className="cu-tour-banner" aria-hidden="true">
                  <span style={{ fontSize: '3rem' }}>🏛️</span>
                  {m.duration_minutes ? (
                    <span className="cu-tour-dur">
                      <Clock size={11} style={{ verticalAlign: '-1px' }} /> {m.duration_minutes}{' '}
                      {t('minutes_short', 'daq')}
                    </span>
                  ) : null}
                </div>
                <div className="cu-tour-body">
                  <div className="cu-tour-title">{name}</div>
                  <div className="cu-tour-loc">
                    <Globe size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                    {m.location || t('location_tbd', 'Joʻyi aniqlanmoqda')}
                    {m.tour_count ? (
                      <>
                        {' · '}
                        {t('museums.tour_count', '{{count}} sayohat', { count: m.tour_count })}
                      </>
                    ) : null}
                    {ratingStr && (
                      <>
                        {' · '}
                        <Star size={11} aria-hidden="true" fill="#f59e0b" stroke="#f59e0b" style={{ verticalAlign: '-1px' }} />{' '}
                        {ratingStr}
                      </>
                    )}
                  </div>
                  {localized(m.description, lang) && (
                    <p className="cu-tour-desc">{localized(m.description, lang)}</p>
                  )}

                  {flags.length > 0 && (
                    <ul className="cu-tour-features" aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}>
                      {flags.map((f) => (
                        <li key={f.code} className="cu-badge cu-badge-indigo">
                          <span aria-hidden="true">{A11Y_EMOJI[f.code] ?? '•'}</span>{' '}
                          {t(`a11y.${f.code}`, f.code)}
                        </li>
                      ))}
                    </ul>
                  )}

                  {hasTour ? (
                    <a
                      className="cu-btn cu-btn-primary cu-btn-block"
                      href={m.tour_url as string}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={14} aria-hidden="true" /> {t('museums.start_tour', 'Virtual turni boshlash')}
                    </a>
                  ) : (
                    <div className="cu-tour-pending" role="note">
                      <Hourglass size={14} aria-hidden="true" />{' '}
                      <span>{t('museums.digitizing', 'Sayohat raqamlashtirilmoqda — tez orada mavjud boʻladi')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
