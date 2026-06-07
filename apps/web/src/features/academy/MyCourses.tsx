import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onOpenCourse: (slug: string) => void; }
export function MyCourses({ onBack, onOpenCourse }: Props) {
  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📖 Mening kurslarim</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
      {[{ num: '3', label: 'Faol kurslar', color: '#047857' },{ num: '1', label: 'Tugatilgan', color: '#10b981' },{ num: '12', label: 'Soat o\'tilgan', color: '#0ea5e9' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>📚 Davom etilayotgan kurslar</h2>
      {[{ emoji: '⚖️', title: "PWD huquqlari", progress: 22, lastAccessed: "Bugun" },
        { emoji: '💻', title: "Komputer asoslari", progress: 65, lastAccessed: "Kecha" },
        { emoji: '🧠', title: "Ruhiy chidamlilik", progress: 10, lastAccessed: "3 kun oldin" },
      ].map(c => (
        <button key={c.title} onClick={() => onOpenCourse('pwd-rights')} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', width: '100%', background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', cursor: 'pointer', textAlign: 'left' }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{c.emoji}</div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{c.title}</div>
            <div className="acad-progress" style={{ marginTop: '0.2rem', marginBottom: '0.15rem' }}><div className="acad-progress-bar" style={{ width: `${c.progress}%` }} /></div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>{c.progress}% · Oxirgi: {c.lastAccessed}</div></div>
          <span style={{ fontWeight: 700, fontSize: '0.82rem', color: '#059669' }}>▶</span></button>))}
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>✅ Tugatilgan kurslar</h2>
      <div style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #a7f3d0', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>💪</div>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>O'z-o'zini himoya qilish</div><div style={{ fontSize: '0.68rem', color: '#059669' }}>✅ Tugatilgan · 🏆 Sertifikat olindi</div></div>
        <span style={{ fontSize: '0.78rem', color: '#f59e0b' }}>★ 5.0</span></div>
    </div>
  </div>);
}
