import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function LiveEvents({ onBack }: Props) {
  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🎥 Jonli efirlar va vebinarlar</h1>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>🔴 Bugungi efirlar</h2>
      <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '2px solid #ef4444', position: 'relative' }}>
        <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', alignItems: 'center', gap: '0.3rem' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite' }} /><span style={{ fontSize: '0.68rem', fontWeight: 600, color: '#ef4444' }}>JONLI</span></div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: 50, height: 50, borderRadius: 14, background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>🎤</div>
          <div><div style={{ fontWeight: 800, fontSize: '0.95rem' }}>AMA: PWD huquqlari bo'yicha savol-javob</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>👨‍⚖️ Abdullayev Bobur · 🕐 14:00-15:00</div>
            <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>📺 156 tomoshabin · 💬 Subtitrlar · 🤟 Imo-ishora</div></div>
        </div>
        <button className="acad-btn acad-btn-primary" style={{ marginTop: '0.75rem', width: '100%' }}>🔴 Efirga qo'shilish</button>
      </div>
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>📅 Kelgusi efirlar</h2>
      {[{ emoji: '🧠', title: "Stress boshqaruvi — amaliy seminar", speaker: 'Raxmanova Sevara', date: '25 aprel, 16:00', seats: '50/100', type: 'Seminar' },
        { emoji: '💼', title: "Panel: PWD tadbirkorlar tajribasi", speaker: '4 tadbirkor', date: '28 aprel, 14:00', seats: 'Cheksiz', type: 'Panel' },
        { emoji: '📋', title: "Vebinar: IEP tayyorlash", speaker: 'Umarov Sardor', date: '1 may, 10:00', seats: '30/50', type: 'Vebinar' },
        { emoji: '🤝', title: "Ish beruvchilar uchun: Inklyuziv intervyu", speaker: 'Axmedova Nigora', date: '5 may, 15:00', seats: '25/40', type: 'Workshop' },
        { emoji: '🎨', title: "PWD san'atkorlar shoukeysi", speaker: '6 san\'atkor', date: '10 may, 18:00', seats: 'Cheksiz', type: 'Tadbir' },
      ].map(e => (
        <div key={e.title} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#ecfdf5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{e.emoji}</div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{e.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{e.speaker} · {e.date}</div>
            <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.2rem' }}><span className="acad-badge acad-badge-blue">{e.type}</span><span className="acad-badge acad-badge-green">💺 {e.seats}</span></div></div>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>Ro'yxat</button>
        </div>))}
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>📼 O'tilgan efirlar (yozuvlar)</h2>
      {[{ emoji: '⚖️', title: "PWD huquqlari: so'nggi o'zgarishlar", views: 450, date: '15 aprel' },
        { emoji: '💰', title: "Moliyaviy savodxonlik asoslari", views: 320, date: '10 aprel' },
      ].map(r => (
        <div key={r.title} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1rem' }}>{r.emoji}</span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{r.title}</div><div style={{ fontSize: '0.68rem', color: '#6b7280' }}>👁 {r.views} · {r.date}</div></div>
          <button style={{ fontSize: '0.72rem', fontWeight: 600, color: '#059669', background: 'none', border: 'none', cursor: 'pointer' }}>▶ Ko'rish</button>
        </div>))}
    </div>
  </div>);
}
