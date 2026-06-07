import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function ServiceDetail({ onBack }: Props) {
  const [tab, setTab] = useState(0);
  const tabs = ['Xizmat', 'Narxlar', 'Sharhlar', 'Portfolio', 'FAQ'];
  return (<div><button className="mkt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <div style={{ background: 'var(--mkt-gradient-hero)', borderRadius: '20px', padding: '2rem', color: 'white', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🎨</div>
        <div><div style={{ fontWeight: 800, fontSize: '1.3rem' }}>Professional logo dizayn</div><div style={{ fontSize: '0.82rem', opacity: 0.9 }}>Kamola Davlatova · ⭐ Top Seller</div></div>
      </div>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.82rem', marginBottom: '0.75rem' }}>
        <span>★ 4.9 (87 sharh)</span> · <span>📦 87 buyurtma</span> · <span>⏱ 3 kun</span> · <span>🔄 2 qayta ishlash</span>
      </div>
      <button className="mkt-btn" style={{ background: 'white', color: '#15803d' }}>🛒 Buyurtma berish — 150,000 UZS</button>
    </div>
    <div style={{ display: 'flex', gap: '0.25rem', borderBottom: '2px solid #f3f4f6', marginBottom: '1rem', overflowX: 'auto' }}>
      {tabs.map((t, i) => (<button key={t} onClick={() => setTab(i)} style={{ padding: '0.5rem 1rem', fontSize: '0.82rem', fontWeight: 600, color: tab === i ? '#15803d' : '#6b7280', borderBottom: tab === i ? '2px solid #22c55e' : '2px solid transparent', background: 'none', border: 'none', borderBottomWidth: 2, borderBottomStyle: 'solid', borderBottomColor: tab === i ? '#22c55e' : 'transparent', cursor: 'pointer', whiteSpace: 'nowrap', marginBottom: '-2px' }}>{t}</button>))}
    </div>
    {tab === 0 && (<div>
      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Xizmat tavsifi</h3>
      <p style={{ fontSize: '0.82rem', color: '#374151', lineHeight: 1.5, marginBottom: '0.75rem' }}>Professional logo dizayn xizmati. Men 5 yillik tajribaga egaman va 200+ loyiha bilan ishlaganman. Har bir logo noyob, brend identifikatsiyasiga mos ravishda yaratiladi.</p>
      <h4 style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.3rem' }}>✅ Kiritilgan</h4>
      {['3 ta logo varianti','AI va vektor fayllar','Brand guideline','2 ta qayta ishlash','Tijorat maqsadida foydalanish huquqi'].map(i => (
        <div key={i} style={{ fontSize: '0.78rem', color: '#374151', marginBottom: '0.1rem' }}>✓ {i}</div>))}
    </div>)}
    {tab === 1 && (<div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
        {[{ name: 'Asosiy', price: '150,000', features: ['1 logo', '1 qayta ishlash', '3 kun'] },
          { name: 'Standart', price: '300,000', features: ['3 logo', '3 qayta ishlash', 'Brand guide', '5 kun'] },
          { name: 'Premium', price: '500,000', features: ['5 logo', 'Cheksiz qayta ishlash', 'Brand guide', 'Ijtimoiy media kit', '7 kun'] },
        ].map(p => (
          <div key={p.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{p.name}</div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#15803d', margin: '0.3rem 0' }}>{p.price} UZS</div>
            {p.features.map(f => <div key={f} style={{ fontSize: '0.72rem', color: '#6b7280' }}>✓ {f}</div>)}
            <button className="mkt-btn mkt-btn-primary" style={{ width: '100%', marginTop: '0.5rem', fontSize: '0.75rem', padding: '0.3rem' }}>Tanlash</button>
          </div>))}
      </div>
    </div>)}
    {tab === 2 && (<div>
      {[{ name: 'Aziz X.', text: 'Ajoyib ish! Logoimni juda yaxshi ko\'raman.', r: 5, date: '1 haft oldin' },
        { name: 'Madina Y.', text: 'Professional va tez xizmat. Tavsiya etaman.', r: 5, date: '2 haft oldin' },
        { name: 'Rustam B.', text: 'Yaxshi sifat, lekin biroz kechikdi.', r: 4, date: '1 oy oldin' },
      ].map(r => (
        <div key={r.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.name}</span><span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{r.date}</span></div>
          <div style={{ color: '#f59e0b', fontSize: '0.72rem' }}>{'★'.repeat(r.r)}{'☆'.repeat(5-r.r)}</div>
          <div style={{ fontSize: '0.78rem', color: '#374151' }}>{r.text}</div>
        </div>))}
    </div>)}
    {tab === 3 && (<div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
      {['🎨','🖼️','🏢','🏥','🎵','🏋️'].map((e, i) => (
        <div key={i} style={{ height: 100, background: '#f0fdf4', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', border: '1.5px solid #dcfce7' }}>{e}</div>))}
    </div>)}
    {tab === 4 && (<div>
      {[{ q: 'Qancha vaqt oladi?', a: 'Asosiy paketda 3 ish kuni.' },
        { q: 'Source fayllarni olsam bo\'ladimi?', a: 'Ha, AI, EPS, SVG va PNG formatlarida.' },
        { q: 'Qayta ishlash nechta?', a: 'Paketga qarab 1 dan cheksizgacha.' },
      ].map(f => (
        <div key={f.q} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.3rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>❓ {f.q}</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{f.a}</div></div>))}
    </div>)}
  </div>);
}
