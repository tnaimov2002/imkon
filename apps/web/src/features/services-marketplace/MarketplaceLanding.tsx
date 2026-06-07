interface Props { onGoBrowse: () => void; onGoProvider: () => void; onGoMyServices: () => void; onGoOrders: () => void; onOpenService: () => void; }
export function MarketplaceLanding({ onGoBrowse, onGoProvider, onGoMyServices, onGoOrders, onOpenService }: Props) {
  return (<div>
    <div className="mkt-hero" role="banner">
      <div className="mkt-hero-badge">🛒 IMKON Xizmatlar Bozori</div>
      <h1 className="mkt-hero-title">Ko'nikmalaringizdan daromad oling 💰</h1>
      <p className="mkt-hero-sub">PWDlar tomonidan taqdim etiladigan professional xizmatlar bozori. Adolatli komissiya, escrow himoyasi, va jamoaviy qo'llab-quvvatlash.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="mkt-btn" onClick={onGoBrowse} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>🔍 Xizmatlarni ko'rish</button>
        <button className="mkt-btn" onClick={onGoProvider} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>🚀 Xizmat ko'rsatuvchi bo'lish</button>
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '200+', label: 'Xizmatlar' },{ num: '80+', label: 'Provayderlar' },{ num: '8%', label: 'Komissiya' },{ num: '4.8', label: 'O\'rtacha baho' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#15803d' }}>{s.num}</div>
          <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="mkt-section"><h2 className="mkt-section-title">📂 Xizmat kategoriyalari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem' }}>
        {[{ emoji: '💻', name: 'Raqamli xizmatlar', count: 35 },{ emoji: '✍️', name: 'Yozish va tarjima', count: 20 },{ emoji: '💼', name: 'Konsalting', count: 15 },{ emoji: '🎓', name: "Ta'lim va trening", count: 18 },{ emoji: '🎨', name: 'Ijodiy hunarmandchilik', count: 25 },{ emoji: '📊', name: 'Professional xizmatlar', count: 12 },{ emoji: '🧘', name: 'Shaxsiy xizmatlar', count: 10 },{ emoji: '🏺', name: "An'anaviy hunarmandchilik", count: 15 }].map(c => (
          <div key={c.name} onClick={onGoBrowse} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center', cursor: 'pointer' }}>
            <div style={{ fontSize: '1.3rem', marginBottom: '0.15rem' }}>{c.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: '0.75rem' }}>{c.name}</div>
            <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{c.count} xizmat</div></div>))}
      </div>
    </div>
    <div className="mkt-section"><h2 className="mkt-section-title">⭐ Eng yaxshi xizmatlar</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
        {[{ emoji: '🎨', title: 'Logo dizayn', provider: 'Kamola D.', price: '150,000', rating: 4.9, orders: 87, delivery: '3 kun' },
          { emoji: '🌐', title: 'Web sayt yaratish', provider: 'Sardor M.', price: '500,000', rating: 4.8, orders: 45, delivery: '7 kun' },
          { emoji: '📝', title: "Tarjima UZ↔RU↔EN", provider: 'Nilufar K.', price: '50,000', rating: 4.9, orders: 120, delivery: '1 kun' },
          { emoji: '♿', title: 'Accessibility audit', provider: 'Otabek M.', price: '800,000', rating: 4.7, orders: 22, delivery: '5 kun' },
          { emoji: '🏺', title: "An'anaviy kulolchilik", provider: 'Rahim A.', price: '200,000', rating: 5.0, orders: 34, delivery: '10 kun' },
          { emoji: '🎤', title: 'Voice-over professional', provider: 'Jamila S.', price: '100,000', rating: 4.8, orders: 65, delivery: '2 kun' },
        ].map(s => (
          <button key={s.title} className="mkt-card" onClick={onOpenService} style={{ textAlign: 'left' }}>
            <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--mkt-gradient)', fontSize: '1.5rem' }}>{s.emoji}</div>
            <div style={{ padding: '0.75rem' }}><div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '0.1rem' }}>{s.title}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.3rem' }}>👤 {s.provider}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#15803d' }}>{s.price} UZS</span>
                <span style={{ fontSize: '0.62rem', color: '#6b7280' }}>★ {s.rating} · 📦 {s.orders} · ⏱ {s.delivery}</span></div></div>
          </button>))}
      </div>
    </div>
    <div className="mkt-section"><h2 className="mkt-section-title">💲 Adolatli komissiya</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
        {[{ level: 'Yangi', rate: '8%', orders: '0-9' },{ level: 'Ko\'tarilayotgan', rate: '7%', orders: '10-49' },{ level: 'Top', rate: '6%', orders: '50-199' },{ level: 'Elita', rate: '5%', orders: '200+' }].map(l => (
          <div key={l.level} style={{ background: 'white', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#15803d' }}>{l.rate}</div>
            <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{l.level}</div>
            <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{l.orders} buyurtma</div></div>))}
      </div>
    </div>
  </div>);
}
