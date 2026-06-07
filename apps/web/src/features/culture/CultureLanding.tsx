/**
 * CultureLanding — Landing dashboard for Culture & Arts.
 *
 * Hero stats and featured rows are derived from the real seeded catalogue
 * (cul_events / cul_artworks / cul_artists). No fabricated counts: when a read
 * fails or returns nothing the surface degrades to honest empty/error states.
 */
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Palette,
  Calendar,
  ChevronRight,
  Sparkles,
  Globe,
  MapPin,
} from 'lucide-react';
import {
  useCultureEvents,
  useCultureArtworks,
  useCultureArtists,
  useCultureTours,
} from './useCultureData';
import { localized } from './localized';
import { formatUzs } from './cultureLabels';
import { CultureListSkeleton, CultureEmptyState } from './CultureStates';

interface Props {
  onGoEvents: () => void;
  onGoMuseums: () => void;
  onGoFilms: () => void;
  onGoGallery: () => void;
  onGoArtists: () => void;
  onGoWorkshops: () => void;
}

const QUICK_CARDS = [
  { key: 'events', emoji: '🎭', labelKey: 'nav.events' },
  { key: 'museums', emoji: '🏛️', labelKey: 'nav.museums' },
  { key: 'films', emoji: '🎬', labelKey: 'nav.films' },
  { key: 'gallery', emoji: '🖼️', labelKey: 'nav.gallery' },
  { key: 'artists', emoji: '🎨', labelKey: 'nav.artists' },
  { key: 'workshops', emoji: '🎶', labelKey: 'nav.workshops' },
] as const;

function monthShort(dateStr: string | null, lang: string): { day: string; month: string } {
  if (!dateStr) return { day: '—', month: '' };
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return { day: '—', month: '' };
  const locale = lang.startsWith('ru') ? 'ru-RU' : lang.startsWith('en') ? 'en-US' : 'uz-UZ';
  return {
    day: String(d.getDate()),
    month: new Intl.DateTimeFormat(locale, { month: 'short' }).format(d),
  };
}

export function CultureLanding(props: Props) {
  const { t, i18n } = useTranslation('culture');
  const lang = i18n.language;

  const events = useCultureEvents();
  const artworks = useCultureArtworks();
  const artists = useCultureArtists();
  const tours = useCultureTours();

  const featuredEvents = useMemo(() => events.data.slice(0, 3), [events.data]);
  const featuredArt = useMemo(() => artworks.data.slice(0, 4), [artworks.data]);

  const handlers: Record<string, () => void> = {
    events: props.onGoEvents,
    museums: props.onGoMuseums,
    films: props.onGoFilms,
    gallery: props.onGoGallery,
    artists: props.onGoArtists,
    workshops: props.onGoWorkshops,
  };

  return (
    <div>
      {/* Hero */}
      <div className="cu-hero">
        <div className="cu-hero-badge">
          <Palette size={14} aria-hidden="true" /> {t('hero.badge', "IMKON Madaniyat va San'at")}
        </div>
        <h1 className="cu-hero-title">
          {t('hero.title', "San'at — ruhning oziq-ovqati")}{' '}
          <span aria-hidden="true">🎨</span>
        </h1>
        <p className="cu-hero-sub">
          {t(
            'hero.subtitle',
            "Madaniyat va san'at har bir inson uchun ochiq bo'lishi kerak. Moslashtirilgan ko'rgazmalar, konsertlar va ijodiy ustaxonalar.",
          )}
        </p>
        <div className="cu-hero-stats">
          <div className="cu-hero-stat">
            <Calendar size={16} aria-hidden="true" />
            <div>
              <strong>{events.loading ? '…' : events.data.length}</strong>{' '}
              {t('hero.stat_events', 'tadbir')}
            </div>
          </div>
          <div className="cu-hero-stat">
            <Sparkles size={16} aria-hidden="true" />
            <div>
              <strong>{artists.loading ? '…' : artists.data.length}</strong>{' '}
              {t('hero.stat_artists', 'rassom')}
            </div>
          </div>
          <div className="cu-hero-stat">
            <Globe size={16} aria-hidden="true" />
            <div>
              <strong>{tours.loading ? '…' : tours.data.length}</strong>{' '}
              {t('hero.stat_tours', 'virtual sayohat')}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">{t('quick_actions', 'Tez harakatlar')}</h2>
        </div>
        <nav aria-label={t('quick_actions', 'Tez harakatlar')}>
          <div
            className="cu-grid cu-grid-sm"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}
          >
            {QUICK_CARDS.map(({ key, emoji, labelKey }) => {
              const label = t(labelKey);
              return (
                <button
                  key={key}
                  className="cu-card cu-card-quick"
                  onClick={handlers[key]}
                  aria-label={label}
                >
                  <div className="cu-quick-emoji" aria-hidden="true">
                    {emoji}
                  </div>
                  <div className="cu-quick-label">{label}</div>
                  <ChevronRight size={14} className="cu-quick-chevron" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* Featured Events */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">
            <span aria-hidden="true">🎭</span> {t('featured_events', 'Tanlangan tadbirlar')}
          </h2>
          <button className="cu-section-link" onClick={props.onGoEvents}>
            {t('see_all', "Barchasini ko'rish")} →
          </button>
        </div>

        {events.loading ? (
          <CultureListSkeleton count={3} />
        ) : featuredEvents.length === 0 ? (
          <CultureEmptyState
            emoji="🎭"
            title={t('events.empty_title', 'Hozircha tadbirlar yoʻq')}
            description={t('events.empty_desc', 'Yangi tadbirlar qoʻshilishi bilan shu yerda koʻrinadi.')}
          />
        ) : (
          featuredEvents.map((e) => {
            const { day, month } = monthShort(e.start_at, lang);
            return (
              <div key={e.id} className="cu-event-card">
                <div className="cu-event-date" aria-hidden="true">
                  <span className="day">{day}</span>
                  <span className="month">{month}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div className="cu-event-title">{localized(e.name, lang)}</div>
                  <div className="cu-event-loc">
                    <MapPin size={12} aria-hidden="true" style={{ verticalAlign: '-2px' }} />{' '}
                    {e.venue_name || e.location || t('events.location_tbd', 'Joʻyi aniqlanmoqda')}
                  </div>
                </div>
                {e.event_type && (
                  <span className="cu-badge cu-badge-violet">
                    {t(`event_type.${e.event_type}`, e.event_type)}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Featured Art */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">
            <span aria-hidden="true">🖼️</span> {t('featured_art', 'Diqqatga sazovor asarlar')}
          </h2>
          <button className="cu-section-link" onClick={props.onGoGallery}>
            {t('go_gallery', "Galeriyaga o'tish")} →
          </button>
        </div>

        {artworks.loading ? (
          <CultureListSkeleton count={2} />
        ) : featuredArt.length === 0 ? (
          <CultureEmptyState
            emoji="🖼️"
            title={t('gallery.empty_title', 'Hozircha asarlar yoʻq')}
          />
        ) : (
          <div className="cu-gallery-grid">
            {featuredArt.map((a) => (
              <div key={a.id} className="cu-gallery-item">
                <div className="cu-gallery-img" aria-hidden="true">
                  🖼️
                </div>
                <div className="cu-gallery-info">
                  <div className="cu-gallery-title">{localized(a.title, lang)}</div>
                  {a.category && (
                    <div className="cu-gallery-medium">
                      {t(`category.${a.category}`, a.category)}
                      {a.year_created ? ` · ${a.year_created}` : ''}
                    </div>
                  )}
                  {a.is_for_sale && a.price_uzs ? (
                    <div className="cu-gallery-price">
                      {formatUzs(a.price_uzs)} {t('soum', "so'm")}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
