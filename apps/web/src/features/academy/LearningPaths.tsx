import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function LearningPaths({ onBack }: Props) {
  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🗺️ O'quv yo'llari</h1>
    <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Maqsadli kurslar ketma-ketligi — tanlang va o'qishni boshlang</p>
    {[{ emoji: '💼', name: "Yangi boshlovchi ish izlovchi", courses: 5, hours: 28, students: 1200, desc: "CV yozishdan to maosh muzokarasigacha — ish topish uchun barcha ko'nikmalar", color: '#0ea5e9' },
      { emoji: '🏢', name: "Yosh tadbirkor", courses: 7, hours: 40, students: 650, desc: "G'oyadan biznesgacha — PWD tadbirkorlik yo'li", color: '#f59e0b' },
      { emoji: '👶', name: "Ota-onam PWD bola uchun", courses: 4, hours: 24, students: 890, desc: "Tashxisdan to maktabgacha — ota-onalar uchun qo'llanma", color: '#ec4899' },
      { emoji: '🏥', name: "Ish beruvchi — inclusive workplace", courses: 6, hours: 32, students: 340, desc: "Inklyuziv ish muhitini qanday yaratish mumkin", color: '#10b981' },
      { emoji: '👨‍⚕️', name: "Tibbiyot xodimi — PWD kompetensiya", courses: 5, hours: 35, students: 220, desc: "Shifokolar va hamshiralar uchun nogironlik kompetensiyasi", color: '#6366f1' },
      { emoji: '⚖️', name: "PWD huquq himoyachisi", courses: 4, hours: 22, students: 450, desc: "Huquqlaringizni biling va boshqalarga yordam bering", color: '#8b5cf6' },
      { emoji: '💻', name: "Raqamli savodxonlik", courses: 5, hours: 30, students: 1800, desc: "Komputer asoslaridan to podcast yaratishgacha", color: '#334155' },
      { emoji: '🧘', name: "Ruhiy barqarorlik", courses: 4, hours: 20, students: 1500, desc: "Stress, xavotir va depressiya bilan ishlash ko'nikmalari", color: '#ef4444' },
      { emoji: '🎨', name: "Ijodiy PWD", courses: 3, hours: 18, students: 280, desc: "Video, podcast va raqamli san'at yaratish", color: '#f97316' },
      { emoji: '👨‍👩‍👧', name: "Oila yordam beruvchi", courses: 4, hours: 18, students: 670, desc: "Oila a'zolariga qo'llab-quvvatlash ko'nikmalari", color: '#14b8a6' },
    ].map(p => (
      <div key={p.name} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.75rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div style={{ width: 50, height: 50, borderRadius: 14, background: p.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{p.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 800, fontSize: '0.95rem', marginBottom: '0.1rem' }}>{p.name}</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.3rem', lineHeight: 1.3 }}>{p.desc}</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.68rem', color: '#6b7280' }}>
            <span>📦 {p.courses} kurs</span> · <span>⏱ {p.hours} soat</span> · <span>👥 {p.students.toLocaleString()}</span>
          </div>
        </div>
        <button className="acad-btn acad-btn-primary" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem', whiteSpace: 'nowrap' }}>Boshlash</button>
      </div>))}
  </div>);
}
