import { Camera, BookOpen, MessageSquare, GraduationCap, ArrowRightLeft, Info } from 'lucide-react';

interface Props {
  onGoLive: () => void; onGoDict: () => void; onGoTextToSign: () => void;
  onGoLearn: () => void; onGoChat: () => void; onGoAbout: () => void;
}

export function USLTranslatorLanding({ onGoLive, onGoDict, onGoTextToSign, onGoLearn, onGoChat, onGoAbout }: Props) {
  return (
    <div>
      <div className="usl-hero" role="banner">
        <div className="usl-hero-badge">🤟 IMKON Imo-Ishora Tili Tarjimoni</div>
        <h1 className="usl-hero-title">O'zbek imo-ishora tilini AI tarjimoni 🧠</h1>
        <p className="usl-hero-sub">Sun'iy intellekt yordamida imo-ishora tilini matn va ovozga, matn va ovozni imo-ishora tiliga real vaqtda tarjima qiling.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="usl-btn" onClick={onGoLive} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}><Camera size={16} /> Jonli tarjima</button>
          <button className="usl-btn" onClick={onGoDict} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}><BookOpen size={16} /> Ishoralar lug'ati</button>
        </div>
      </div>

      {/* AI Banner */}
      <div style={{ background: 'linear-gradient(135deg, #064e3b, #047857)', borderRadius: '16px', padding: '1.25rem', marginBottom: '1.5rem', color: 'white', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div style={{ fontSize: '2rem' }}>🧪</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.15rem' }}>AI asosidagi tarjima texnologiyasi</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>MediaPipe Hands + TensorFlow.js yordamida qo'l harakatlari tanib olinadi. Hozircha beta holatda.</div>
        </div>
        <span className="usl-badge usl-badge-green" style={{ background: 'rgba(52,211,153,0.2)', border: '1px solid rgba(52,211,153,0.4)', color: 'white' }}>Beta</span>
      </div>

      {/* Features */}
      <div className="usl-section">
        <h2 className="usl-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="usl-grid">
          {[
            { emoji: '📹', title: "Jonli tarjima", desc: "Kamera orqali imo-ishora → matn/ovoz tarjimasi", handler: onGoLive, badge: 'Real-time', color: 'var(--usl-gradient)' },
            { emoji: '📖', title: "Ishoralar lug'ati", desc: "500+ ishoraning batafsil ko'rsatmalari va animatsiyalari", handler: onGoDict, badge: '500+ ishora', color: 'linear-gradient(135deg, #059669, #34d399)' },
            { emoji: '✍️', title: "Matn → Ishora", desc: "Matn yoki ovozni imo-ishora tiliga aylantirish", handler: onGoTextToSign, badge: 'AI', color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '🎓', title: "O'rganish rejimi", desc: "Bosqichma-bosqich imo-ishora tilini o'rganing", handler: onGoLearn, badge: '20+ dars', color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
            { emoji: '💬', title: "Ikki tomonlama suhbat", desc: "Kar va eshituvchi shaxslar o'rtasida muloqot", handler: onGoChat, badge: 'Suhbat', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
            { emoji: 'ℹ️', title: "UzISL haqida", desc: "O'zbek imo-ishora tili tarixi va madaniyati", handler: onGoAbout, badge: 'Ma\'lumot', color: 'linear-gradient(135deg, #6b7280, #9ca3af)' },
          ].map(f => (
            <button key={f.title} className="usl-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="usl-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="usl-card-body">
                <div className="usl-card-title">{f.title}</div>
                <div className="usl-card-desc">{f.desc}</div>
                <span className="usl-badge usl-badge-green">{f.badge}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
        {[
          { num: '500+', label: 'Ishoralar' },
          { num: '95%', label: 'Aniqlik' },
          { num: '<1s', label: 'Tarjima tezligi' },
          { num: '20+', label: 'Darslar' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#047857' }}>{s.num}</div>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
