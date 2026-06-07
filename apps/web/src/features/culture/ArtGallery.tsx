/**
 * ArtGallery — Showcasing artworks by artists with disabilities, from real data.
 *
 * Artworks come from cul_artworks (localized jsonb); artist names are resolved
 * from cul_artists via artist_id. Price is shown only when the work is actually
 * for sale with a price; tactile/audio-description badges come from the real
 * accessibility_features jsonb. Category filters expose aria-pressed.
 */
import { useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCultureArtworks, useCultureArtists } from './useCultureData';
import { localized } from './localized';
import { ARTWORK_CATEGORIES, A11Y_EMOJI, formatUzs } from './cultureLabels';
import { CultureGridSkeleton, CultureErrorState, CultureEmptyState } from './CultureStates';

interface Props {
  onBack: () => void;
}

const ALL = 'all';

export function ArtGallery({ onBack }: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;

  const { data: artworks, loading, error, refetch } = useCultureArtworks();
  const { data: artists } = useCultureArtists();

  const [cat, setCat] = useState<string>(ALL);

  const artistNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of artists) map.set(a.id, a.full_name);
    return map;
  }, [artists]);

  const availableCats = useMemo(() => {
    const present = new Set(artworks.map((a) => a.category).filter(Boolean) as string[]);
    return ARTWORK_CATEGORIES.filter((c) => present.has(c));
  }, [artworks]);

  const filtered = useMemo(
    () => (cat === ALL ? artworks : artworks.filter((a) => a.category === cat)),
    [artworks, cat],
  );

  return (
    <div>
      <button className="cu-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('back', 'Orqaga')}
      </button>

      <h1 className="cu-section-title cu-page-title">
        <span aria-hidden="true">🖼️</span> {t('gallery.title', "San'at galeriyasi")}
      </h1>
      <p className="cu-page-sub">
        {t('gallery.subtitle', "Imkoniyati cheklangan rassom va hunarmandlarning noyob asarlari")}
      </p>

      {!loading && !error && artworks.length > 0 && (
        <div
          className="cu-filters"
          role="group"
          aria-label={t('gallery.filter_label', 'Toifa boʻyicha filtrlash')}
          style={{ marginBottom: '1.5rem' }}
        >
          <button
            className={`cu-filter-chip ${cat === ALL ? 'active' : ''}`}
            aria-pressed={cat === ALL}
            onClick={() => setCat(ALL)}
          >
            {t('filter.all', 'Barchasi')}
          </button>
          {availableCats.map((c) => (
            <button
              key={c}
              className={`cu-filter-chip ${cat === c ? 'active' : ''}`}
              aria-pressed={cat === c}
              onClick={() => setCat(c)}
            >
              {t(`category.${c}`, c)}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <CultureGridSkeleton count={6} />
      ) : error ? (
        <CultureErrorState message={error} onRetry={refetch} />
      ) : filtered.length === 0 ? (
        <CultureEmptyState
          emoji="🖼️"
          title={t('gallery.empty_title', 'Hozircha asarlar yoʻq')}
          description={t('gallery.empty_filter', 'Tanlangan toifa boʻyicha asar topilmadi.')}
        />
      ) : (
        <div className="cu-gallery-grid">
          {filtered.map((a) => {
            const title = localized(a.title, lang);
            const artistName = a.artist_id ? artistNameById.get(a.artist_id) : undefined;
            const af = a.accessibility_features;
            return (
              <div key={a.id} className="cu-gallery-item" role="article" aria-label={title}>
                <div className="cu-gallery-img" aria-hidden="true">
                  🖼️
                </div>
                <div className="cu-gallery-info">
                  <div className="cu-gallery-title">{title}</div>
                  {artistName && <div className="cu-gallery-artist">{artistName}</div>}
                  <div className="cu-gallery-medium">
                    {a.category ? t(`category.${a.category}`, a.category) : ''}
                    {a.year_created ? ` · ${a.year_created}` : ''}
                  </div>

                  {(af?.has_tactile_version || af?.has_audio_description) && (
                    <ul className="cu-a11y-badges" aria-label={t('a11y.list_label', 'Maxsus imkoniyatlar')}>
                      {af?.has_tactile_version && (
                        <li className="cu-a11y-badge" title={t('a11y.tactile', 'Sensorli nusxa')}>
                          <span aria-hidden="true">{A11Y_EMOJI.tactile}</span>
                          <span className="cu-sr-only">{t('a11y.tactile', 'Sensorli nusxa')}</span>
                        </li>
                      )}
                      {af?.has_audio_description && (
                        <li className="cu-a11y-badge" title={t('a11y.audio_description', 'Audio tavsif')}>
                          <span aria-hidden="true">{A11Y_EMOJI.audio_description}</span>
                          <span className="cu-sr-only">{t('a11y.audio_description', 'Audio tavsif')}</span>
                        </li>
                      )}
                    </ul>
                  )}

                  <div className="cu-gallery-foot">
                    {a.is_for_sale && a.price_uzs ? (
                      <span className="cu-gallery-price">
                        {formatUzs(a.price_uzs)} {t('soum', "so'm")}
                      </span>
                    ) : (
                      <span className="cu-badge cu-badge-indigo">{t('gallery.not_for_sale', 'Sotuvda emas')}</span>
                    )}
                    {a.category && (
                      <span className="cu-badge cu-badge-violet">{t(`category.${a.category}`, a.category)}</span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
