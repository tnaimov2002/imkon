import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const RISK_CATEGORIES = [
  { emoji: '❤️', name: 'Yurak-qon tomir', score: 15, level: 'Past', color: '#10b981', factors: ['Normal bosim', 'Yaxshi cholesterol', 'Faol hayot tarzi'] },
  { emoji: '🧠', name: 'Nevrologik', score: 25, level: "O'rta-past", color: '#f59e0b', factors: ['Stress darajasi yuqori', 'Uyqu yetarli', 'Chekish yo\'q'] },
  { emoji: '💉', name: 'Diabet', score: 35, level: "O'rta", color: '#f97316', factors: ['Vazn me\'yorda', 'Oilaviy tarix', 'Qand normal'] },
  { emoji: '🦴', name: 'Muskuloskelet', score: 20, level: 'Past', color: '#10b981', factors: ['Harakatlanish yaxshi', 'D vitamin yetarli'] },
  { emoji: '🫁', name: 'Nafas olish', score: 10, level: 'Juda past', color: '#10b981', factors: ['Chekish yo\'q', 'Kislorod normal', 'Sport bilan shug\'ullanish'] },
  { emoji: '🧬', name: 'Onkologik', score: 30, level: "O'rta", color: '#f97316', factors: ['Oilaviy tarix mavjud', 'Tekshiruvlar o\'z vaqtida'] },
];

export function HealthRiskScore({ onBack }: Props) {
  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📈 AI Xavf bahosi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>AI yordamida turli kasalliklar xavf darajasi</p>

      <div style={{ background: '#fff7ed', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.72rem', color: '#9a3412', marginBottom: '1.5rem' }}>⚕️ Bu prognozlar faqat umumiy ko'rsatkichlarga asoslangan va aniq tashxis emas</div>

      {/* Overall score */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', textAlign: 'center' }}>
        <div className="ph-score-ring" style={{ background: 'conic-gradient(#f59e0b 0deg, #f59e0b 90deg, #e5e7eb 90deg)', margin: '0 auto 0.75rem' }}>
          <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#f59e0b' }}>22</div>
            <div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>/ 100</div>
          </div>
        </div>
        <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>Umumiy xavf bahosi</div>
        <div style={{ fontSize: '0.82rem', color: '#f59e0b', fontWeight: 600 }}>⚠️ Past-o'rta xavf</div>
        <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.25rem' }}>Asosiy tavsiya: Stressni kamaytiring va doimiy tekshiruvlarni o'tkazing</div>
      </div>

      {/* Category risks */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>🎯 Kategoriyalar bo'yicha</h2>
        {RISK_CATEGORIES.map(r => (
          <div key={r.name} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontSize: '1.5rem' }}>{r.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.name}</div>
                <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                  <span style={{ fontWeight: 800, color: r.color }}>{r.score}%</span>
                  <span className="ph-badge" style={{ background: r.color === '#10b981' ? '#d1fae5' : '#fef3c7', color: r.color === '#10b981' ? '#065f46' : '#92400e', border: 'none' }}>{r.level}</span>
                </div>
              </div>
            </div>
            <div style={{ height: 6, background: '#e5e7eb', borderRadius: 3, overflow: 'hidden', marginBottom: '0.4rem' }}>
              <div style={{ height: '100%', width: `${r.score}%`, background: r.color, borderRadius: 3 }} />
            </div>
            <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap' }}>
              {r.factors.map(f => <span key={f} style={{ fontSize: '0.65rem', color: '#6b7280', background: '#f8fafc', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>{f}</span>)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
