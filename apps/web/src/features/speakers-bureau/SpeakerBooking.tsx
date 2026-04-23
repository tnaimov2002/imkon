import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function SpeakerBooking({ onBack }: Props) {
  const [step, setStep] = useState(1);
  return (<div><button className="spk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="spk-section-title" style={{ fontSize: '1.3rem' }}>📅 Ma'ruzachi band qilish</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {['Tadbir', 'Mavzu', 'Logistika', 'Tasdiqlash'].map((s, i) => (
        <div key={s} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: 4, borderRadius: 2, background: i + 1 <= step ? '#3b82f6' : '#e5e7eb', marginBottom: '0.2rem' }} />
          <span style={{ fontSize: '0.6rem', color: i + 1 <= step ? '#2563eb' : '#9ca3af', fontWeight: 600 }}>{s}</span></div>))}
    </div>
    {step === 1 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Tadbir ma'lumotlari</h2>
      {[['Tadbir nomi', 'text'], ['Tashkilot', 'text'], ['Sana va vaqt', 'datetime-local'], ['Davomiyligi (daqiqa)', 'number'], ['Auditoriya soni', 'number'], ['Auditoriya tavsifi', 'textarea'], ['Byudjet (UZS)', 'number']].map(([label, type]) => (
        <div key={label as string} style={{ marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>{label as string}</label>
          {type === 'textarea' ? <textarea rows={2} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /> :
          <input type={type as string} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} />}
        </div>))}
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Format</label>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['Shaxsan', 'Virtual', 'Gibrid'].map(f => (<button key={f} className="spk-tag" style={{ cursor: 'pointer', padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>{f}</button>))}</div></div>
      <button className="spk-btn spk-btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => setStep(2)}>Keyingisi →</button>
    </div>}
    {step === 2 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Mavzu va maxsuslashtirish</h2>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Mavzu tanlash</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Hayot qiyinchiliklarini yengish</option><option>O'z imkoniyatini kashf etish</option><option>PWD huquqlari</option><option>Maxsus mavzu (quyida yozing)</option>
        </select></div>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Maxsuslashtirish</label>
        <textarea rows={3} placeholder="Auditoriyangiz uchun qanday moslashtirilsin?" style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /></div>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Accessibility talablari</label>
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {['Imo-ishora tarjimoni', 'Subtitrlar', 'Nogironlar aravachasi', 'Tinch xona'].map(a => (<label key={a} style={{ display: 'flex', gap: '0.3rem', fontSize: '0.78rem', alignItems: 'center' }}><input type="checkbox" /> {a}</label>))}</div></div>
      <button className="spk-btn spk-btn-primary" style={{ width: '100%' }} onClick={() => setStep(3)}>Keyingisi →</button>
    </div>}
    {step === 3 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Logistika</h2>
      <div style={{ background: '#eff6ff', borderRadius: '12px', padding: '1rem', marginBottom: '0.75rem' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#1d4ed8' }}>💰 Narx hisob-kitobi</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '0.2rem', fontSize: '0.82rem', marginTop: '0.3rem' }}>
          <span>Ma'ruza narxi:</span><span style={{ fontWeight: 600 }}>15,000,000 UZS</span>
          <span>IMKON komissiya (15%):</span><span style={{ fontWeight: 600 }}>2,250,000 UZS</span>
          <span>Yo'l xarajatlari:</span><span style={{ fontWeight: 600 }}>1,000,000 UZS</span>
          <span style={{ fontWeight: 700 }}>Jami:</span><span style={{ fontWeight: 800, color: '#1d4ed8' }}>18,250,000 UZS</span>
        </div>
        <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.3rem' }}>📌 50% oldindan to'lov (9,125,000 UZS) talab etiladi</div>
      </div>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>To'lov usuli</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Click</option><option>Payme</option><option>Bank o'tkazmasi</option><option>Stripe</option>
        </select></div>
      <button className="spk-btn spk-btn-primary" style={{ width: '100%' }} onClick={() => setStep(4)}>So'rov yuborish →</button>
    </div>}
    {step === 4 && <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>📨</div>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>So'rov yuborildi!</h2>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>Ma'ruzachi so'rovingizni ko'rib chiqadi. 48 soat ichida javob kutiladi. Rozi bo'lgach — shartnoma tayyorlanadi.</p>
      <button className="spk-btn spk-btn-outline" onClick={onBack}>🏠 Bosh sahifaga</button>
    </div>}
  </div>);
}
