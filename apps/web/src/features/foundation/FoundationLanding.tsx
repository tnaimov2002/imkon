interface Props { onGoPrograms: () => void; onGoDonate: () => void; onGoImpact: () => void; onGoPartners: () => void; }
export function FoundationLanding({ onGoPrograms, onGoDonate, onGoImpact, onGoPartners }: Props) {
  return (<div>
    <div className="fnd-hero" role="banner">
      <div className="fnd-hero-badge">🏛️ IMKON Fondi</div>
      <h1 className="fnd-hero-title">Har bir inson imkoniyatga loyiq 💝</h1>
      <p className="fnd-hero-sub">IMKON Fondi — nogironligi bo'lgan shaxslarning hayotini o'zgartiruvchi grantlar, stipendiyalar va jamoaviy dasturlar.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="fnd-btn" onClick={onGoDonate} style={{ background: 'white', color: '#9d174d' }}>💝 Xayriya qilish</button>
        <button className="fnd-btn" onClick={onGoPrograms} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📋 Dasturlar</button>
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '₿ 2.3B', label: 'Jamlangan mablag\'' },{ num: '1,200+', label: 'Benefitsiarlar' },{ num: '7', label: 'Dasturlar' },{ num: '15', label: 'Hamkorlar' },{ num: '92%', label: 'Dasturlarga' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#be185d' }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="fnd-section"><h2 className="fnd-section-title">🎯 Fond dasturlari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.75rem' }}>
        {[{ emoji: '🎓', title: 'Stipendiyalar', desc: 'Oliy ta\'lim uchun to\'liq/qisman stipendiyalar' },
          { emoji: '♿', title: 'Accessibility grantlar', desc: 'Kichik bizneslar va maktablar uchun' },
          { emoji: '🆘', title: 'Favqulodda fond', desc: 'Tibbiy, uy-joy va asbob-uskunalar uchun' },
          { emoji: '🔬', title: 'Tadqiqot grantlari', desc: 'Nogironlik tadqiqotlarini moliyalashtirish' },
          { emoji: '🌟', title: 'Yetakchilik dasturi', desc: 'PWD liderlari uchun 6-12 oylik fellowship' },
          { emoji: '🎨', title: 'Ijodkor grantlari', desc: 'San\'atkor va ijodkorlar uchun moliyalashtirish' },
          { emoji: '💻', title: 'Texnologiya kirischi', desc: 'Assistiv texnologiya va kompyuterlar uchun' },
        ].map(p => (
          <div key={p.title} className="fnd-card" style={{ cursor: 'pointer' }} onClick={onGoPrograms}>
            <div style={{ height: 55, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--fnd-gradient)', fontSize: '1.4rem' }}>{p.emoji}</div>
            <div style={{ padding: '0.65rem' }}><div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.1rem' }}>{p.title}</div>
              <div style={{ fontSize: '0.68rem', color: '#6b7280', lineHeight: 1.3 }}>{p.desc}</div></div></div>))}
      </div>
    </div>
    <div className="fnd-section"><h2 className="fnd-section-title">🌍 Xalqaro hamkorlar</h2>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['🇺🇳 UNDP', '🇺🇳 UNICEF', '🇺🇸 USAID', '🇪🇺 EU', '🏦 World Bank', '🇰🇷 KOICA', '🇯🇵 JICA', '🏛️ ADB'].map(p => (
          <span key={p} style={{ background: '#fdf2f8', padding: '0.3rem 0.6rem', borderRadius: '8px', fontSize: '0.72rem', fontWeight: 600, color: '#9d174d', border: '1px solid #fbcfe8' }}>{p}</span>))}
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '0.5rem' }}>
      {[{ emoji: '📊', title: "Ta'sir ko'rsatkichlari", handler: onGoImpact },
        { emoji: '🤝', title: 'Korporativ hamkorlik', handler: onGoPartners },
        { emoji: '💝', title: 'Xayriya qilish', handler: onGoDonate },
        { emoji: '📋', title: "Grant arizasi", handler: onGoPrograms },
      ].map(n => (
        <button key={n.title} onClick={n.handler} className="fnd-btn fnd-btn-outline" style={{ fontSize: '0.78rem' }}>{n.emoji} {n.title}</button>))}
    </div>
  </div>);
}
