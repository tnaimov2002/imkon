import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function ChapterJoin({ onBack }: Props) {
  const [joined, setJoined] = useState(false);
  if (joined) return (<div style={{ textAlign: 'center', padding: '2rem 0' }}>
    <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
    <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Xush kelibsiz!</h2>
    <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>Siz Toshkent shahri bo'limiga qo'shildingiz! Yaqinlashayotgan uchrashuvlar haqida xabar olasiz.</p>
    <button className="chp-btn chp-btn-outline" onClick={onBack}>🏠 Orqaga</button>
  </div>);

  return (<div><button className="chp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="chp-section-title" style={{ fontSize: '1.3rem' }}>🤝 Bo'limga qo'shilish</h1>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', maxWidth: 500 }}>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Viloyat tanlang</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Toshkent shahri</option><option>Toshkent viloyati</option><option>Samarqand</option><option>Buxoro</option><option>Farg'ona vodiysi</option><option>Xorazm</option><option>Navoiy</option><option>Jizzax</option><option>Qashqadaryo</option><option>Surxondaryo</option><option>Sirdaryo</option><option>Qoraqalpog'iston</option>
        </select></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Qiziqishlar</label>
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {['Tadbirlar', 'Advocacy', 'Volontyorlik', 'Yetakchilik', 'Resurslar', 'Networking'].map(i => (
            <label key={i} style={{ display: 'flex', gap: '0.25rem', fontSize: '0.78rem', alignItems: 'center' }}><input type="checkbox" /> {i}</label>))}
        </div></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Yetakchilik rolida qiziqasizmi?</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <label style={{ fontSize: '0.82rem' }}><input type="radio" name="lead" /> Ha</label>
          <label style={{ fontSize: '0.82rem' }}><input type="radio" name="lead" /> Hozircha yo'q</label></div></div>
      <button className="chp-btn chp-btn-primary" style={{ width: '100%' }} onClick={() => setJoined(true)}>✅ Qo'shilish</button>
    </div>
  </div>);
}
