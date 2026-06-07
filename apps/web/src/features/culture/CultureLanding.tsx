/**
 * CultureLanding — Landing dashboard for Culture & Arts
 */
import { useTranslation } from 'react-i18next';
import { Palette, Music, Film, GalleryVerticalEnd, Users, Brush, Calendar, ChevronRight, Sparkles, Globe } from 'lucide-react';

interface Props {
  onGoEvents: () => void;
  onGoMuseums: () => void;
  onGoFilms: () => void;
  onGoGallery: () => void;
  onGoArtists: () => void;
  onGoWorkshops: () => void;
}

const QUICK_CARDS = [
  { key: 'events', emoji: '🎭', label: "Tadbirlar" },
  { key: 'museums', emoji: '🏛️', label: "Virtual muzeylar" },
  { key: 'films', emoji: '🎬', label: "Filmlar" },
  { key: 'gallery', emoji: '🖼️', label: "Galeriya" },
  { key: 'artists', emoji: '🎨', label: "Rassomlar" },
  { key: 'workshops', emoji: '🎶', label: "Ustaxonalar" },
] as const;

const FEATURED_EVENTS = [
  { day: '25', month: 'Apr', title: "Nogiron rassomlar ko'rgazmasi", loc: 'Toshkent San\'at Markazi', type: "Ko'rgazma" },
  { day: '1', month: 'May', title: "Moslashtirilgan musiqa festivali", loc: 'Alisher Navoiy Teatri', type: 'Festival' },
  { day: '8', month: 'May', title: "Inkluziv raqslari ko'rgazmasi", loc: 'Yoshlar Ijod Saroyi', type: 'Shou' },
];

const FEATURED_ART = [
  { emoji: '🎨', title: "Ranglar va his-tuyg'ular", artist: "Nilufar Karimova", medium: "Moy bo'yoq" },
  { emoji: '🎭', title: "Erkinlik qushlari", artist: "Sardor Aliyev", medium: "Skulptura" },
  { emoji: '📷', title: "Har bir kun — yangi imkoniyat", artist: "Dilnoza Rashidova", medium: "Fotosurat" },
  { emoji: '🧶', title: "Ipak yo'llari", artist: "Gulbahor Xolmatova", medium: "Kashtachilik" },
];

export function CultureLanding(props: Props) {
  const { t } = useTranslation('culture');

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
      <div className="cu-hero" role="banner">
        <div className="cu-hero-badge"><Palette size={14} /> IMKON Madaniyat va San'at</div>
        <h1 className="cu-hero-title">San'at — ruhning oziq-ovqati 🎨</h1>
        <p className="cu-hero-sub">
          Madaniyat va san'at har bir inson uchun ochiq bo'lishi kerak. Moslashtirilgan ko'rgazmalar, kontsertlar va ijodiy ustaxonalar.
        </p>
        <div className="cu-hero-stats">
          <div className="cu-hero-stat"><Calendar size={16} /> <div><strong>15</strong> tadbir</div></div>
          <div className="cu-hero-stat"><Sparkles size={16} /> <div><strong>40+</strong> rassom</div></div>
          <div className="cu-hero-stat"><Globe size={16} /> <div><strong>8</strong> virtual muzey</div></div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">{t('quick_actions', 'Tez harakatlar')}</h2>
        </div>
        <div className="cu-grid cu-grid-sm" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {QUICK_CARDS.map(({ key, emoji, label }) => (
            <button
              key={key}
              className="cu-card"
              onClick={handlers[key]}
              style={{ padding: '1.25rem', textAlign: 'center', border: '1.5px solid #f3f4f6' }}
              aria-label={label}
            >
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{label}</div>
              <ChevronRight size={14} style={{ margin: '0.35rem auto 0', color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </div>

      {/* Featured Events */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">🎭 {t('featured_events', 'Tanlangan tadbirlar')}</h2>
          <button className="cu-section-link" onClick={props.onGoEvents}>Barchasini ko'rish →</button>
        </div>
        {FEATURED_EVENTS.map((e, i) => (
          <div key={i} className="cu-event-card" tabIndex={0} role="article">
            <div className="cu-event-date">
              <span className="day">{e.day}</span>
              <span className="month">{e.month}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div className="cu-event-title">{e.title}</div>
              <div className="cu-event-loc">📍 {e.loc}</div>
            </div>
            <span className="cu-badge cu-badge-violet">{e.type}</span>
          </div>
        ))}
      </div>

      {/* Featured Art */}
      <div className="cu-section">
        <div className="cu-section-header">
          <h2 className="cu-section-title">🖼️ {t('featured_art', "Diqqatga sazovor asarlar")}</h2>
          <button className="cu-section-link" onClick={props.onGoGallery}>Galeriyaga o'tish →</button>
        </div>
        <div className="cu-gallery-grid">
          {FEATURED_ART.map(a => (
            <div key={a.title} className="cu-gallery-item" tabIndex={0}>
              <div className="cu-gallery-img">{a.emoji}</div>
              <div className="cu-gallery-info">
                <div className="cu-gallery-title">{a.title}</div>
                <div className="cu-gallery-artist">{a.artist}</div>
                <div className="cu-gallery-medium">{a.medium}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
