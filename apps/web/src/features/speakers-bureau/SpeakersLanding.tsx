interface Props { onGoDirectory: () => void; onGoApply: () => void; onGoBooking: () => void; onOpenSpeaker: () => void; }

export function SpeakersLanding({ onGoDirectory, onGoApply, onGoBooking, onOpenSpeaker }: Props) {
  return (<div>
    <div className="spk-hero" role="banner">
      <div className="spk-hero-badge">🎤 IMKON Speakers Bureau</div>
      <h1 className="spk-hero-title">Ilhomlantiruvchi ovozlar 🌟</h1>
      <p className="spk-hero-sub">PWD mutaxassislar va motivatsion ma'ruzachilarni tadbirlaringizga taklif qiling. Adolatli to'lov, professional xizmat.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="spk-btn" onClick={onGoDirectory} style={{ background: 'white', color: '#1d4ed8' }}>🔍 Ma'ruzachilar</button>
        <button className="spk-btn" onClick={onGoApply} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📝 Ma'ruzachi bo'lish</button>
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '45+', label: "Ma'ruzachilar" },{ num: '120+', label: 'Tadbirlar' },{ num: '15K+', label: 'Tinglovchilar' },{ num: '4.9', label: "O'rtacha baho" },{ num: '85%', label: "Spiker ulushi" }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#2563eb' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    <div className="spk-section"><h2 className="spk-section-title">🌟 Tanlangan ma'ruzachilar</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
        {[{ name: 'Aziz Raximov', title: 'Motivatsion spiker', tier: '🥇 Renowned', topics: 3, rating: 4.9, emoji: '🎯' },
          { name: 'Nodira Usmonova', title: 'Accessibility ekspert', tier: '🥈 Established', topics: 5, rating: 4.8, emoji: '♿' },
          { name: 'Botir Kamolov', title: 'IT tadbirkor', tier: '🥇 Renowned', topics: 4, rating: 5.0, emoji: '💻' },
          { name: 'Shaxlo Nazarova', title: 'Paraolimpiyachi', tier: '🥈 Established', topics: 2, rating: 4.9, emoji: '🏅' },
        ].map(s => (
          <div key={s.name} className="spk-speaker-card" onClick={onOpenSpeaker}>
            <div className="spk-avatar" style={{ width: 50, height: 50, margin: '0 auto 0.4rem', fontSize: '1.3rem' }}>{s.emoji}</div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.name}</div>
              <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{s.title}</div>
              <div style={{ fontSize: '0.62rem', color: '#2563eb', fontWeight: 600 }}>{s.tier}</div>
              <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>⭐ {s.rating} · {s.topics} mavzu</div>
            </div>
          </div>))}
      </div>
    </div>

    <div className="spk-section"><h2 className="spk-section-title">📂 Kategoriyalar</h2>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['🎯 Motivatsion', '♿ Accessibility', '💼 Biznes', '💻 Texnologiya', '🎨 San\'at', '🏛️ Siyosat', '🎓 Ta\'lim', '⚕️ Sog\'liq', '📰 Media', '🏅 Sport', '⚖️ Huquq', '🔬 Tadqiqot'].map(c => (
          <span key={c} style={{ background: '#eff6ff', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 600, color: '#1d4ed8', border: '1px solid #bfdbfe', cursor: 'pointer' }}>{c}</span>))}
      </div>
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem' }}>
      <button onClick={onGoDirectory} className="spk-btn spk-btn-outline" style={{ fontSize: '0.78rem' }}>🔍 Barcha ma'ruzachilar</button>
      <button onClick={onGoBooking} className="spk-btn spk-btn-outline" style={{ fontSize: '0.78rem' }}>📅 Band qilish</button>
      <button onClick={onGoApply} className="spk-btn spk-btn-outline" style={{ fontSize: '0.78rem' }}>📝 Ariza berish</button>
    </div>
  </div>);
}
