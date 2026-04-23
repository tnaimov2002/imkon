import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function PremiumPlans({ onBack }: Props) {
  const [billing, setBilling] = useState<'monthly'|'annual'>('monthly');
  return (<div><button className="prem-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="prem-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>⭐ Tariflar</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem', background: '#f3f4f6', padding: '0.15rem', borderRadius: '10px', width: 'fit-content' }}>
      {(['monthly','annual'] as const).map(b => (
        <button key={b} onClick={() => setBilling(b)} style={{ padding: '0.35rem 0.75rem', borderRadius: '8px', fontSize: '0.78rem', fontWeight: 600, background: billing === b ? 'white' : 'transparent', border: 'none', cursor: 'pointer', color: billing === b ? '#92400e' : '#6b7280' }}>{b === 'monthly' ? 'Oylik' : 'Yillik (17% tejash)'}</button>))}
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
      {[{ name: 'Bepul', price: '0', desc: 'Barcha asosiy xizmatlar', features: ['10 AI suhbat/kun','Standart qo\'llab-quvvatlash','Barcha bepul kurslar','Ish qidirish','Jamoaviy forum'], highlight: false, badge: '' },
        { name: 'IMKON Plus', price: billing === 'monthly' ? '50,000' : '41,700', desc: 'Kengaytirilgan imkoniyatlar', features: ['Cheksiz AI suhbatlar','Ustuvor qo\'llab-quvvatlash','Rivojlangan tahlillar','Oflayn kontentlar','AI shaxsiyat', 'Ustuvor navbat','4 oila a\'zo','Erta kirish'], highlight: true, badge: '🌟 Eng mashhur' },
        { name: 'Plus Oila', price: billing === 'monthly' ? '120,000' : '100,000', desc: '6 kishigacha', features: ['6 oila a\'zo Plus','Barcha Plus xususiyatlari','Oila tahlillari','Umumiy oila paneliga'], highlight: false, badge: '👨‍👩‍👧‍👦 Oilalar uchun' },
        { name: 'Plus Patron', price: '200,000', desc: 'Platformani qo\'llang', features: ['Barcha Plus xususiyatlari','Ommaviy tan olish','Choraklik sovg\'alar','Maxsus tadbirlarga kirish','Platformani qo\'llab-quvvatlash'], highlight: false, badge: '❤️ Xayriya' },
      ].map(p => (
        <div key={p.name} style={{ background: 'white', borderRadius: '18px', padding: '1.25rem', border: p.highlight ? '2.5px solid #f59e0b' : '1.5px solid #f3f4f6', position: 'relative' }}>
          {p.badge && <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', background: p.highlight ? 'var(--prem-gradient)' : '#f3f4f6', color: p.highlight ? 'white' : '#6b7280', fontSize: '0.62rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '6px', whiteSpace: 'nowrap' }}>{p.badge}</div>}
          <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.1rem' }}>{p.name}</div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>{p.desc}</div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800, color: p.price === '0' ? '#059669' : '#92400e', marginBottom: '0.1rem' }}>{p.price === '0' ? 'Bepul' : `${p.price} UZS`}</div>
          {p.price !== '0' && <div style={{ fontSize: '0.62rem', color: '#9ca3af', marginBottom: '0.5rem' }}>/oy</div>}
          <div style={{ borderTop: '1px solid #f3f4f6', paddingTop: '0.5rem' }}>
            {p.features.map(f => <div key={f} style={{ fontSize: '0.75rem', color: '#374151', marginBottom: '0.1rem' }}>✓ {f}</div>)}
          </div>
          <button className={p.highlight ? 'prem-btn prem-btn-primary' : 'prem-btn prem-btn-outline'} style={{ width: '100%', marginTop: '0.75rem' }}>{p.price === '0' ? "Hozirgi reja" : "Sinov boshlash"}</button>
        </div>))}
    </div>
    <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.78rem', color: '#6b7280' }}>
      <p>💳 To'lov usullari: Click · Payme · Uzcard · Humo · Stripe · PayPal</p>
      <p>🔄 Istalgan vaqtda bekor qilish mumkin · Pro-rated qaytarish</p>
    </div>
  </div>);
}
