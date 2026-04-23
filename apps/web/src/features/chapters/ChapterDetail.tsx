import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onJoin: () => void; }

export function ChapterDetail({ onBack, onJoin }: Props) {
  return (<div><button className="chp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <div style={{ background: 'var(--chp-gradient-hero)', borderRadius: '18px', padding: '1.5rem', color: 'white', marginBottom: '1rem' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>🏙️</div>
      <h1 style={{ fontSize: '1.4rem', fontWeight: 800 }}>IMKON Toshkent shahri</h1>
      <div style={{ fontSize: '0.85rem', opacity: 0.9 }}>👥 520 a'zo · 📅 Har hafta uchrashuv · 🏆 Eng katta bo'lim</div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1rem' }}>
      {[{ num: '520', label: "A'zolar" },{ num: '15', label: 'Yetakchilar' },{ num: '8', label: 'Tadbir/oy' },{ num: '4.9', label: 'Baho' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#9333ea' }}>{s.num}</div>
          <div style={{ fontSize: '0.58rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    <div className="chp-section"><h2 className="chp-section-title" style={{ fontSize: '0.95rem' }}>👑 Yetakchilik jamoasi</h2>
      {[{ name: 'Akbar Mirzo', role: 'Mintaqaviy direktor', since: '2025' },
        { name: 'Nilufar Azimova', role: 'Tadbirlar koordinatori', since: '2025' },
        { name: 'Sardor Ismoilov', role: 'Advocacy koordinatori', since: '2026' },
      ].map(l => (
        <div key={l.name} style={{ background: 'white', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid #f3f4f6', marginBottom: '0.3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{l.name}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{l.role} · {l.since} dan</div></div>
        </div>))}
    </div>

    <div className="chp-section"><h2 className="chp-section-title" style={{ fontSize: '0.95rem' }}>📅 Yaqinlashayotgan tadbirlar</h2>
      {[{ title: 'Haftalik uchrashuv', date: '2026-04-26 19:00', format: 'Virtual' },
        { title: 'Toshkent accessibility yurishi', date: '2026-05-03 10:00', format: 'Shaxsan' },
        { title: "Hokimiyat bilan uchrashuv", date: '2026-05-10 14:00', format: 'Shaxsan' },
      ].map(e => (
        <div key={e.title} style={{ background: 'white', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid #f3f4f6', marginBottom: '0.3rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{e.title}</div>
          <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>📅 {e.date} · {e.format}</div></div>))}
    </div>

    <div className="chp-section"><h2 className="chp-section-title" style={{ fontSize: '0.95rem' }}>🏥 Mahalliy resurslar</h2>
      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
        {['🏥 Accessible klinikalar (12)', '🍜 Accessible restoranlar (8)', '♿ Transport xizmatlari (5)', '🎓 Ta\'lim muassasalari (15)', '🏛️ Hukumat idoralari', '🆘 Favqulodda raqamlar'].map(r => (
          <span key={r} style={{ background: '#faf5ff', padding: '0.3rem 0.5rem', borderRadius: '8px', fontSize: '0.7rem', fontWeight: 600, color: '#7e22ce', border: '1px solid #e9d5ff' }}>{r}</span>))}
      </div>
    </div>

    <button className="chp-btn chp-btn-primary" onClick={onJoin} style={{ width: '100%' }}>🤝 Bu bo'limga qo'shilish</button>
  </div>);
}
