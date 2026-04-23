interface Props { onGoPlans: () => void; onGoBilling: () => void; }
export function PremiumLanding({ onGoPlans, onGoBilling }: Props) {
  return (<div>
    <div className="prem-hero" role="banner">
      <div className="prem-hero-badge">⭐ IMKON Plus</div>
      <h1 className="prem-hero-title">Imkoniyatlaringizni kengaytiring ✨</h1>
      <p className="prem-hero-sub">Asosiy xizmatlar har doim BEPUL. Plus sizga qo'shimcha qulaylik, tezroq javoblar va rivojlangan tahlillar beradi.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="prem-btn" onClick={onGoPlans} style={{ background: 'white', color: '#92400e' }}>⭐ Tariflarni ko'rish</button>
        <button className="prem-btn" onClick={onGoBilling} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>💳 Hisob-kitob</button>
      </div>
    </div>
    {/* Ethical notice */}
    <div style={{ background: '#ecfdf5', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #a7f3d0', marginBottom: '1.5rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
      <span style={{ fontSize: '1.1rem' }}>💚</span>
      <div><div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#065f46' }}>IMKON har doim bepul</div>
        <div style={{ fontSize: '0.75rem', color: '#047857', lineHeight: 1.4 }}>Barcha asosiy xizmatlar — huquqiy yordam, tibbiy xizmat, ta'lim, ish qidirish, jamoaviy qo'llab-quvvatlash — har doim bepul bo'lib qoladi. Plus faqat qo'shimcha qulaylik qo'shadi.</div></div>
    </div>
    <div className="prem-section"><h2 className="prem-section-title">✨ Plus imtiyozlari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '0.75rem' }}>
        {[{ emoji: '🤖', title: 'Cheksiz AI suhbatlar', desc: "Kuniga 10 o'rniga cheksiz" },
          { emoji: '⚡', title: 'Ustuvor javoblar', desc: 'Tezroq qo\'llab-quvvatlash' },
          { emoji: '📊', title: 'Rivojlangan tahlillar', desc: 'Shaxsiy rivojlanish grafiklari' },
          { emoji: '📥', title: 'Oflayn yuklab olish', desc: 'Kurslar va materiallar' },
          { emoji: '👨‍👩‍👧‍👦', title: 'Oila rejasi', desc: '6 kishigacha ulashish' },
          { emoji: '🎭', title: 'AI shaxsiyat', desc: "O'z AI yordamchingiz uslubi" },
          { emoji: '🏥', title: 'Ustuvor navbat', desc: 'Telemedisinada oldin' },
          { emoji: '🆕', title: 'Erta kirish', desc: 'Yangi xususiyatlarga birinchi' },
        ].map(f => (
          <div key={f.title} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6' }}>
            <div style={{ fontSize: '1.3rem', marginBottom: '0.2rem' }}>{f.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.1rem' }}>{f.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{f.desc}</div></div>))}
      </div>
    </div>
    <div className="prem-section"><h2 className="prem-section-title">🆓 Doimo bepul</h2>
      {['Barcha asosiy xizmatlar','Favqulodda yordam va inqirozli resurslar','VITEK tahlili (tibbiy)','Ish qidirish va ariza berish','Ta\'lim kontenti (bepul kurslar)','Jamoaviy qo\'llab-quvvatlash','Accessibility xususiyatlari','Ruhiy salomatlik resurslari'].map(f => (
        <div key={f} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.15rem' }}>✅ {f}</div>))}
    </div>
    <div className="prem-section"><h2 className="prem-section-title">♿ PWD uchun chegirmalar</h2>
      <div style={{ background: '#fffbeb', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #fde68a' }}>
        {['Nogironligi tasdiqlangan — doimiy 50% chegirma','Past daromadli — bepul Plus (ariza bilan)','Talabalar — 30% chegirma','Mintaqaviy moslashuvlar (past daromadli hududlar)'].map(d => (
          <div key={d} style={{ fontSize: '0.78rem', color: '#92400e', marginBottom: '0.15rem' }}>🏷️ {d}</div>))}
      </div>
    </div>
    <button onClick={onGoPlans} className="prem-btn prem-btn-primary" style={{ width: '100%' }}>⭐ 14 kunlik bepul sinov boshlash</button>
  </div>);
}
