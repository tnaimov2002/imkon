interface Props { onGoDirectory: () => void; onGoTravel: () => void; }

export function InternationalLanding({ onGoDirectory, onGoTravel }: Props) {
  return (<div>
    <div className="intl-hero" role="banner">
      <div className="intl-hero-badge">🌍 Xalqaro hamkorlik</div>
      <h1 className="intl-hero-title">Chegarasiz imkoniyatlar 🤝</h1>
      <p className="intl-hero-sub">Dunyo bo'ylab accessibility platformalari bilan hamkorlik — tajriba almashish, sayohat yordami, birgalikda tadqiqot.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="intl-btn" onClick={onGoDirectory} style={{ background: 'white', color: '#047857' }}>🗺️ Hamkorlar</button>
        <button className="intl-btn" onClick={onGoTravel} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>✈️ Sayohat yordami</button>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '12', label: "Hamkor platformalar" },{ num: '8', label: 'Mamlakatlar' },{ num: '5', label: "Birgalikdagi loyihalar" },{ num: '3', label: "MoU imzolangan" }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#059669' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    <div className="intl-section"><h2 className="intl-section-title">🗺️ Hamkorlik xaritasi</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
        {[{ flag: '🇰🇿', country: 'Qozog\'iston', platform: 'AccessKZ', status: 'Faol', type: 'Texnologiya + Foydalanuvchi' },
          { flag: '🇹🇷', country: 'Turkiya', platform: 'ErisimTR', status: 'Faol', type: 'Bilim almashish' },
          { flag: '🇰🇷', country: 'Janubiy Koreya', platform: 'AccessKorea', status: 'Faol', type: 'Texnologiya' },
          { flag: '🇦🇪', country: 'BAA', platform: 'AccessUAE', status: 'Muzokara', type: 'Biznes' },
          { flag: '🇩🇪', country: 'Germaniya', platform: 'InklusionDE', status: 'Faol', type: 'Siyosat + Tadqiqot' },
          { flag: '🇬🇧', country: 'Buyuk Britaniya', platform: 'DisabilityRightsUK', status: 'MoU imzolangan', type: 'Advocacy' },
          { flag: '🇯🇵', country: 'Yaponiya', platform: 'AccessJP', status: 'Muzokara', type: 'Texnologiya' },
          { flag: '🇮🇳', country: 'Hindiston', platform: 'EqualIndia', status: 'Faol', type: 'Bilim + Foydalanuvchi' },
        ].map(p => (
          <div key={p.country} className="intl-card" style={{ cursor: 'pointer' }} onClick={onGoDirectory}>
            <div style={{ padding: '0.75rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: '0.1rem' }}>{p.flag}</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{p.country}</div>
              <div style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 600 }}>{p.platform}</div>
              <div style={{ fontSize: '0.62rem', color: '#6b7280', marginBottom: '0.15rem' }}>{p.type}</div>
              <span style={{ fontSize: '0.55rem', fontWeight: 600, padding: '0.1rem 0.3rem', borderRadius: '4px', background: p.status === 'Faol' ? '#d1fae5' : p.status === 'MoU imzolangan' ? '#dbeafe' : '#fef3c7', color: p.status === 'Faol' ? '#065f46' : p.status === 'MoU imzolangan' ? '#1d4ed8' : '#92400e' }}>{p.status}</span>
            </div>
          </div>))}
      </div>
    </div>

    <div className="intl-section"><h2 className="intl-section-title">🤝 Hamkorlik turlari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.5rem' }}>
        {[{ emoji: '📚', title: 'Bilim almashish', desc: 'Tajriba, tadqiqot, kontentni almashish' },
          { emoji: '👥', title: "Foydalanuvchi almashish", desc: 'Sayohatda mahalliy resurslardan foydalanish' },
          { emoji: '💻', title: 'Texnologiya', desc: "Open source va API almashish" },
          { emoji: '💼', title: 'Biznes', desc: "O'zaro xizmatlar va sertifikatsiya" },
          { emoji: '📢', title: 'Advocacy', desc: "BMT, xalqaro tashkilotlarga birgalikda murojaat" },
        ].map(t => (
          <div key={t.title} className="intl-card" style={{ padding: '0.75rem' }}>
            <div style={{ fontSize: '1.3rem', marginBottom: '0.15rem' }}>{t.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{t.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', lineHeight: 1.3 }}>{t.desc}</div></div>))}
      </div>
    </div>

    <div className="intl-section"><h2 className="intl-section-title">🏆 Birgalikdagi loyihalar</h2>
      {[{ title: "Markaziy Osiyo Accessibility Tadqiqoti", partners: '🇰🇿🇰🇬🇹🇯', status: 'Jarayonda', year: '2025-2026' },
        { title: 'Global PWD Summit 2026 (Virtual)', partners: '🇬🇧🇩🇪🇰🇷🇯🇵🇮🇳', status: 'Rejalashtirish', year: '2026' },
        { title: 'Assistiv Texnologiya Open Source Loyiha', partners: '🇰🇷🇯🇵🇩🇪', status: 'Faol', year: '2025-2027' },
      ].map(p => (
        <div key={p.title} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.title}</div>
            <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.35rem', borderRadius: '5px', background: '#d1fae5', color: '#065f46' }}>{p.status}</span></div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{p.partners} · {p.year}</div></div>))}
    </div>
  </div>);
}
