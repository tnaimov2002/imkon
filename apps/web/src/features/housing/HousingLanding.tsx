import { Home, Search, Wrench, ChevronRight, Building, MapPin, Shield } from 'lucide-react';

interface Props { onGoListings: () => void; onGoAdaptation: () => void; }

const FEATURED = [
  { emoji: '🏢', title: '3 xonali kvartira', loc: "Mirzo Ulug'bek, Toshkent", price: '3 500 000', type: 'Ijara', a11y: ['♿', '🚿', '🛗'], gradient: 'linear-gradient(135deg, #047857, #10b981)' },
  { emoji: '🏠', title: "Moslashtirilgan hovli uy", loc: "Sergeli, Toshkent", price: '5 200 000', type: 'Ijara', a11y: ['♿', '🦽', '🚿', '🅿️'], gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '🏢', title: '2 xonali studio', loc: 'Yunusobod, Toshkent', price: '2 800 000', type: 'Ijara', a11y: ['♿', '🛗', '🚿'], gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
];

export function HousingLanding({ onGoListings, onGoAdaptation }: Props) {
  return (
    <div>
      <div className="hs-hero" role="banner">
        <div className="hs-hero-badge"><Home size={14} /> IMKON Uy-Joy</div>
        <h1 className="hs-hero-title">Moslashtirilgan uy-joy topish 🏠</h1>
        <p className="hs-hero-sub">Nogironlar uchun maxsus moslashtirilgan uylar, kvartiralar va uy adaptatsiya xizmatlari.</p>
        <div className="hs-hero-stats">
          <div className="hs-hero-stat"><Building size={16} /> <div><strong>120+</strong> e'lon</div></div>
          <div className="hs-hero-stat"><MapPin size={16} /> <div><strong>14</strong> viloyat</div></div>
          <div className="hs-hero-stat"><Shield size={16} /> <div><strong>100%</strong> tekshirilgan</div></div>
        </div>
      </div>

      <div className="hs-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
          {[
            { key: 'listings', emoji: '🔍', label: "Uy-joy qidirish", handler: onGoListings },
            { key: 'adaptation', emoji: '🔧', label: "Uy adaptatsiyasi", handler: onGoAdaptation },
          ].map(a => (
            <button key={a.key} className="hs-card" onClick={a.handler} style={{ padding: '1.5rem', textAlign: 'center' }} aria-label={a.label}>
              <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{a.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{a.label}</div>
              <ChevronRight size={14} style={{ margin: '0.25rem auto 0', color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </div>

      <div className="hs-section">
        <div className="hs-section-header"><h2 className="hs-section-title">⭐ Tanlangan e'lonlar</h2><button className="hs-section-link" onClick={onGoListings}>Barchasini ko'rish →</button></div>
        <div className="hs-grid">
          {FEATURED.map(f => (
            <div key={f.title + f.loc} className="hs-listing" tabIndex={0}>
              <div className="hs-card-banner" style={{ background: f.gradient }}>{f.emoji}</div>
              <div className="hs-card-body">
                <div className="hs-card-title">{f.title}</div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {f.loc}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontWeight: 800, color: '#047857', fontSize: '1rem' }}>{f.price} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>so'm/oy</span></span>
                  <span className="hs-badge hs-badge-green">{f.type}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.35rem' }}>{f.a11y.map(a => <span key={a} style={{ width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>{a}</span>)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
        {[
          { emoji: '♿', title: "Aravachaga mos", desc: "Keng eshiklar va yo'laklar" },
          { emoji: '🛗', title: "Lift mavjud", desc: "Barcha qavatga rampasiz kirish" },
          { emoji: '🚿', title: "Moslashtirilgan hammom", desc: "Dastaklar va past vannacha" },
          { emoji: '🅿️', title: "Maxsus parking", desc: "Yaqin joylashgan parking" },
        ].map(b => (
          <div key={b.title} style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{b.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.2rem' }}>{b.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
