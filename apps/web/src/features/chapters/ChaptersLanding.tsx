interface Props { onOpenChapter: () => void; onJoin: () => void; }

export function ChaptersLanding({ onOpenChapter, onJoin }: Props) {
  return (<div>
    <div className="chp-hero" role="banner">
      <div className="chp-hero-badge">🏛️ Mintaqaviy bo'limlar</div>
      <h1 className="chp-hero-title">Mahalliy jamoa kuchi 🗺️</h1>
      <p className="chp-hero-sub">O'zbekiston bo'ylab 14 ta mintaqaviy bo'lim — mahalliy yetakchilar, haftalik uchrashuvlar va hududiy resurslar.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="chp-btn" onClick={onJoin} style={{ background: 'white', color: '#7e22ce' }}>🤝 Qo'shilish</button>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '14', label: "Bo'limlar" },{ num: '2,800+', label: "A'zolar" },{ num: '120+', label: "Yillik tadbirlar" },{ num: '48', label: "Yetakchilar" }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#9333ea' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    <div className="chp-section"><h2 className="chp-section-title">🗺️ Mintaqaviy bo'limlar</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
        {[{ name: 'Toshkent shahri', members: 520, status: 'Faol', events: 8, emoji: '🏙️' },
          { name: 'Toshkent viloyati', members: 180, status: 'Faol', events: 4, emoji: '🌄' },
          { name: 'Samarqand', members: 310, status: 'Faol', events: 6, emoji: '🕌' },
          { name: 'Buxoro', members: 220, status: 'Faol', events: 5, emoji: '🏛️' },
          { name: "Farg'ona vodiysi", members: 380, status: 'Faol', events: 7, emoji: '🏔️' },
          { name: 'Xorazm', members: 150, status: 'Faol', events: 3, emoji: '🏰' },
          { name: 'Navoiy', members: 90, status: 'Yangi', events: 2, emoji: '⛏️' },
          { name: 'Jizzax', members: 85, status: 'Yangi', events: 2, emoji: '🌾' },
          { name: 'Qashqadaryo', members: 120, status: 'Faol', events: 3, emoji: '🌿' },
          { name: 'Surxondaryo', members: 95, status: 'Yangi', events: 2, emoji: '☀️' },
          { name: 'Sirdaryo', members: 70, status: 'Boshlang\'ich', events: 1, emoji: '🌊' },
          { name: "Qoraqalpog'iston", members: 110, status: 'Faol', events: 3, emoji: '🐫' },
        ].map(c => (
          <div key={c.name} className="chp-card" onClick={onOpenChapter}>
            <div style={{ height: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--chp-gradient)', fontSize: '1.3rem' }}>{c.emoji}</div>
            <div style={{ padding: '0.65rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.05rem' }}>{c.name}</div>
              <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>👥 {c.members} · 📅 {c.events} tadbir/oy</div>
              <span style={{ fontSize: '0.58rem', fontWeight: 600, padding: '0.1rem 0.3rem', borderRadius: '4px', background: c.status === 'Faol' ? '#d1fae5' : c.status === 'Yangi' ? '#fef3c7' : '#dbeafe', color: c.status === 'Faol' ? '#065f46' : c.status === 'Yangi' ? '#92400e' : '#1d4ed8' }}>{c.status}</span>
            </div>
          </div>))}
      </div>
    </div>

    <div className="chp-section"><h2 className="chp-section-title">🏆 Yetakchilik tuzilmasi</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.5rem' }}>
        {['👑 Mintaqaviy direktor', '📅 Tadbirlar koordinatori', '📢 Kommunikatsiya boshlig\'i', '⚖️ Advocacy koordinatori', '🤝 A\'zolik koordinatori', '💰 Moliya koordinatori', '🙋 Volontyor koordinatori'].map(r => (
          <div key={r} style={{ background: '#faf5ff', padding: '0.5rem 0.6rem', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 600, color: '#7e22ce', border: '1px solid #e9d5ff' }}>{r}</div>))}
      </div>
    </div>
  </div>);
}
