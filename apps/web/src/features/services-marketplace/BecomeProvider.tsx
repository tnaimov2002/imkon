import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function BecomeProvider({ onBack }: Props) {
  const [step, setStep] = useState(0);
  const steps = ['Malaka', 'Profil', 'Xizmat', "To'lov", 'Boshlash'];
  return (<div><button className="mkt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🚀 Xizmat ko'rsatuvchi bo'lish</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {steps.map((s, i) => (<div key={s} style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', margin: '0 auto 0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, background: i <= step ? 'var(--mkt-gradient)' : '#e5e7eb', color: i <= step ? 'white' : '#9ca3af' }}>{i+1}</div>
        <div style={{ fontSize: '0.58rem', color: i <= step ? '#15803d' : '#9ca3af', fontWeight: i === step ? 700 : 400 }}>{s}</div></div>))}
    </div>
    {step === 0 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Malaka tekshiruvi</h3>
      <div style={{ background: '#f0fdf4', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #bbf7d0', marginBottom: '0.75rem' }}>
        {['✅ IMKON tasdiqlangan hisob','✅ Ko\'nikmalar tekshiruvi (portfolio, sertifikatlar)','✅ Fon tekshiruvi (shaxsiy xizmatlar uchun)'].map(r => (
          <div key={r} style={{ fontSize: '0.82rem', color: '#166534', marginBottom: '0.15rem' }}>{r}</div>))}
      </div>
      <button onClick={() => setStep(1)} className="mkt-btn mkt-btn-primary">Davom etish →</button>
    </div>)}
    {step === 1 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Professional profil</h3>
      {['Professional nomingiz','Bio (maxsus xizmat tavsifi)','Ko\'nikmalar','Tillar','Video taqdimot (ixtiyoriy)'].map(f => (
        <div key={f} style={{ marginBottom: '0.4rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.1rem' }}>{f}</label>
          <input placeholder={f} style={{ width: '100%', padding: '0.45rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} /></div>))}
      <button onClick={() => setStep(2)} className="mkt-btn mkt-btn-primary" style={{ marginTop: '0.3rem' }}>Keyingi →</button>
    </div>)}
    {step === 2 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Birinchi xizmat</h3>
      {['Xizmat nomi','Kategoriya','Qisqa tavsif','Boshlang\'ich narx (UZS)','Yetkazish muddati (kunlar)'].map(f => (
        <div key={f} style={{ marginBottom: '0.4rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.1rem' }}>{f}</label>
          <input placeholder={f} style={{ width: '100%', padding: '0.45rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} /></div>))}
      <button onClick={() => setStep(3)} className="mkt-btn mkt-btn-primary" style={{ marginTop: '0.3rem' }}>Keyingi →</button>
    </div>)}
    {step === 3 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>To'lov sozlamalari</h3>
      {['Bank karta raqami','Bank nomi','Soliq ma\'lumotlari'].map(f => (
        <div key={f} style={{ marginBottom: '0.4rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.1rem' }}>{f}</label>
          <input placeholder={f} style={{ width: '100%', padding: '0.45rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} /></div>))}
      <button onClick={() => setStep(4)} className="mkt-btn mkt-btn-primary" style={{ marginTop: '0.3rem' }}>Keyingi →</button>
    </div>)}
    {step === 4 && (<div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
      <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Tabriklaymiz!</h3>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Profilingiz tekshiruvda. 1-2 ish kunida faollashtiriladi. Birinchi 30 kun boost qilinadi!</p>
      <button onClick={onBack} className="mkt-btn mkt-btn-primary">Bosh sahifaga</button>
    </div>)}
  </div>);
}
