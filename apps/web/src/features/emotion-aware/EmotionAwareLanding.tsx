interface Props { onGoDashboard: () => void; onGoSettings: () => void; onGoSetup: () => void; onGoHistory: () => void; }

export function EmotionAwareLanding({ onGoDashboard, onGoSettings, onGoSetup, onGoHistory }: Props) {
  return (
    <div>
      <div className="emo-hero" role="banner">
        <div className="emo-hero-badge">🧠 IMKON Emotion-Aware Interface</div>
        <h1 className="emo-hero-title">Hissiy intellekt interfeys 💜</h1>
        <p className="emo-hero-sub">Interfeys sizning holatlingizga moslashadi — charchagan bo'lsangiz soddaroq, ruhingiz ko'tarinki bo'lsa — faolroq. Maxfiylik birinchi.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="emo-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📊 Holat paneli</button>
          <button className="emo-btn" onClick={onGoSetup} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>⚙️ Sozlash</button>
        </div>
      </div>

      {/* Privacy notice */}
      <div style={{ background: '#f5f3ff', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #ddd6fe', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '1.3rem' }}>🔒</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#5b21b6' }}>Maxfiylik birinchi</div>
          <div style={{ fontSize: '0.75rem', color: '#7c3aed' }}>Bu xizmat faqat sizning roziligingiz bilan ishlaydi. Hech qanday video yoki ovoz saqlanmaydi. Istalgan vaqtda o'chirib qo'yishingiz mumkin.</div>
        </div>
      </div>

      <div className="emo-section">
        <h2 className="emo-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="emo-grid">
          {[
            { emoji: '📊', title: 'Holat paneli', desc: "Hozirgi va so'nggi 24 soatlik hissiy holat", handler: onGoDashboard, color: 'var(--emo-gradient)' },
            { emoji: '⚙️', title: "Sozlamalar", desc: "Aniqlash manbalari, moslashuv turlari, ma'lumot saqlash", handler: onGoSettings, color: 'linear-gradient(135deg, #475569, #94a3b8)' },
            { emoji: '🧪', title: 'Birinchi sozlash', desc: 'Ruxsat berish, kalibrlash va boshlash', handler: onGoSetup, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '📜', title: 'Moslashuv tarixi', desc: "Qanday moslashuvlar qo'llanilgani", handler: onGoHistory, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
          ].map(f => (
            <button key={f.title} className="emo-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="emo-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="emo-card-body">
                <div className="emo-card-title">{f.title}</div>
                <div className="emo-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>🔄 Qanday ishlaydi?</h3>
        {[
          { step: '1', title: 'Signal yig\'ish', desc: 'Xatti-harakatlar, matn, vaqt naqshlaridan signallar yig\'iladi' },
          { step: '2', title: 'AI tahlil', desc: 'AI signallarni tahlil qilib hissiy holatni aniqlaydi' },
          { step: '3', title: 'Interfeys moslashtirish', desc: 'UI soddalashadi, matn kattalashadi, ranglar yumshoqlashadi' },
          { step: '4', title: "Sizning nazorat", desc: "Har bir moslashuvni tasdiqlash yoki bekor qilish" },
        ].map(s => (
          <div key={s.step} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', marginBottom: '0.6rem' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--emo-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800, flexShrink: 0 }}>{s.step}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{s.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
