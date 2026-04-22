import { Scan, Navigation, Volume2, MapPin, AlertTriangle, Building2 } from 'lucide-react';

interface Props {
  onGoCamera: () => void; onGoIndoor: () => void; onGoRoutes: () => void;
  onGoBuildings: () => void; onGoObstacles: () => void; onGoAudio: () => void;
}

export function ARNavigationLanding({ onGoCamera, onGoIndoor, onGoRoutes, onGoBuildings, onGoObstacles, onGoAudio }: Props) {
  return (
    <div>
      <div className="ar-hero" role="banner">
        <div className="ar-hero-badge">📡 IMKON AR-yordamchi</div>
        <h1 className="ar-hero-title">Kengaytirilgan haqiqat navigatsiyasi 🔮</h1>
        <p className="ar-hero-sub">AR texnologiyasi yordamida bino ichida va tashqarisida navigatsiya. Nogironligi bor shaxslar uchun maxsus optimallashtirilgan yo'llar.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="ar-btn ar-btn-neon" onClick={onGoCamera}><Scan size={16} /> AR Kamerani ochish</button>
          <button className="ar-btn ar-btn-outline" onClick={onGoAudio} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}><Volume2 size={16} /> Ovozli navigatsiya</button>
        </div>
      </div>

      {/* AR Tech Banner */}
      <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e293b)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem', color: 'white', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '2rem' }}>🧪</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.15rem' }}>Eksperimental texnologiya</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>Bu modul WebXR va AR texnologiyalaridan foydalanadi. Ba'zi qurilmalarda to'liq ishlamasligi mumkin.</div>
        </div>
        <span className="ar-badge ar-badge-neon">Beta</span>
      </div>

      {/* Feature Grid */}
      <div className="ar-section">
        <h2 className="ar-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="ar-grid">
          {[
            { emoji: '📸', title: "AR kamera ko'rinishi", desc: "Kamerangiz orqali real vaqtda yo'nalish ko'rsatkichlari", handler: onGoCamera, badge: 'WebXR', color: 'linear-gradient(135deg, #0e7490, #22d3ee)' },
            { emoji: '🏢', title: "Bino ichidagi navigatsiya", desc: "Qavatlar bo'yicha batafsil xarita va yo'nalishlar", handler: onGoIndoor, badge: 'Indoor', color: 'linear-gradient(135deg, #3b82f6, #818cf8)' },
            { emoji: '♿', title: "Qulay yo'llar", desc: "Aravachalar, ko'r va eshitishi zaif shaxslar uchun", handler: onGoRoutes, badge: 'A11y', color: 'linear-gradient(135deg, #10b981, #34d399)' },
            { emoji: '🏗️', title: "Binolar katalogi", desc: "Qulaylik baholangan binolarning batafsil katalogi", handler: onGoBuildings, badge: '50+ bino', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
            { emoji: '⚠️', title: "To'siq xabarlash", desc: "Yo'ldagi to'siqlarni xabarlash va ogohlantirishlar", handler: onGoObstacles, badge: 'Crowdsource', color: 'linear-gradient(135deg, #ef4444, #f87171)' },
            { emoji: '🔊', title: "Ovozli navigatsiya", desc: "Ko'rish qobiliyati cheklangan uchun ovozli yo'naltirish", handler: onGoAudio, badge: 'Audio', color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
          ].map(f => (
            <button key={f.title} className="ar-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="ar-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="ar-card-body">
                <div className="ar-card-title">{f.title}</div>
                <div className="ar-card-desc">{f.desc}</div>
                <span className="ar-badge ar-badge-cyan">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="ar-section">
        <h2 className="ar-section-title">🔄 Qanday ishlaydi?</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            { step: '1', title: "Manzilni tanlang", desc: "Bino yoki joyni tanlang", emoji: '📍' },
            { step: '2', title: "Kamerani oching", desc: "AR yoki audio navigatsiyani tanlang", emoji: '📱' },
            { step: '3', title: "Yo'lni ko'ring", desc: "Real vaqtda yo'nalish ko'rsatkichlari", emoji: '🧭' },
            { step: '4', title: "Yetib boring", desc: "Xavfsiz va qulay yo'l bilan", emoji: '✅' },
          ].map(s => (
            <div key={s.step} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--ar-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '0.9rem', margin: '0 auto 0.5rem' }}>{s.step}</div>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>{s.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#111827' }}>{s.title}</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Accessibility Features */}
      <div style={{ background: '#ecfeff', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #a5f3fc' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0e7490', marginBottom: '0.5rem' }}>♿ Maxsus imkoniyatlar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.5rem' }}>
          {[
            "♿ Aravachalar uchun yo'llar",
            "👁️ Ovozli navigatsiya",
            "🦻 Tebranishli bildirish",
            "🧠 Oddiy interfeyz",
            "🌙 Yuqori kontrast rejimi",
            "📏 Kenglik/balandlik filtri",
          ].map(f => (
            <div key={f} style={{ fontSize: '0.78rem', color: '#155e75', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>✓ {f}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
