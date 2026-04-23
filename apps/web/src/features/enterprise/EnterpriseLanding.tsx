interface Props { onGoDashboard: () => void; onGoWhiteLabel: () => void; onGoCompliance: () => void; onGoAPI: () => void; }
export function EnterpriseLanding({ onGoDashboard, onGoWhiteLabel, onGoCompliance, onGoAPI }: Props) {
  return (<div>
    <div className="ent-hero" role="banner">
      <div className="ent-hero-badge">🏛️ IMKON Enterprise</div>
      <h1 className="ent-hero-title">Korxona darajasida inklyuzivlik 🏢</h1>
      <p className="ent-hero-sub">IMKON platformasini o'z brending bilan ulashing. Hukumat, universitetlar va yirik korxonalar uchun white-label yechim.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="ent-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📊 Enterprise paneli</button>
        <button className="ent-btn" onClick={onGoWhiteLabel} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>🎨 White-label</button></div></div>
    <div className="ent-section"><h2 className="ent-section-title">🎯 Enterprise imkoniyatlari</h2>
      <div className="ent-grid">
        {[{ emoji: '📊', title: 'Enterprise paneli', desc: "Foydalanuvchilar, modullar va tahlillar boshqaruvi", handler: onGoDashboard, color: 'var(--ent-gradient)' },
          { emoji: '🎨', title: 'White-label sozlash', desc: "Brending, domain, logo va rang sxemasini sozlang", handler: onGoWhiteLabel, color: 'linear-gradient(135deg, #6366f1, #818cf8)' },
          { emoji: '📋', title: "Muvofiqlik hisoboti", desc: "Qonuniy qulaylik talablariga muvofiqlik kuzatuvi", handler: onGoCompliance, color: 'linear-gradient(135deg, #10b981, #34d399)' },
          { emoji: '🔌', title: 'API boshqaruvi', desc: "REST API kalitlari, rate limiting va webhook'lar", handler: onGoAPI, color: 'linear-gradient(135deg, #f97316, #fb923c)' },
        ].map(f => (
          <button key={f.title} className="ent-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
            <div className="ent-card-banner" style={{ background: f.color }}>{f.emoji}</div>
            <div className="ent-card-body"><div className="ent-card-title">{f.title}</div><div className="ent-card-desc">{f.desc}</div></div></button>))}</div></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ name: '🏛️ Hukumat', desc: 'Davlat muassasalari uchun', price: "Maxsus narxlash" },
        { name: '🎓 Universitetlar', desc: "Ta'lim muassasalari", price: '$2,000/oy' },
        { name: '🏢 Korxona', desc: '1000+ xodim', price: '$5,000/oy' }
      ].map(p => (
        <div key={p.name} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', marginBottom: '0.1rem' }}>{p.name.split(' ')[0]}</div>
          <div style={{ fontWeight: 800, fontSize: '0.85rem', marginBottom: '0.1rem' }}>{p.name.split(' ').slice(1).join(' ')}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.2rem' }}>{p.desc}</div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#334155' }}>{p.price}</div></div>))}
    </div>
  </div>);
}
