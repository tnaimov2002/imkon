import { useState } from 'react';
import { ArrowLeft, MapPin, Star, Phone, Heart } from 'lucide-react';

interface Props { onBack: () => void; }

const LISTINGS = [
  { emoji: '🏢', title: '3 xonali kvartira', loc: "Mirzo Ulug'bek, Toshkent", price: '3 500 000', type: 'Ijara', rooms: 3, area: 85, floor: '2/9', rating: 4.8, a11y: ['♿', '🚿', '🛗'], gradient: 'linear-gradient(135deg, #047857, #10b981)' },
  { emoji: '🏠', title: "Moslashtirilgan hovli uy", loc: "Sergeli, Toshkent", price: '5 200 000', type: 'Ijara', rooms: 4, area: 120, floor: '1/1', rating: 4.9, a11y: ['♿', '🦽', '🚿', '🅿️'], gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '🏢', title: '2 xonali studio', loc: 'Yunusobod, Toshkent', price: '2 800 000', type: 'Ijara', rooms: 2, area: 65, floor: '1/16', rating: 4.6, a11y: ['♿', '🛗', '🚿'], gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { emoji: '🏠', title: "Rampa bilan hovli uy", loc: "Chilonzor, Toshkent", price: '280 000 000', type: 'Sotish', rooms: 5, area: 180, floor: '1/2', rating: 4.7, a11y: ['♿', '🦽', '🚿', '🅿️', '🛗'], gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '🏢', title: '1 xonali kvartira', loc: "Yakkasaroy, Toshkent", price: '1 900 000', type: 'Ijara', rooms: 1, area: 42, floor: '1/5', rating: 4.5, a11y: ['♿', '🚿'], gradient: 'linear-gradient(135deg, #dc2626, #ef4444)' },
  { emoji: '🏢', title: '4 xonali penthouse', loc: "Shayhontohur, Toshkent", price: '8 500 000', type: 'Ijara', rooms: 4, area: 160, floor: '12/12', rating: 5.0, a11y: ['♿', '🛗', '🚿', '🦽', '🅿️'], gradient: 'linear-gradient(135deg, #4338ca, #6366f1)' },
  { emoji: '🏠', title: "Zamonaviy uy", loc: "Samarqand", price: '190 000 000', type: 'Sotish', rooms: 3, area: 100, floor: '1/1', rating: 4.8, a11y: ['♿', '🦽', '🚿'], gradient: 'linear-gradient(135deg, #059669, #22c55e)' },
  { emoji: '🏢', title: "2 xonali moslashtirilgan", loc: "Olmazor, Toshkent", price: '2 400 000', type: 'Ijara', rooms: 2, area: 58, floor: '1/9', rating: 4.4, a11y: ['♿', '🚿', '🛗'], gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)' },
];

const TYPES = ['Barchasi', 'Ijara', 'Sotish'];

export function PropertyListings({ onBack }: Props) {
  const [type, setType] = useState('Barchasi');
  const filtered = type === 'Barchasi' ? LISTINGS : LISTINGS.filter(l => l.type === type);

  return (
    <div>
      <button className="hs-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="hs-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🔍 Uy-joy qidirish</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>{LISTINGS.length} ta moslashtirilgan uy-joy e'lonlari</p>

      <div className="hs-filters">
        {TYPES.map(t => <button key={t} className={`hs-filter-chip ${type === t ? 'active' : ''}`} onClick={() => setType(t)}>{t}</button>)}
      </div>

      <div className="hs-grid">
        {filtered.map((l, i) => (
          <div key={i} className="hs-listing" tabIndex={0} role="article" aria-label={l.title}>
            <div className="hs-card-banner" style={{ background: l.gradient }}>{l.emoji}</div>
            <div className="hs-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div className="hs-card-title">{l.title}</div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b' }}><Star size={13} fill="#f59e0b" /> {l.rating}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '0.35rem' }}><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {l.loc}</div>
              <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                <span>{l.rooms} xona</span> · <span>{l.area} m²</span> · <span>Qavat: {l.floor}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.75rem' }}>
                {l.a11y.map(a => <span key={a} style={{ width: 28, height: 28, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', background: '#ecfdf5', border: '1px solid #a7f3d0' }}>{a}</span>)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid #f3f4f6' }}>
                <span style={{ fontWeight: 800, color: '#047857' }}>{l.price} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>{l.type === 'Ijara' ? "so'm/oy" : "so'm"}</span></span>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button className="hs-btn hs-btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}><Phone size={12} /> Aloqa</button>
                  <button className="hs-btn hs-btn-outline" style={{ padding: '0.4rem 0.5rem' }}><Heart size={14} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
