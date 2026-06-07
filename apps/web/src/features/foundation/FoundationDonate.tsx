import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function FoundationDonate({ onBack }: Props) {
  const [amount, setAmount] = useState('');
  return (<div><button className="fnd-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="fnd-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>💝 Xayriya qilish</h1>
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      <div style={{ background: 'white', borderRadius: '18px', padding: '1.5rem', border: '2px solid #fbcfe8', marginBottom: '1rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}><div style={{ fontSize: '2.5rem' }}>💝</div><div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Hayotlarni o'zgartiring</div>
          <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>Har bir so'm PWD shaxslar uchun imkoniyat yaratadi</div></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '0.75rem' }}>
          {['10,000', '50,000', '100,000', '500,000', '1,000,000', '5,000,000'].map(a => (
            <button key={a} onClick={() => setAmount(a)} style={{ padding: '0.5rem', borderRadius: '10px', border: amount === a ? '2px solid #ec4899' : '1.5px solid #e5e7eb', background: amount === a ? '#fdf2f8' : 'white', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer', color: amount === a ? '#be185d' : '#374151' }}>{a} UZS</button>))}
        </div>
        <input value={amount} onChange={e => setAmount(e.target.value)} placeholder="Boshqa miqdor (UZS)" style={{ width: '100%', padding: '0.6rem', borderRadius: '12px', border: '1.5px solid #e5e7eb', fontSize: '0.95rem', textAlign: 'center', marginBottom: '0.75rem', boxSizing: 'border-box' }} />
        <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Dastur tanlang (ixtiyoriy)</label>
          <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
            <option>Umumiy fond</option><option>Stipendiyalar</option><option>Favqulodda fond</option><option>Texnologiya kirischi</option><option>Ijodkor grantlari</option>
          </select></div>
        <button className="fnd-btn fnd-btn-primary" style={{ width: '100%', fontSize: '1rem' }}>💝 Xayriya qilish</button>
        <div style={{ textAlign: 'center', marginTop: '0.5rem', fontSize: '0.72rem', color: '#6b7280' }}>💳 Click · Payme · Uzcard · Humo · Stripe · PayPal</div>
      </div>
      <div style={{ background: '#fdf2f8', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #fbcfe8' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#9d174d', marginBottom: '0.3rem' }}>📊 Sizning xayriyangiz nima qiladi</div>
        {['10,000 UZS — 1 PWD bolaga 1 haftalik onlayn ta\'lim','50,000 UZS — 1 PWDga assistiv texnologiya ta\'miri','100,000 UZS — 1 PWDga 1 oylik internet va kompyuter','500,000 UZS — 1 PWDga professional kurs to\'lovi','1,000,000 UZS — 1 kichik biznesga accessibility audit','5,000,000 UZS — 1 PWD talabaga 1 semestr stipendiya'].map(i => (
          <div key={i} style={{ fontSize: '0.72rem', color: '#9d174d', marginBottom: '0.1rem' }}>🎯 {i}</div>))}
      </div>
    </div>
  </div>);
}
