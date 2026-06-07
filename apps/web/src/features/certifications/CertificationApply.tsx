import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function CertificationApply({ onBack }: Props) {
  const [step, setStep] = useState(0);
  const steps = ['Dastur tanlash', 'Shaxsiy ma\'lumotlar', 'Hujjatlar', 'Ariza yuborish'];
  return (<div><button className="cert-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📝 Sertifikatsiyaga ariza</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {steps.map((s, i) => (<div key={s} style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ width: 28, height: 28, borderRadius: '50%', margin: '0 auto 0.2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, background: i <= step ? 'var(--cert-gradient)' : '#e5e7eb', color: i <= step ? 'white' : '#9ca3af' }}>{i+1}</div>
        <div style={{ fontSize: '0.62rem', color: i <= step ? '#7e22ce' : '#9ca3af', fontWeight: i === step ? 700 : 400 }}>{s}</div></div>))}
    </div>
    {step === 0 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Qaysi dasturga ariza berasiz?</h3>
      {['Self-Advocacy Certified (PWD)','Digital Skills Certified (PWD)','Inclusive Educator (Mutaxassis)','Inclusive Employer (Tashkilot)'].map(p => (
        <button key={p} onClick={() => setStep(1)} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '0.75rem', background: 'white', border: '1.5px solid #f3f4f6', borderRadius: '12px', marginBottom: '0.3rem', cursor: 'pointer', fontWeight: 600, fontSize: '0.85rem' }}>🎯 {p}</button>))}
    </div>)}
    {step === 1 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Shaxsiy ma'lumotlar</h3>
      {['To\'liq ismingiz','Telefon raqam','Email','Kasb/lavozim','Tajriba (yillar)'].map(f => (
        <div key={f} style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.1rem' }}>{f}</label>
          <input placeholder={f} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} /></div>))}
      <button onClick={() => setStep(2)} className="cert-btn cert-btn-primary" style={{ marginTop: '0.5rem' }}>Keyingi →</button>
    </div>)}
    {step === 2 && (<div><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>Hujjatlar yuklash</h3>
      {['📄 Diplom/litsenziya nusxasi','📋 Portfolio yoki ish namunalari','📝 Tavsiyat xatlari','🎓 IMKON Academy sertifikati'].map(d => (
        <div key={d} style={{ background: '#faf5ff', borderRadius: '12px', padding: '0.75rem', border: '1.5px dashed #d8b4fe', marginBottom: '0.3rem', textAlign: 'center', cursor: 'pointer' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#7e22ce' }}>{d}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>Fayl yuklang (PDF, JPG)</div></div>))}
      <button onClick={() => setStep(3)} className="cert-btn cert-btn-primary" style={{ marginTop: '0.5rem' }}>Keyingi →</button>
    </div>)}
    {step === 3 && (<div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✅</div>
      <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.3rem' }}>Ariza qabul qilindi!</h3>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem', lineHeight: 1.5 }}>Sizning arizangiz ko'rib chiqilmoqda. Natijalar 5-10 ish kunida xabar qilinadi.</p>
      <button onClick={onBack} className="cert-btn cert-btn-outline">Orqaga qaytish</button>
    </div>)}
  </div>);
}
