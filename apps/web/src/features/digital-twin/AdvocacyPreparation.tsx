import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function AdvocacyPreparation({ onBack }: Props) {
  return (
    <div>
      <button className="twin-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📋 Himoya tayyorgarlik</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Muhim uchrashuvlarga tayyorlaning — nutq, dalillar va strategiya</p>

      {/* Upcoming situations */}
      <div className="twin-section">
        <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>📅 Kelayotgan muhim uchrashuvlar</h2>
        {[
          { emoji: '🏥', title: 'VITEK qayta ko\'rik', date: '2026-05-01', type: 'Tibbiy', urgency: 'Yuqori' },
          { emoji: '💼', title: 'Ish intervyusi - IMKON LLC', date: '2026-05-05', type: 'Ish', urgency: "O'rta" },
          { emoji: '🏫', title: 'Bola IEP uchrashvi', date: '2026-05-10', type: "Ta'lim", urgency: "O'rta" },
        ].map(s => (
          <div key={s.title} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.title}</div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{s.date} · {s.type} · Muhimlik: {s.urgency}</div>
              </div>
            </div>
            <div style={{ background: '#f0fdfa', borderRadius: '10px', padding: '0.6rem', marginBottom: '0.5rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.78rem', color: '#115e59', marginBottom: '0.2rem' }}>🎯 AI tavsiyalari:</div>
              <ul style={{ fontSize: '0.75rem', color: '#0f766e', margin: 0, paddingLeft: '1rem', lineHeight: 1.5 }}>
                <li>Barcha tibbiy hujjatlarni olib keling</li>
                <li>Oxirgi 6 oylik davolanish natijalarini tayyorlang</li>
                <li>Moslashtirishlar ro'yxatini yozing</li>
              </ul>
            </div>
            <div style={{ display: 'flex', gap: '0.3rem' }}>
              <button className="twin-btn twin-btn-primary" style={{ flex: 1, fontSize: '0.75rem' }}>🎭 Mashq qilish</button>
              <button className="twin-btn twin-btn-outline" style={{ flex: 1, fontSize: '0.75rem' }}>📝 Nutq tayyorlash</button>
            </div>
          </div>
        ))}
      </div>

      {/* Talking points template */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>📝 Nutq nuqtalari shabloni</h3>
        {['Maqsadingizni aniq ayting', "Faktlar va dalillarni ko'rsating", "E'tirozlarga javob tayyorlang", "Xotirjamlikni saqlash usullarini mashq qiling", 'Natija va keyingi qadamlarni belgilang'].map((t, i) => (
          <div key={t} style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start', marginBottom: '0.3rem', fontSize: '0.82rem' }}>
            <div style={{ width: 22, height: 22, borderRadius: 6, background: 'var(--twin-gradient)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 800, flexShrink: 0 }}>{i + 1}</div>
            <span>{t}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
