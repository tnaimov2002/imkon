import { ArrowLeft, Download, Clock, MapPin } from 'lucide-react';

interface Props { onBack: () => void; }

const GUIDES = [
  { emoji: '📕', title: "Samarqand — to'liq sayohat qo'llanmasi", loc: 'Samarqand', pages: 48, readTime: '30 daq', topics: ['Tarixiy joylar', 'Moslashtirilgan mehmonxonalar', 'Transport', 'Ovqatlanish'], color: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '📗', title: "Buxoro — qadimiy shahar sayohati", loc: 'Buxoro', pages: 42, readTime: '25 daq', topics: ['Masjidlar', 'Bozorlar', 'Hammomlar', 'Aravachaga mos yo\'laklar'], color: 'linear-gradient(135deg, #059669, #10b981)' },
  { emoji: '📘', title: "Xiva — Ichan-Qal'a va atroflar", loc: 'Xiva', pages: 36, readTime: '20 daq', topics: ['UNESCO meros', 'Muzeylar', 'Hunarmandchilik', 'Transport'], color: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '📙', title: "Toshkent — zamonaviy poytaxt", loc: 'Toshkent', pages: 56, readTime: '35 daq', topics: ['Metro', 'Muzeylar', 'Parklar', 'Restoran va kafelar'], color: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { emoji: '📒', title: "Chimgan-Charvak — tabiat sayohati", loc: 'Toshkent vil.', pages: 28, readTime: '15 daq', topics: ['Tog\' yo\'laklari', 'Suv sporti', 'Dam olish maskani', 'Kanatli yo\'l'], color: 'linear-gradient(135deg, #15803d, #22c55e)' },
  { emoji: '📓', title: "Farg'ona vodiysi — eko-turizm", loc: "Farg'ona", pages: 32, readTime: '18 daq', topics: ['Hunarmandchilik', 'Dehqonchilik', 'Tabiat', 'Mahalliy taom'], color: 'linear-gradient(135deg, #dc2626, #f97316)' },
];

export function TravelGuides({ onBack }: Props) {
  return (
    <div>
      <button className="tr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="tr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>📖 Sayohat qo'llanmalari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Moslashtirilgan sayohat bo'yicha batafsil qo'llanmalar — bepul yuklab olish mumkin</p>

      <div className="tr-grid">
        {GUIDES.map(g => (
          <div key={g.title} className="tr-card" tabIndex={0} role="article" aria-label={g.title}>
            <div className="tr-card-banner" style={{ background: g.color }}>{g.emoji}</div>
            <div className="tr-card-body">
              <div className="tr-card-title">{g.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                <MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {g.loc} · <Clock size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {g.readTime} · {g.pages} sahifa
              </div>
              <div className="tr-card-meta" style={{ marginBottom: '0.75rem' }}>
                {g.topics.map(t => <span key={t} className="tr-badge tr-badge-sky">{t}</span>)}
              </div>
              <button className="tr-btn tr-btn-primary" style={{ width: '100%', fontSize: '0.8rem' }}><Download size={14} /> Yuklab olish (PDF)</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
