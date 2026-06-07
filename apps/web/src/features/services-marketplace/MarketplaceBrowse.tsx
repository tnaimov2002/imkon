import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
interface Props { onBack: () => void; onOpenService: () => void; }
const SERVICES = [
  { emoji: '🎨', title: 'Logo dizayn', cat: 'Raqamli', provider: 'Kamola D.', price: '150,000', r: 4.9, orders: 87, del: '3 kun' },
  { emoji: '🌐', title: 'Web sayt', cat: 'Raqamli', provider: 'Sardor M.', price: '500,000', r: 4.8, orders: 45, del: '7 kun' },
  { emoji: '📝', title: 'Tarjima UZ↔RU↔EN', cat: 'Yozish', provider: 'Nilufar K.', price: '50,000', r: 4.9, orders: 120, del: '1 kun' },
  { emoji: '♿', title: 'Accessibility audit', cat: 'Konsalting', provider: 'Otabek M.', price: '800,000', r: 4.7, orders: 22, del: '5 kun' },
  { emoji: '🏺', title: 'Kulolchilik buyurtma', cat: "An'anaviy", provider: 'Rahim A.', price: '200,000', r: 5.0, orders: 34, del: '10 kun' },
  { emoji: '🎤', title: 'Voice-over', cat: 'Raqamli', provider: 'Jamila S.', price: '100,000', r: 4.8, orders: 65, del: '2 kun' },
  { emoji: '📊', title: 'Buxgalteriya', cat: 'Professional', provider: 'Bahrom T.', price: '300,000', r: 4.6, orders: 18, del: '3 kun' },
  { emoji: '🎬', title: 'Video montaj', cat: 'Raqamli', provider: 'Alisher N.', price: '250,000', r: 4.7, orders: 56, del: '4 kun' },
  { emoji: '📖', title: 'Kontent yozish', cat: 'Yozish', provider: 'Durdona R.', price: '80,000', r: 4.5, orders: 89, del: '2 kun' },
  { emoji: '👨‍🏫', title: 'Dasturlash dars', cat: "Ta'lim", provider: 'Jasur Q.', price: '60,000', r: 4.8, orders: 95, del: 'Soatlik' },
  { emoji: '🎹', title: 'Musiqa darslari', cat: "Ta'lim", provider: 'Shahlo B.', price: '40,000', r: 4.9, orders: 78, del: 'Soatlik' },
  { emoji: '🧘', title: 'Meditatsiya coaching', cat: 'Shaxsiy', provider: 'Anvar Q.', price: '45,000', r: 4.7, orders: 42, del: 'Soatlik' },
  { emoji: '🧵', title: 'Kashtachilik', cat: "An'anaviy", provider: 'Maftuna S.', price: '350,000', r: 5.0, orders: 15, del: '14 kun' },
  { emoji: '🤟', title: 'Imo-ishora darslari', cat: "Ta'lim", provider: 'Nodira X.', price: '35,000', r: 4.9, orders: 110, del: 'Soatlik' },
  { emoji: '📱', title: 'Mobil ilova yaratish', cat: 'Raqamli', provider: 'Bekzod T.', price: '900,000', r: 4.6, orders: 12, del: '14 kun' },
];
export function MarketplaceBrowse({ onBack, onOpenService }: Props) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Barchasi');
  const cats = ['Barchasi', 'Raqamli', 'Yozish', 'Konsalting', "Ta'lim", "An'anaviy", 'Professional', 'Shaxsiy'];
  const filtered = SERVICES.filter(s => { if (cat !== 'Barchasi' && s.cat !== cat) return false; if (search && !s.title.toLowerCase().includes(search.toLowerCase())) return false; return true; });
  return (<div><button className="mkt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>🔍 Xizmatlarni ko'rish</h1>
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 200, position: 'relative' }}><Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Xizmat qidirish..." style={{ width: '100%', padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} /></div>
    </div>
    <div style={{ display: 'flex', gap: '0.3rem', overflowX: 'auto', marginBottom: '1rem' }}>
      {cats.map(c => (<button key={c} onClick={() => setCat(c)} style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem', borderRadius: '8px', border: cat === c ? '1.5px solid #22c55e' : '1.5px solid #e5e7eb', background: cat === c ? '#f0fdf4' : 'white', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap', color: cat === c ? '#15803d' : '#6b7280' }}>{c}</button>))}
    </div>
    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.75rem' }}>{filtered.length} xizmat</div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
      {filtered.map(s => (
        <button key={s.title} className="mkt-card" onClick={onOpenService} style={{ textAlign: 'left' }}>
          <div style={{ height: 55, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--mkt-gradient)', fontSize: '1.4rem' }}>{s.emoji}</div>
          <div style={{ padding: '0.65rem' }}><span className="mkt-badge mkt-badge-green">{s.cat}</span>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', marginTop: '0.15rem' }}>{s.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>👤 {s.provider} · ⏱ {s.del}</div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.15rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.78rem', color: '#15803d' }}>{s.price} UZS</span>
              <span style={{ fontSize: '0.62rem', color: '#6b7280' }}>★ {s.r} · 📦 {s.orders}</span></div></div>
        </button>))}
    </div>
  </div>);
}
