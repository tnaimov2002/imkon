interface Props { onGoFind: () => void; onGoMyBuddy: () => void; onGoBecome: () => void; onGoCheckIns: () => void; onGoCircles: () => void; }

export function BuddyLanding({ onGoFind, onGoMyBuddy, onGoBecome, onGoCheckIns, onGoCircles }: Props) {
  return (<div>
    <div className="bud-hero" role="banner">
      <div className="bud-hero-badge">🤝 Buddy tizimi</div>
      <h1 className="bud-hero-title">Siz yolg'iz emassiz 💚</h1>
      <p className="bud-hero-sub">Tajribali foydalanuvchilar bilan bog'laning. Birinchi oyda tizimli qo'llab-quvvatlash, keyin — uzoq muddatli do'stlik.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="bud-btn" onClick={onGoFind} style={{ background: 'white', color: '#0f766e' }}>🔍 Buddy topish</button>
        <button className="bud-btn" onClick={onGoBecome} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>🌟 Buddy bo'lish</button>
      </div>
    </div>

    {/* Stats */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '340+', label: 'Aktiv juftliklar' },{ num: '850+', label: 'Tajribali buddylar' },{ num: '92%', label: 'Qoniqish darajasi' },{ num: '4.9', label: "O'rtacha baho" },{ num: '15', label: 'Buddy doiralari' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#0d9488' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>

    {/* How it works */}
    <div className="bud-section"><h2 className="bud-section-title">🎯 Qanday ishlaydi?</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem' }}>
        {[{ step: '1', emoji: '📋', title: "O'zingiz haqida", desc: "Qisqa so'rovnoma to'ldiring" },
          { step: '2', emoji: '🤖', title: 'AI moslashtirish', desc: "3-5 ta mos buddy ko'ring" },
          { step: '3', emoji: '🤝', title: "O'zaro tanlov", desc: "Ikki tomon ham rozi bo'lsin" },
          { step: '4', emoji: '💬', title: 'Birinchi suhbat', desc: "Video/ovoz/matn orqali tanishing" },
          { step: '5', emoji: '📅', title: '4 haftalik dastur', desc: "Tuzilgan qo'llab-quvvatlash" },
          { step: '6', emoji: '💚', title: "Do'stlik", desc: "Uzoq muddatli aloqa" },
        ].map(s => (
          <div key={s.step} className="bud-card" style={{ padding: '0.75rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>{s.emoji}</div>
            <div style={{ fontSize: '0.65rem', color: '#0d9488', fontWeight: 700 }}>Qadam {s.step}</div>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.1rem' }}>{s.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', lineHeight: 1.3 }}>{s.desc}</div></div>))}
      </div>
    </div>

    {/* Active buddy story */}
    <div className="bud-section"><h2 className="bud-section-title">💬 Muvaffaqiyat hikoyalari</h2>
      {[{ name: "Rustam va Sardor", story: "6 oyda Rustam yangi kasbni o'rgandi, Sardor esa murabbiylik tajribasini oshirdi.", emoji: '👥' },
        { name: "Nilufar va Madina", story: "Birinchi oyda platformani o'rganishdi, endi birga onlayn kurs yaratmoqda.", emoji: '👩‍🤝‍👩' },
        { name: "Akbar va Jamshid", story: "Ko'zi ojiz ikkala buddy sport orqali do'st bo'lishdi va paraolimpiyaga tayyorlanmoqda.", emoji: '🏅' },
      ].map(s => (
        <div key={s.name} className="bud-checkin">
          <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span>
          <div><div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.name}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280', lineHeight: 1.4 }}>{s.story}</div></div>
        </div>))}
    </div>

    {/* Quick nav */}
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
      {[{ emoji: '🔍', title: 'Buddy topish', handler: onGoFind },
        { emoji: '👤', title: 'Mening buddym', handler: onGoMyBuddy },
        { emoji: '📊', title: 'Check-inlar', handler: onGoCheckIns },
        { emoji: '👥', title: 'Buddy doiralari', handler: onGoCircles },
      ].map(n => (
        <button key={n.title} onClick={n.handler} className="bud-btn bud-btn-outline" style={{ fontSize: '0.78rem' }}>{n.emoji} {n.title}</button>))}
    </div>
  </div>);
}
