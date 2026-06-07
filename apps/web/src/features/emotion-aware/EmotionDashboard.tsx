import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const STATES = [
  { emoji: '😌', name: 'Tinch', probability: 45, color: '#10b981' },
  { emoji: '🎯', name: 'Diqqatli', probability: 30, color: '#0ea5e9' },
  { emoji: '😊', name: 'Ijobiy', probability: 15, color: '#f59e0b' },
  { emoji: '😴', name: 'Charchagan', probability: 7, color: '#8b5cf6' },
  { emoji: '😰', name: 'Xavotirli', probability: 3, color: '#f43f5e' },
];

const TIMELINE = [
  { time: '09:00', state: '🎯', label: 'Diqqatli', h: 70, color: '#0ea5e9' },
  { time: '10:00', state: '😌', label: 'Tinch', h: 50, color: '#10b981' },
  { time: '11:00', state: '🎯', label: 'Diqqatli', h: 75, color: '#0ea5e9' },
  { time: '12:00', state: '😊', label: 'Ijobiy', h: 60, color: '#f59e0b' },
  { time: '13:00', state: '😌', label: 'Tinch', h: 45, color: '#10b981' },
  { time: '14:00', state: '😴', label: 'Charchagan', h: 30, color: '#8b5cf6' },
  { time: '15:00', state: '😌', label: 'Tinch', h: 55, color: '#10b981' },
  { time: '16:00', state: '🎯', label: 'Diqqatli', h: 65, color: '#0ea5e9' },
];

const ADAPTATIONS_TODAY = [
  { time: '14:15', type: "Matn kattalashtirildi", reason: 'Charchagan holat aniqlandi', accepted: true },
  { time: '14:20', type: 'Ranglar yumshatildi', reason: "Ko'z charchoq signali", accepted: true },
  { time: '14:30', type: "Dam olish taklifi ko'rsatildi", reason: '4+ soat uzluksiz ish', accepted: false },
];

export function EmotionDashboard({ onBack }: Props) {
  return (
    <div>
      <button className="emo-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📊 Hissiy holat paneli</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Hozirgi holat va bugungi tarix</p>

      {/* Current state */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #ddd6fe', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ fontSize: '2.5rem' }}>😌</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827' }}>Hozirgi holat: Tinch</div>
            <div style={{ fontSize: '0.78rem', color: '#10b981', fontWeight: 600 }}>✅ Barqaror holat</div>
            <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>Oxirgi yangilash: 30 soniya oldin</div>
          </div>
          <div className="emo-state-dot" style={{ background: '#10b981', marginLeft: 'auto' }} />
        </div>

        <h3 style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.5rem' }}>Holat ehtimolliklari</h3>
        {STATES.map(s => (
          <div key={s.name} style={{ marginBottom: '0.4rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.1rem' }}>
              <span>{s.emoji} {s.name}</span>
              <span style={{ fontWeight: 700, color: s.color }}>{s.probability}%</span>
            </div>
            <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${s.probability}%`, background: s.color, borderRadius: 2 }} />
            </div>
          </div>
        ))}
      </div>

      {/* Timeline */}
      <div className="emo-section">
        <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>📈 Bugungi holat oqimi</h2>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
          <div className="emo-timeline">
            {TIMELINE.map((t, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '0.15rem' }}>
                <div style={{ fontSize: '0.8rem' }}>{t.state}</div>
                <div className="emo-timeline-bar" style={{ height: `${t.h}%`, background: t.color, width: '100%' }} />
                <div style={{ fontSize: '0.5rem', color: '#9ca3af' }}>{t.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Today's adaptations */}
      <div className="emo-section">
        <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>🔄 Bugungi moslashuvlar</h2>
        {ADAPTATIONS_TODAY.map((a, i) => (
          <div key={i} style={{ background: a.accepted ? '#f0fdf4' : '#fef3c7', borderRadius: '12px', padding: '0.6rem 0.85rem', marginBottom: '0.3rem', display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.82rem' }}>
            <span>{a.accepted ? '✅' : '❌'}</span>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600 }}>{a.type}</span>
              <span style={{ color: '#9ca3af', marginLeft: '0.3rem' }}>· {a.reason}</span>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{a.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
