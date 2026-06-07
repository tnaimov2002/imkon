interface Props { onGoTemplates: () => void; onGoMyForms: () => void; onGoUpload: () => void; onGoCertificates: () => void; onGoSignatures: () => void; onSelectTemplate: (id: string) => void; }

export function DocumentsLanding({ onGoTemplates, onGoMyForms, onGoUpload, onGoCertificates, onGoSignatures, onSelectTemplate }: Props) {
  return (
    <div>
      <div className="doc-hero" role="banner">
        <div className="doc-hero-badge">📄 IMKON AI Hujjat Yordamchisi</div>
        <h1 className="doc-hero-title">Arizalarni AI bilan to'ldiring 🧠</h1>
        <p className="doc-hero-sub">Davlat, tibbiy, huquqiy va boshqa arizalarni mavjud ma'lumotlaringiz asosida avtomatik to'ldiring. Takroriy yozishga son qo'ying.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="doc-btn" onClick={onGoTemplates} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📋 Ariza shablonlari</button>
          <button className="doc-btn" onClick={onGoMyForms} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📁 Mening arizalarim</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[
          { num: '50+', label: 'Ariza shablonlari' },
          { num: '80%+', label: 'Avtomatik to\'ldirish' },
          { num: '10+', label: 'Kategoriyalar' },
          { num: '4', label: 'Tillar' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, color: '#4338ca' }}>{s.num}</div>
            <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Features */}
      <div className="doc-section">
        <h2 className="doc-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="doc-grid">
          {[
            { emoji: '📋', title: 'Ariza shablonlari', desc: '50+ davlat va xususiy ariza shablonlari kutubxonasi', handler: onGoTemplates, badge: '50+', color: 'var(--doc-gradient)' },
            { emoji: '📁', title: 'Mening arizalarim', desc: 'Barcha arizalaringiz tarixi va holati', handler: onGoMyForms, badge: 'Tarix', color: 'linear-gradient(135deg, #059669, #34d399)' },
            { emoji: '📤', title: 'Ariza yuklash', desc: 'O\'z arizangizni yuklang — AI tahlil qiladi', handler: onGoUpload, badge: 'AI', color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '🏅', title: 'Sertifikatlar', desc: 'O\'rganish sertifikatlari va guvohnomalar', handler: onGoCertificates, badge: 'Kutubxona', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
            { emoji: '✍️', title: 'Raqamli imzo', desc: 'E-imzo va raqamli imzo boshqaruvi', handler: onGoSignatures, badge: 'E-imzo', color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
          ].map(f => (
            <button key={f.title} className="doc-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="doc-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="doc-card-body">
                <div className="doc-card-title">{f.title}</div>
                <div className="doc-card-desc">{f.desc}</div>
                <span className="doc-badge doc-badge-indigo">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Popular templates */}
      <div className="doc-section">
        <h3 className="doc-section-title" style={{ fontSize: '0.95rem' }}>🔥 Eng ko'p ishlatiladigan arizalar</h3>
        {[
          { id: 'disability-cert', emoji: '♿', name: 'Nogironlik guruhini tasdiqlash arizasi', agency: 'VITEK', time: '30 kun' },
          { id: 'social-benefit', emoji: '💰', name: 'Ijtimoiy nafaqa arizasi', agency: 'Pensiya fondi', time: '15 kun' },
          { id: 'free-meds', emoji: '💊', name: 'Bepul dori-darmon arizasi', agency: 'Sog\'liqni saqlash vazirligi', time: '10 kun' },
          { id: 'job-app', emoji: '💼', name: 'Ishga qabul arizasi (standart)', agency: 'Ish beruvchi', time: '1 kun' },
        ].map(t => (
          <div key={t.id} className="doc-template" onClick={() => onSelectTemplate(t.id)} tabIndex={0}>
            <div style={{ fontSize: '1.3rem' }}>{t.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{t.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t.agency} · ⏱ {t.time}</div>
            </div>
            <span className="doc-badge doc-badge-indigo">AI to'ldirish</span>
          </div>
        ))}
      </div>
    </div>
  );
}
