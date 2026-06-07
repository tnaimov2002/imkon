interface Props { onGoPrograms: () => void; onGoRegistry: () => void; onGoVerify: () => void; }
export function CertificationsLanding({ onGoPrograms, onGoRegistry, onGoVerify }: Props) {
  return (<div>
    <div className="cert-hero" role="banner">
      <div className="cert-hero-badge">🏅 IMKON Sertifikatsiya</div>
      <h1 className="cert-hero-title">Kasbiy kompetensiyani tasdiqlaing 🎖️</h1>
      <p className="cert-hero-sub">IMKON sertifikatlari — O'zbekistonda nogironlik kompetensiyasi bo'yicha standart. Shaxslar, mutaxassislar va tashkilotlar uchun.</p>
      <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button className="cert-btn" onClick={onGoPrograms} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📋 Dasturlar</button>
        <button className="cert-btn" onClick={onGoRegistry} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>🔍 Ro'yxat</button>
      </div>
    </div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '15+', label: 'Dasturlar' },{ num: '500+', label: 'Sertifikatlar' },{ num: '3', label: 'Kategoriyalar' },{ num: '100%', label: 'Xalqaro mos' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#7e22ce' }}>{s.num}</div>
          <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="cert-section">
      <h2 className="cert-section-title">🎯 Sertifikatsiya turlari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
        {[{ emoji: '♿', title: 'PWD shaxslar uchun', desc: "O'z-o'zini himoya, raqamli ko'nikmalar, tadbirkorlik sertifikatlari", count: 5, color: '#10b981' },
          { emoji: '👨‍⚕️', title: 'Mutaxassislar uchun', desc: "Shifokor, o'qituvchi, huquqshunos, tarjimon kompetensiya sertifikati", count: 6, color: '#0ea5e9' },
          { emoji: '🏢', title: 'Tashkilotlar uchun', desc: "Inklyuziv ish beruvchi, accessible joy, tibbiy muassasa sertifikati", count: 5, color: '#f59e0b' },
        ].map(t => (
          <button key={t.title} className="cert-card" onClick={onGoPrograms} style={{ textAlign: 'left' }}>
            <div style={{ height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: t.color, fontSize: '1.8rem' }}>{t.emoji}</div>
            <div style={{ padding: '0.85rem' }}><div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{t.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.3rem' }}>{t.desc}</div>
              <span className="cert-badge cert-badge-purple">{t.count} dastur</span></div>
          </button>))}
      </div>
    </div>
    <div className="cert-section">
      <h2 className="cert-section-title">🛡️ Sertifikatsiya jarayoni</h2>
      {['📝 Ariza berish va hujjatlarni taqdim etish','📚 IMKON Academy kurslarini tugatish','📋 Portfolio va dalillarni topshirish','✍️ Imtihondan muvaffaqiyatli o\'tish','🎤 Panel intervyu (ba\'zi dasturlar)','🏅 Sertifikat berilishi va ro\'yxatga olish','🔄 Yillik yangilanish va davomiy ta\'lim'].map((s, i) => (
          <div key={s} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'white', borderRadius: '12px', padding: '0.65rem', border: '1.5px solid #f3f4f6', marginBottom: '0.3rem' }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--cert-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.72rem', fontWeight: 700, flexShrink: 0 }}>{i+1}</div>
            <span style={{ fontSize: '0.82rem', color: '#374151' }}>{s}</span></div>))}
    </div>
    <div className="cert-section">
      <h2 className="cert-section-title">🌍 Xalqaro muvofiqlik</h2>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {['UN CRPD', 'ADA (AQSh)', 'EAA (Yevropa)', 'ISO 21542', 'WCAG 2.2', "O'zbekiston qonunchiligi"].map(s => (
          <span key={s} className="cert-badge cert-badge-gold">{s}</span>))}
      </div>
    </div>
    <button onClick={onGoVerify} className="cert-btn cert-btn-outline" style={{ width: '100%' }}>📱 Sertifikatni tekshirish (QR kod)</button>
  </div>);
}
