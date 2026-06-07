import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function PremiumBilling({ onBack }: Props) {
  return (<div><button className="prem-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="prem-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>💳 Hisob-kitob</h1>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.3rem' }}>Joriy reja</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><span style={{ fontSize: '1rem', fontWeight: 800, color: '#059669' }}>Bepul</span><div style={{ fontSize: '0.72rem', color: '#6b7280' }}>Barcha asosiy xizmatlar kiritilgan</div></div>
        <button className="prem-btn prem-btn-primary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>⭐ Yangilash</button></div>
    </div>
    <div className="prem-section"><h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>📄 To'lov tarixi</h2>
      <div style={{ background: '#f9fafb', borderRadius: '12px', padding: '1.5rem', textAlign: 'center' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>📋</div>
        <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>Hali to'lovlar mavjud emas</div>
      </div>
    </div>
    <div className="prem-section"><h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>💳 To'lov usullari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
        {['🔵 Click', '🟢 Payme', '💳 Uzcard', '🟡 Humo', '🟣 Stripe', '🔵 PayPal'].map(p => (
          <button key={p} style={{ background: 'white', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid #f3f4f6', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', textAlign: 'center' }}>{p}</button>))}
      </div>
    </div>
    <div className="prem-section"><h2 className="prem-section-title" style={{ fontSize: '0.95rem' }}>♿ Chegirma ariza</h2>
      <div style={{ background: '#fffbeb', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #fde68a' }}>
        <div style={{ fontSize: '0.82rem', color: '#92400e', marginBottom: '0.3rem', fontWeight: 600 }}>PWD chegirmasi uchun ariza bering</div>
        <div style={{ fontSize: '0.75rem', color: '#b45309', lineHeight: 1.4, marginBottom: '0.5rem' }}>Nogironligi tasdiqlangan shaxslar doimiy 50% chegirma oladi. Past daromadli oilalar uchun bepul Plus mavjud.</div>
        <button className="prem-btn prem-btn-outline" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>📝 Ariza berish</button>
      </div>
    </div>
  </div>);
}
