interface Props { onGoCreate: () => void; onGoDashboard: () => void; onGoPractice: () => void; onGoAdvocacy: () => void; onGoFamily: () => void; }

export function TwinLanding({ onGoCreate, onGoDashboard, onGoPractice, onGoAdvocacy, onGoFamily }: Props) {
  return (
    <div>
      <div className="twin-hero" role="banner">
        <div className="twin-hero-badge">🪞 IMKON Raqamli Dublyor</div>
        <h1 className="twin-hero-title">AI bilan o'zingizni tushunib, mashq qiling 🧠</h1>
        <p className="twin-hero-sub">Raqamli dublyoringiz — muhim suhbatlarga tayyorlanish, ko'nikmalarni mashq qilish va oila bilan muloqotni yaxshilash uchun.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="twin-btn" onClick={onGoCreate} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>🪞 Dublyor yaratish</button>
          <button className="twin-btn" onClick={onGoDashboard} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📊 Dublyor paneli</button>
        </div>
      </div>

      {/* Privacy */}
      <div style={{ background: '#f0fdfa', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #99f6e4', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <span style={{ fontSize: '1.3rem' }}>🔒</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#115e59' }}>Bu siz uchun — faqat siz uchun</div>
          <div style={{ fontSize: '0.75rem', color: '#0f766e' }}>Dublyor ma'lumotlariga faqat siz kirishingiz mumkin. Uchinchi shaxslar hech qachon ko'rmaydi. Istalgan vaqtda o'chirishingiz mumkin.</div>
        </div>
      </div>

      <div className="twin-section">
        <h2 className="twin-section-title">🎯 Asosiy imkoniyatlar</h2>
        <div className="twin-grid">
          {[
            { emoji: '🪞', title: 'Dublyor yaratish', desc: "Shaxsiy ma'lumotlar asosida AI dublyoringizni shakllantiring", handler: onGoCreate, color: 'var(--twin-gradient)' },
            { emoji: '📊', title: 'Dublyor paneli', desc: "Sizning dublyoringiz nimalarni bilishi haqida umumiy ko'rinish", handler: onGoDashboard, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
            { emoji: '🎭', title: 'Stsenariy mashqi', desc: "Intervyu, shifokor, sud va boshqa senariylarni mashq qiling", handler: onGoPractice, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
            { emoji: '📋', title: 'Himoya tayyorgarlik', desc: "Muhim uchrashuvlarga tayyorlanish — nutq, dalillar, strategiya", handler: onGoAdvocacy, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
            { emoji: '👨‍👩‍👧', title: 'Oilaviy tushunish', desc: "Oilangiz sizni yaxshiroq tushunishi uchun dublyordan foydalansin", handler: onGoFamily, color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
          ].map(f => (
            <button key={f.title} className="twin-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div className="twin-card-banner" style={{ background: f.color }}>{f.emoji}</div>
              <div className="twin-card-body">
                <div className="twin-card-title">{f.title}</div>
                <div className="twin-card-desc">{f.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* What this is NOT */}
      <div style={{ background: '#fff7ed', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #fed7aa' }}>
        <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#9a3412', marginBottom: '0.3rem' }}>⚠️ Bu nima EMAS</div>
        <div style={{ fontSize: '0.75rem', color: '#c2410c', lineHeight: 1.5 }}>
          • Haqiqiy insonni almashtiruvchi emas<br />
          • Kuzatuv vositasi emas<br />
          • Sizning roziligisiz qaror qabul qilmaydi<br />
          • Faqat tayyorlanish va o'z-o'zini tushunish vositasi
        </div>
      </div>
    </div>
  );
}
