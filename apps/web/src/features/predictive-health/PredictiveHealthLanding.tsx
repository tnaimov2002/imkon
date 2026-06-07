interface Props { onGoDashboard: () => void; onGoSymptoms: () => void; onGoMedications: () => void; onGoWearables: () => void; onGoRisk: () => void; onGoAppointments: () => void; }

export function PredictiveHealthLanding({ onGoDashboard, onGoSymptoms, onGoMedications, onGoWearables, onGoRisk, onGoAppointments }: Props) {
  return (
    <div>
      <div className="ph-hero" role="banner">
        <div className="ph-hero-badge">🫀 IMKON AI Predictive Health</div>
        <h1 className="ph-hero-title">AI salomatlik monitoringi 🧬</h1>
        <p className="ph-hero-sub">Sun'iy intellekt yordamida salomatlik holatingizni kuzating, xavflarni oldindan aniqlang va shifokor bilan bog'laning.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="ph-btn ph-btn-primary" onClick={onGoDashboard}>📊 Salomatlik paneli</button>
          <button className="ph-btn ph-btn-outline" onClick={onGoSymptoms} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}>🩺 Simptom tekshiruvi</button>
        </div>
      </div>

      {/* AI Disclaimer */}
      <div style={{ background: '#fff7ed', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #fed7aa', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '1.3rem' }}>⚕️</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#9a3412' }}>Muhim eslatma</div>
          <div style={{ fontSize: '0.75rem', color: '#c2410c' }}>Bu vosita shifokor maslahatini almashtirmaydi. Faqat ma'lumot maqsadida. Jiddiy holatlarda darhol shifokorga murojaat qiling.</div>
        </div>
      </div>

      <div className="ph-section">
        <h2 className="ph-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="ph-grid">
          {[
            { emoji: '📊', title: "Salomatlik paneli", desc: "Barcha hayotiy ko'rsatkichlar bir joyda — yurak urishi, bosim, uyqu", handler: onGoDashboard, badge: 'Dashboard', color: 'var(--ph-gradient)' },
            { emoji: '🩺', title: "AI Simptom tekshiruvi", desc: "Belgilaringizni kiriting — AI ehtimoliy sabablarni tahlil qiladi", handler: onGoSymptoms, badge: 'AI', color: 'linear-gradient(135deg, #f97316, #fb923c)' },
            { emoji: '💊', title: "Dori boshqaruvi", desc: "Dori eslatmalari, dozalar, allergiya tekshiruvi", handler: onGoMedications, badge: 'Eslatma', color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
            { emoji: '⌚', title: "Qurilma sinxronlash", desc: "Smart soat va fitness trekkerlardan ma'lumot olish", handler: onGoWearables, badge: 'IoT', color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '📈', title: "Xavf bahosi", desc: "AI yordamida salomatlik xavf darajasini aniqlash", handler: onGoRisk, badge: 'Predictive', color: 'linear-gradient(135deg, #14b8a6, #2dd4bf)' },
            { emoji: '📅', title: "Shifokor uchrashuvi", desc: "Online yozilish va tibbiy tarix saqlash", handler: onGoAppointments, badge: 'Bron', color: 'linear-gradient(135deg, #6b7280, #9ca3af)' },
          ].map(f => (
            <button key={f.title} className="ph-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="ph-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="ph-card-body">
                <div className="ph-card-title">{f.title}</div>
                <div className="ph-card-desc">{f.desc}</div>
                <span className="ph-badge ph-badge-rose">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick health check */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.75rem' }}>💓 Tezkor salomatlik holati</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.5rem' }}>
          {[
            { emoji: '❤️', label: 'Yurak', value: '72 bpm', status: 'normal' },
            { emoji: '🩸', label: 'Bosim', value: '120/80', status: 'normal' },
            { emoji: '😴', label: 'Uyqu', value: '7.5 soat', status: 'yaxshi' },
            { emoji: '🚶', label: 'Qadamlar', value: '6,240', status: 'yaxshi' },
            { emoji: '🌡️', label: 'Harorat', value: '36.6°C', status: 'normal' },
            { emoji: '💧', label: 'Suv', value: '1.8L', status: 'kam' },
          ].map(v => (
            <div key={v.label} style={{ textAlign: 'center', padding: '0.5rem', borderRadius: '12px', background: v.status === 'kam' ? '#fff7ed' : '#f0fdf4' }}>
              <div style={{ fontSize: '1.2rem' }}>{v.emoji}</div>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', color: '#111827' }}>{v.value}</div>
              <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{v.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
