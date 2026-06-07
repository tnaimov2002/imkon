import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function TravelAssistance({ onBack }: Props) {
  const [submitted, setSubmitted] = useState(false);
  if (submitted) return (<div style={{ textAlign: 'center', padding: '2rem 0' }}>
    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>✈️</div>
    <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>So'rov yuborildi!</h2>
    <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>Hamkor platformaga bog'lanyapsiz. 24-48 soat ichida mahalliy resurslar va buddy tayinlanadi.</p>
    <button className="intl-btn intl-btn-outline" onClick={onBack}>🏠 Orqaga</button>
  </div>);

  return (<div><button className="intl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="intl-section-title" style={{ fontSize: '1.3rem' }}>✈️ Sayohat yordami</h1>
    <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Chet elga sayohat qilayotganingizda hamkor platformaning mahalliy resurslaridan foydalaning.</p>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', maxWidth: 500 }}>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Manzil mamlakat</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>🇰🇿 Qozog'iston</option><option>🇹🇷 Turkiya</option><option>🇰🇷 Janubiy Koreya</option><option>🇩🇪 Germaniya</option><option>🇬🇧 Buyuk Britaniya</option><option>🇮🇳 Hindiston</option>
        </select></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Sayohat sanalari</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input type="date" style={{ flex: 1, padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }} />
          <input type="date" style={{ flex: 1, padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }} /></div></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Kerakli xizmatlar</label>
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {['Mahalliy resurslar', 'Mahalliy buddy', 'Transport yordami', 'Tibbiy ma\'lumotlar', 'Madaniy yo\'riqnoma', 'Favqulodda kontaktlar', 'Tarjima xizmati'].map(s => (
            <label key={s} style={{ display: 'flex', gap: '0.25rem', fontSize: '0.75rem', alignItems: 'center' }}><input type="checkbox" /> {s}</label>))}
        </div></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Qo'shimcha izoh</label>
        <textarea rows={3} placeholder="Maxsus ehtiyojlaringiz..." style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /></div>
      <div style={{ background: '#ecfdf5', borderRadius: '10px', padding: '0.6rem', marginBottom: '0.75rem', fontSize: '0.75rem', color: '#065f46' }}>🔒 Ma'lumotlaringiz faqat sizning rozilisingiz bilan hamkor platformaga yuboriladi. Istalgan vaqtda bekor qilishingiz mumkin.</div>
      <button className="intl-btn intl-btn-primary" style={{ width: '100%' }} onClick={() => setSubmitted(true)}>✈️ So'rov yuborish</button>
    </div>
  </div>);
}
