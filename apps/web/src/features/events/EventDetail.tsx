import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function EventDetail({ onBack }: Props) {
  const [tab, setTab] = useState<'overview' | 'speakers' | 'accessibility' | 'schedule' | 'register'>('overview');
  const [registered, setRegistered] = useState(false);
  return (<div><button className="evt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <div style={{ background: 'var(--evt-gradient-hero)', borderRadius: '18px', padding: '1.5rem', color: 'white', marginBottom: '1rem' }}>
      <span className="evt-tag" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', marginBottom: '0.5rem' }}>🔄 Gibrid</span>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0.3rem 0' }}>Assistiv texnologiya ko'rgazmasi 2026</h1>
      <div style={{ fontSize: '0.85rem', opacity: 0.9, lineHeight: 1.5 }}>📅 2026-05-10, 09:00-18:00 · 📍 IT Park Tashkent + Virtual · 👥 200 joy</div>
    </div>

    <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '1rem', flexWrap: 'wrap', overflowX: 'auto' }}>
      {(['overview', 'speakers', 'accessibility', 'schedule', 'register'] as const).map(t => (
        <button key={t} onClick={() => setTab(t)} style={{ padding: '0.4rem 0.7rem', borderRadius: '8px', border: tab === t ? '1.5px solid #f97316' : '1.5px solid #e5e7eb', background: tab === t ? '#fff7ed' : 'white', color: tab === t ? '#c2410c' : '#6b7280', fontWeight: 600, fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
          {{ overview: '📖 Umumiy', speakers: '🎤 Spikerlar', accessibility: '♿ Accessibility', schedule: '📅 Dastur', register: '🎫 Ro\'yxat' }[t]}</button>))}
    </div>

    {tab === 'overview' && <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
      <p style={{ fontSize: '0.88rem', color: '#374151', lineHeight: 1.6 }}>O'zbekistondagi eng yirik assistiv texnologiya tadbiriga xush kelibsiz! 50+ kompaniya va tashkilot eng so'nggi yordamchi qurilmalar, dasturlar va xizmatlarni taqdim etadi.</p>
      <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '0.75rem', marginBottom: '0.3rem' }}>Kimlar uchun?</h3>
      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
        {['PWD shaxslar', 'Ota-onalar', 'Tibbiyot mutaxassislari', 'Texnologiya kompaniyalari', 'Hukumat vakillari'].map(a => (
          <span key={a} className="evt-tag evt-tag-person">{a}</span>))}
      </div>
      <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginTop: '0.75rem', marginBottom: '0.3rem' }}>Nima kutish kerak?</h3>
      {['50+ stend va mahsulot demo', "10 ta master-klass va seminar", "Networking va 1:1 uchrashuv imkoniyatlari", "Bepul assistiv texnologiya sinovlari"].map(w => (
        <div key={w} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.1rem' }}>✓ {w}</div>))}
    </div>}

    {tab === 'speakers' && <div>
      {[{ name: 'Prof. Alisher Xolmatov', role: 'Bosh spiker', topic: "O'zbekistonda assistiv texnologiya kelajagi" },
        { name: 'Dr. Lola Karimova', role: 'Panel boshlovchi', topic: 'Tibbiy rehabilitatsiya texnologiyalari' },
        { name: 'Botir Kamolov', role: 'Keynote', topic: "AI va nogironlik: yangi imkoniyatlar" },
        { name: 'Sarah Mitchell (AQSh)', role: 'Xalqaro spiker', topic: 'Global assistiv texnologiya tendentsiyalari' },
      ].map(s => (
        <div key={s.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.name}</div>
          <div style={{ fontSize: '0.72rem', color: '#ea580c', fontWeight: 600 }}>{s.role}</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>🎤 "{s.topic}"</div></div>))}
    </div>}

    {tab === 'accessibility' && <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>♿ Accessibility xususiyatlari</h3>
      {[{ icon: '🤟', text: "Imo-ishora tarjimoni (UzSL) barcha sessiyalarda" },
        { icon: '📝', text: "Real-time subtitrlar (O'zbek, Rus, Ingliz)" },
        { icon: '♿', text: "To'liq wheelchair accessible joy" },
        { icon: '🅿️', text: "Maxsus parking joylari" },
        { icon: '🤫', text: "Tinch xona va sensorli tanaffuslar" },
        { icon: '🐕', text: "Xizmat hayvonlari qabul qilinadi" },
        { icon: '🎧', text: "Audio tavsif (visual kontentlar uchun)" },
        { icon: '👥', text: "Hamroh uchun bepul chipta" },
        { icon: '🍽️', text: "Maxsus ovqatlanish talablari hisobga olinadi" },
        { icon: '🚑', text: "Tibbiy yordam joylarda mavjud" },
      ].map(f => (
        <div key={f.text} style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.2rem', fontSize: '0.82rem' }}>
          <span>{f.icon}</span><span>{f.text}</span></div>))}
    </div>}

    {tab === 'schedule' && <div>
      {[{ time: '09:00-09:30', title: "Ro'yxatdan o'tish va qahva" },
        { time: '09:30-10:30', title: "Ochilish marosimi — Prof. Alisher Xolmatov" },
        { time: '10:30-12:00', title: "Ko'rgazmani ko'rib chiqish (1-seans)" },
        { time: '12:00-13:00', title: 'Tushlik (accessible menu)' },
        { time: '13:00-14:00', title: 'Keynote: Botir Kamolov — "AI va nogironlik"' },
        { time: '14:00-15:30', title: 'Parallel master-klasslar (3 xona)' },
        { time: '15:30-16:00', title: 'Tanaffus va sensorli pauza' },
        { time: '16:00-17:00', title: 'Panel: "O\'zbekistonda AT kelajagi"' },
        { time: '17:00-17:30', title: 'Yopilish va networking' },
      ].map(s => (
        <div key={s.time} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem', padding: '0.4rem', borderRadius: '8px', background: '#f9fafb' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c2410c', width: 90, flexShrink: 0 }}>{s.time}</span>
          <span style={{ fontSize: '0.82rem', color: '#374151' }}>{s.title}</span></div>))}
    </div>}

    {tab === 'register' && !registered && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h3 style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.5rem' }}>🎫 Ro'yxatdan o'tish</h3>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Chipta turi</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>🆓 Bepul (Virtual)</option><option>💰 Oddiy (100,000 UZS) — Shaxsan</option><option>🎓 Talaba (50,000 UZS) — Shaxsan</option><option>⭐ VIP (300,000 UZS) — Birinchi qator + tushlik</option>
        </select></div>
      <div style={{ marginBottom: '0.5rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Accessibility ehtiyojlari</label>
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {['Imo-ishora', 'Subtitr', 'Wheelchair', 'Tinch xona', 'Hamroh chipta', 'Maxsus ovqat'].map(a => (
            <label key={a} style={{ display: 'flex', gap: '0.25rem', fontSize: '0.75rem', alignItems: 'center' }}><input type="checkbox" /> {a}</label>))}
        </div></div>
      <button className="evt-btn evt-btn-primary" style={{ width: '100%' }} onClick={() => setRegistered(true)}>✅ Ro'yxatdan o'tish</button>
    </div>}
    {tab === 'register' && registered && <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f0fdf4', borderRadius: '16px', border: '2px solid #bbf7d0' }}>
      <div style={{ fontSize: '2.5rem' }}>🎉</div>
      <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#065f46' }}>Ro'yxatdan o'tdingiz!</h3>
      <p style={{ fontSize: '0.82rem', color: '#065f46' }}>Tasdiqlash emailingizga yuborildi. Kalendar qo'shildi.</p>
      <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.3rem' }}>Chipta kodi: <strong>EVT-2026-8472</strong></div>
    </div>}
  </div>);
}
