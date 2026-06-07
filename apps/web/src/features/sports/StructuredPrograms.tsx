/**
 * StructuredPrograms — Multi-week fitness programs
 */
import { ArrowLeft, Users, Clock, BarChart2 } from 'lucide-react';

interface Props { onBack: () => void; }

const PROGRAMS = [
  {
    emoji: '🏃', title: "8-haftalik yangi boshlovchi reabilitatsiyasi",
    desc: "Nogironlik sabab harakatsiz bo'lganlar uchun yumshoq boshlang'ich dastur. Oyoq-qo'l kuchini tiklash va umumiy jismoniy tayyorgarlikni oshirish.",
    weeks: 8, level: 'beginner' as const, enrolled: 234, rating: 4.8,
    goal: "Reabilitatsiya", free: true,
  },
  {
    emoji: '🏅', title: "12-haftalik Paralimpik tayyorgarlik",
    desc: "Paralimpik sport turlari bo'yicha professional darajada tayyorgarlik. Malakali murabbiy nazoratida raqobatli sport.",
    weeks: 12, level: 'advanced' as const, enrolled: 45, rating: 5.0,
    goal: "Raqobatli sport", free: false,
  },
  {
    emoji: '💪', title: "Uyda kuch dasturi — 6 hafta",
    desc: "Uy sharoitida oddiy jihozlar bilan bajaradigan kuch mashqlari. Aravachada harakatlanuvchilar uchun moslashtirilgan.",
    weeks: 6, level: 'beginner' as const, enrolled: 567, rating: 4.7,
    goal: "Kuch oshirish", free: true,
  },
  {
    emoji: '🏊', title: "Suzish asoslari — 10 hafta",
    desc: "Suzishni o'rganish yoki qayta o'rganish dasturi. Har xil nogironlik turlari uchun moslashtirilgan.",
    weeks: 10, level: 'beginner' as const, enrolled: 189, rating: 4.9,
    goal: "Suzish ko'nikmalari", free: true,
  },
  {
    emoji: '🧘', title: "Ruhiy salomatlik uchun harakat — 8 hafta",
    desc: "Yoga, nafas olish mashqlari va meditatsiya orqali ruhiy sog'liqni yaxshilash. Stress va bezovtalikni kamaytirish.",
    weeks: 8, level: 'beginner' as const, enrolled: 412, rating: 4.8,
    goal: "Ruhiy salomatlik", free: true,
  },
  {
    emoji: '🚴', title: "Qo'l velosipedda sayohat — 8 hafta",
    desc: "Qo'l velosiped (handcycle) texnikasi va chilanishni oshirish. Ochiq havoda harakatlanish erkinligi.",
    weeks: 8, level: 'intermediate' as const, enrolled: 78, rating: 4.6,
    goal: "Kardio va mustaqillik", free: false,
  },
  {
    emoji: '🏋️', title: "Kuchli qo'llar — 10 hafta",
    desc: "Aravachada harakatlanuvchilar uchun yuqori tana kuchini oshirish dasturi. Kundalik faoliyatni osonlashtirish.",
    weeks: 10, level: 'intermediate' as const, enrolled: 156, rating: 4.9,
    goal: "Kuch va mustaqillik", free: true,
  },
  {
    emoji: '💃', title: "Raqsda erkinlik — 6 hafta",
    desc: "Moslashtirilgan raqslar orqali jismoniy faollik va ijodiy ifoda. Barcha imkoniyatlar uchun.",
    weeks: 6, level: 'beginner' as const, enrolled: 298, rating: 4.7,
    goal: "Quvnoq harakat", free: true,
  },
];

export function StructuredPrograms({ onBack }: Props) {
  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        📋 Tuzilgan mashq dasturlari
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Professional murabbiylar tomonidan ishlab chiqilgan, bosqichma-bosqich mashq dasturlari
      </p>

      <div className="sp-program-grid">
        {PROGRAMS.map(p => (
          <div key={p.title} className="sp-program-card" tabIndex={0} role="article" aria-label={p.title}>
            <div className="sp-program-banner" style={{ background: p.level === 'advanced' ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : p.level === 'intermediate' ? 'linear-gradient(135deg, #0d9488, #059669)' : 'var(--sp-gradient)' }}>
              <span style={{ fontSize: '2.5rem' }}>{p.emoji}</span>
              <span className="sp-prog-dur">
                <Clock size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {p.weeks} hafta
              </span>
            </div>
            <div className="sp-program-body">
              <div className="sp-program-title">{p.title}</div>
              <div className="sp-program-desc">{p.desc}</div>
              <div className="sp-program-meta">
                <span className={`sp-program-level ${p.level}`}>
                  {p.level === 'beginner' ? 'Boshlang\'ich' : p.level === 'intermediate' ? "O'rta" : 'Yuqori'}
                </span>
                <span className="sp-program-enrollment">
                  <Users size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {p.enrolled} qatnashchi
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: p.free ? '#059669' : '#f59e0b' }}>
                  {p.free ? '✓ Bepul' : '💎 Premium'}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 700 }}>
                  <BarChart2 size={13} /> {p.rating}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
