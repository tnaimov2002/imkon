/**
 * TourismLanding — Landing for accessible tourism module
 */
import { MapPin, Hotel, Bus, BookOpen, ChevronRight, Star, Globe, Shield } from 'lucide-react';

interface Props { onGoDestinations: () => void; onGoHotels: () => void; onGoTransport: () => void; onGoGuides: () => void; }

const FEATURED = [
  { emoji: '🕌', title: 'Registon maydoni', loc: 'Samarqand', rating: 4.9, a11y: ['♿', '🔊', '🦯'], gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '🏰', title: "Ark qal'asi", loc: 'Buxoro', rating: 4.8, a11y: ['♿', '🔊'], gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '🌄', title: "Chimgan tog'lari", loc: 'Toshkent viloyati', rating: 4.7, a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { emoji: '🏛️', title: "Ichan-Qal'a", loc: 'Xiva', rating: 4.9, a11y: ['♿', '🔊', '🤟'], gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
];

export function TourismLanding({ onGoDestinations, onGoHotels, onGoTransport, onGoGuides }: Props) {
  return (
    <div>
      <div className="tr-hero" role="banner">
        <div className="tr-hero-badge"><Globe size={14} /> IMKON Sayohat</div>
        <h1 className="tr-hero-title">O'zbekistonni kashf qiling ✈️</h1>
        <p className="tr-hero-sub">Barcha uchun ochiq moslashtirilgan sayohat yo'nalishlari, mehmonxonalar va transport.</p>
        <div className="tr-hero-stats">
          <div className="tr-hero-stat"><MapPin size={16} /> <div><strong>30+</strong> manzil</div></div>
          <div className="tr-hero-stat"><Hotel size={16} /> <div><strong>50+</strong> mehmonxona</div></div>
          <div className="tr-hero-stat"><Shield size={16} /> <div><strong>100%</strong> tekshirilgan</div></div>
        </div>
      </div>

      <div className="tr-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
          {[
            { key: 'destinations', emoji: '🗺️', label: 'Manzillar', handler: onGoDestinations },
            { key: 'hotels', emoji: '🏨', label: 'Mehmonxonalar', handler: onGoHotels },
            { key: 'transport', emoji: '🚌', label: 'Transport', handler: onGoTransport },
            { key: 'guides', emoji: '📖', label: "Sayohat qo'llanmalari", handler: onGoGuides },
          ].map(a => (
            <button key={a.key} className="tr-card" onClick={a.handler} style={{ padding: '1.25rem', textAlign: 'center' }} aria-label={a.label}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{a.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{a.label}</div>
              <ChevronRight size={14} style={{ margin: '0.25rem auto 0', color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </div>

      <div className="tr-section">
        <div className="tr-section-header">
          <h2 className="tr-section-title">⭐ Mashhur manzillar</h2>
          <button className="tr-section-link" onClick={onGoDestinations}>Barchasini ko'rish →</button>
        </div>
        <div className="tr-grid">
          {FEATURED.map(f => (
            <div key={f.title} className="tr-loc-card" tabIndex={0}>
              <div className="tr-loc-banner" style={{ background: f.gradient }}>{f.emoji}</div>
              <div className="tr-loc-body">
                <div className="tr-loc-title">{f.title}</div>
                <div className="tr-loc-loc"><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {f.loc}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="tr-a11y-badges">{f.a11y.map(a => <span key={a} className="tr-a11y-badge">{a}</span>)}</div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b' }}><Star size={13} fill="#f59e0b" /> {f.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
