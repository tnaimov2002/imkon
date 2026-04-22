import { ArrowLeft, Star, MapPin, Wifi, Car } from 'lucide-react';

interface Props { onBack: () => void; }

const HOTELS = [
  { emoji: '🏨', name: "Hilton Toshkent", loc: 'Toshkent', stars: 5, price: '850 000', rating: 4.9, rooms: 8, a11y: ['♿', '🦽', '🦯', '🚿'], gradient: 'linear-gradient(135deg, #0c4a6e, #0ea5e9)' },
  { emoji: '🏨', name: "Hyatt Regency", loc: 'Toshkent', stars: 5, price: '920 000', rating: 4.8, rooms: 6, a11y: ['♿', '🦽', '🦯', '🔊'], gradient: 'linear-gradient(135deg, #4338ca, #6366f1)' },
  { emoji: '🏨', name: "Silk Road Samarqand", loc: 'Samarqand', stars: 4, price: '450 000', rating: 4.7, rooms: 4, a11y: ['♿', '🦽', '🚿'], gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '🏩', name: "Malika Buxoro", loc: 'Buxoro', stars: 3, price: '280 000', rating: 4.5, rooms: 3, a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { emoji: '🏨', name: "Asia Xiva Palace", loc: 'Xiva', stars: 4, price: '380 000', rating: 4.6, rooms: 2, a11y: ['♿', '🚿'], gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { emoji: '🏕️', name: "Chimgan Dam Olish Maskani", loc: 'Toshkent vil.', stars: 3, price: '250 000', rating: 4.4, rooms: 5, a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #15803d, #22c55e)' },
  { emoji: '🏨', name: "Lotte City Hotel", loc: 'Toshkent', stars: 4, price: '620 000', rating: 4.7, rooms: 10, a11y: ['♿', '🦽', '🦯', '🔊', '🚿'], gradient: 'linear-gradient(135deg, #dc2626, #ef4444)' },
  { emoji: '🏨', name: "Wyndham Garden", loc: 'Toshkent', stars: 4, price: '550 000', rating: 4.6, rooms: 4, a11y: ['♿', '🦽', '🚿'], gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)' },
];

export function AccessibleHotels({ onBack }: Props) {
  return (
    <div>
      <button className="tr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="tr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🏨 Moslashtirilgan mehmonxonalar</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Nogironlar uchun maxsus xonalar va jihozlar bilan</p>

      <div className="tr-grid">
        {HOTELS.map(h => (
          <div key={h.name} className="tr-loc-card" tabIndex={0} role="article" aria-label={h.name}>
            <div className="tr-loc-banner" style={{ background: h.gradient }}>
              {h.emoji}
              <span style={{ position: 'absolute', top: '0.75rem', right: '0.75rem', background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(6px)', color: 'white', fontSize: '0.7rem', fontWeight: 600, padding: '0.2rem 0.5rem', borderRadius: '8px' }}>
                {'⭐'.repeat(h.stars > 4 ? 5 : h.stars)}
              </span>
            </div>
            <div className="tr-loc-body">
              <div className="tr-loc-title">{h.name}</div>
              <div className="tr-loc-loc"><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {h.loc} · {h.rooms} moslashtirilgan xona</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontWeight: 800, color: '#0369a1', fontSize: '1rem' }}>{h.price} so'm<span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>/kecha</span></span>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b' }}><Star size={13} fill="#f59e0b" /> {h.rating}</span>
              </div>
              <div className="tr-a11y-badges">{h.a11y.map(a => <span key={a} className="tr-a11y-badge">{a}</span>)}</div>
              <button className="tr-btn tr-btn-primary" style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.8rem' }}>Band qilish</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
