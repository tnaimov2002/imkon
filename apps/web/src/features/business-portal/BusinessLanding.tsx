interface Props { onGoDashboard: () => void; onGoVacancies: () => void; onGoAudit: () => void; onGoTraining: () => void; onGoTax: () => void; onGoCert: () => void; }

export function BusinessLanding({ onGoDashboard, onGoVacancies, onGoAudit, onGoTraining, onGoTax, onGoCert }: Props) {
  return (
    <div>
      <div className="biz-hero" role="banner">
        <div className="biz-hero-badge">🏢 IMKON Business Portal</div>
        <h1 className="biz-hero-title">Inklyuziv ish beruvchi bo'ling 🤝</h1>
        <p className="biz-hero-sub">Nogironligi bo'lgan mutaxassislarni yollang, soliq imtiyozlaridan foydalaning va inklyuziv ish muhitini yarating.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="biz-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📊 Biznes paneli</button>
          <button className="biz-btn" onClick={onGoVacancies} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📋 Vakansiya joylash</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { num: '500+', label: 'Nomzodlar bazasi' },
          { num: '3%', label: 'Qonuniy kvota' },
          { num: '50%', label: 'Soliq imtiyozi' },
          { num: '4', label: 'Sertifikat darajasi' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#b45309' }}>{s.num}</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="biz-section">
        <h2 className="biz-section-title">🎯 Portal imkoniyatlari</h2>
        <div className="biz-grid">
          {[
            { emoji: '📊', title: 'Biznes paneli', desc: "Inklyuzivlik ko'rsatkichlari, vakansiyalar va nomzodlar", handler: onGoDashboard, color: 'var(--biz-gradient)' },
            { emoji: '📋', title: 'Inklyuziv vakansiyalar', desc: "AI yordamida inklyuziv til bilan vakansiya yozing", handler: onGoVacancies, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '🔍', title: "Ish joyi auditi", desc: "Fizik, raqamli va siyosat qulayligini baholang", handler: onGoAudit, color: 'linear-gradient(135deg, #10b981, #34d399)' },
            { emoji: '📚', title: "Xodimlar treningi", desc: "Nogironlik xabardorligi va inklyuziv xizmat ko'rsatish", handler: onGoTraining, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
            { emoji: '💰', title: 'Soliq imtiyozlari', desc: "Nogiron yollash uchun soliq kamaytirish kalkulyatori", handler: onGoTax, color: 'linear-gradient(135deg, #10b981, #059669)' },
            { emoji: '🏅', title: 'Sertifikatsiya', desc: "IMKON inklyuziv ish beruvchi sertifikati — Bronza dan Platinagacha", handler: onGoCert, color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
          ].map(f => (
            <button key={f.title} className="biz-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="biz-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="biz-card-body">
                <div className="biz-card-title">{f.title}</div>
                <div className="biz-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Pricing preview */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>💳 Tariflar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.5rem' }}>
          {[
            { name: 'Bepul', price: '0', features: '3 vakansiya' },
            { name: 'Standart', price: '$100/oy', features: 'Cheksiz + AI' },
            { name: 'Premium', price: '$500/oy', features: 'Audit + Trening' },
            { name: 'Enterprise', price: 'Maxsus', features: 'For katta korxona' },
          ].map(p => (
            <div key={p.name} style={{ background: '#fffbeb', borderRadius: '12px', padding: '0.75rem', textAlign: 'center', border: '1.5px solid #fde68a' }}>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#92400e' }}>{p.name}</div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#b45309', margin: '0.2rem 0' }}>{p.price}</div>
              <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{p.features}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
