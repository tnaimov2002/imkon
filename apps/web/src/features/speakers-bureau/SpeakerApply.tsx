import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function SpeakerApply({ onBack }: Props) {
  const [step, setStep] = useState(1);
  return (<div><button className="spk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>📝 Ma'ruzachi sifatida ariza</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {['Muvofiqlik', "Ma'lumot", 'Narxlar', 'Video', 'Tasdiqlash'].map((s, i) => (
        <div key={s} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: 4, borderRadius: 2, background: i + 1 <= step ? '#3b82f6' : '#e5e7eb', marginBottom: '0.2rem' }} />
          <span style={{ fontSize: '0.58rem', color: i + 1 <= step ? '#2563eb' : '#9ca3af', fontWeight: 600 }}>{s}</span></div>))}
    </div>
    {step === 1 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Muvofiqlik</h2>
      {['Nogironligi bor va ilhomlantiruvchi tajribaga ega', 'Professional va ravon muloqot qila oladi', "Ommaviy nutq tajribasi bor (kamida 3 ta tadbir)", 'IMKON qadriyatlari va kodeksiga rozi'].map(r => (
        <div key={r} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <input type="checkbox" style={{ width: 18, height: 18 }} /><label style={{ fontSize: '0.82rem' }}>{r}</label></div>))}
      <button className="spk-btn spk-btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setStep(2)}>Keyingisi →</button>
    </div>}
    {step === 2 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Ma'lumotlaringiz</h2>
      {[['To\'liq ism', 'text'], ["Mutaxassislik yo'nalishi", 'text'], ['Biografiya', 'textarea'], ["Ma'ruzalar mavzulari (vergul bilan)", 'text'], ['Maqsadli auditoriya', 'text'], ["O'tmishdagi nutqlar va tadbirlar", 'textarea']].map(([label, type]) => (
        <div key={label as string} style={{ marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>{label as string}</label>
          {type === 'textarea' ? <textarea rows={3} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /> :
          <input style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} />}
        </div>))}
      <button className="spk-btn spk-btn-primary" style={{ width: '100%' }} onClick={() => setStep(3)}>Keyingisi →</button>
    </div>}
    {step === 3 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Narxlar</h2>
      {['Keynote narxi (UZS)', 'Workshop narxi (UZS)', 'Panel ishtirok narxi (UZS)'].map(f => (
        <div key={f} style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>{f}</label>
          <input type="number" style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} /></div>))}
      <div style={{ background: '#eff6ff', borderRadius: '10px', padding: '0.6rem', fontSize: '0.75rem', color: '#1d4ed8' }}>💡 IMKON 15% komissiya oladi. Siz narxning 85% olasiz. Minimal narx kafolatlanadi — "exposure uchun bepul" bo'lmaydi!</div>
      <button className="spk-btn spk-btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => setStep(4)}>Keyingisi →</button>
    </div>}
    {step === 4 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Video namuna</h2>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.5rem' }}>3-10 daqiqalik nutq namunasini yuklang. Bu sizning asosiy baholash materialingiz.</p>
      <div style={{ border: '2px dashed #bfdbfe', borderRadius: '14px', padding: '2rem', textAlign: 'center', background: '#f8fafc' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>🎥</div>
        <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Video yuklash</div>
        <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>MP4, MOV · max 500MB</div></div>
      <button className="spk-btn spk-btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setStep(5)}>Arizani yuborish →</button>
    </div>}
    {step === 5 && <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎤</div>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Ariza yuborildi!</h2>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>IMKON Speakers Committee arizangizni ko'rib chiqadi. Video namunangiz baholanadi va 5-10 ish kuni ichida natija bildiriladi.</p>
      <button className="spk-btn spk-btn-outline" onClick={onBack}>🏠 Bosh sahifaga</button>
    </div>}
  </div>);
}
