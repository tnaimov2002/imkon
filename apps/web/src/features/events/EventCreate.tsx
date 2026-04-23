import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function EventCreate({ onBack }: Props) {
  const [step, setStep] = useState(1);
  return (<div><button className="evt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="evt-section-title" style={{ fontSize: '1.3rem' }}>✨ Yangi tadbir yaratish</h1>
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {['Ma\'lumot', 'Format', 'Accessibility', 'Nashr'].map((s, i) => (
        <div key={s} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: 4, borderRadius: 2, background: i + 1 <= step ? '#f97316' : '#e5e7eb', marginBottom: '0.2rem' }} />
          <span style={{ fontSize: '0.6rem', color: i + 1 <= step ? '#ea580c' : '#9ca3af', fontWeight: 600 }}>{s}</span></div>))}
    </div>
    {step === 1 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      {[['Tadbir nomi', 'text'], ['Tavsifi', 'textarea'], ['Sana va vaqt', 'datetime-local'], ['Davomiyligi (soat)', 'number'], ['Maksimal ishtirokchilar', 'number']].map(([label, type]) => (
        <div key={label as string} style={{ marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>{label as string}</label>
          {type === 'textarea' ? <textarea rows={3} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /> :
          <input type={type as string} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} />}
        </div>))}
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Kategoriya</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Uchrashuv</option><option>Vebinar</option><option>Master-klass</option><option>Konferentsiya</option><option>Networking</option><option>Ko'rgazma</option>
        </select></div>
      <button className="evt-btn evt-btn-primary" style={{ width: '100%' }} onClick={() => setStep(2)}>Keyingisi →</button>
    </div>}
    {step === 2 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Format va joy</h2>
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        {['💻 Virtual', '📍 Shaxsan', '🔄 Gibrid'].map(f => (
          <button key={f} className="evt-btn evt-btn-outline" style={{ flex: 1, fontSize: '0.78rem' }}>{f}</button>))}
      </div>
      {[['Joy (shaxsan bo\'lsa)', 'text'], ['Manzil', 'text'], ['Virtual platforma link', 'url']].map(([label, type]) => (
        <div key={label as string} style={{ marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>{label as string}</label>
          <input type={type as string} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', boxSizing: 'border-box' }} />
        </div>))}
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Chipta</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="evt-btn evt-btn-outline" style={{ flex: 1, fontSize: '0.78rem' }}>🆓 Bepul</button>
          <button className="evt-btn evt-btn-outline" style={{ flex: 1, fontSize: '0.78rem' }}>💰 Pullik</button></div></div>
      <button className="evt-btn evt-btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} onClick={() => setStep(3)}>Keyingisi →</button>
    </div>}
    {step === 3 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>Accessibility sozlamalari</h2>
      {['Imo-ishora tarjimoni taqdim etiladi', 'Real-time subtitrlar faollashtiriladi', 'Wheelchair accessible joy', 'Tinch xona mavjud', 'Xizmat hayvonlari qabul qilinadi', 'Audio tavsif (visual uchun)', 'Hamroh uchun bepul kirish', 'Maxsus ovqatlanish hisobga olinadi'].map(a => (
        <div key={a} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.25rem' }}>
          <input type="checkbox" style={{ width: 18, height: 18 }} /><label style={{ fontSize: '0.82rem' }}>{a}</label></div>))}
      <button className="evt-btn evt-btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setStep(4)}>Nashr etish →</button>
    </div>}
    {step === 4 && <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Tadbir yaratildi!</h2>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>Tadbiringiz IMKON kalendarda ko'rinadi. Ishtirokchilar ro'yxatdan o'ta boshlaydi!</p>
      <button className="evt-btn evt-btn-outline" onClick={onBack}>🏠 Bosh sahifaga</button>
    </div>}
  </div>);
}
