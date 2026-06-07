interface Props { onGoCatalog: () => void; onGoMyCourses: () => void; onGoPaths: () => void; onGoInstructors: () => void; onGoCerts: () => void; onGoLive: () => void; onOpenCourse: (slug: string) => void; }

const FEATURED_COURSES = [
  { slug: 'pwd-rights', emoji: '⚖️', title: "Nogironligi bo'lgan shaxslar huquqlari", cat: "Huquqlar", duration: '8 soat', level: 'Boshlang\'ich', rating: 4.9, students: 2450, free: true, color: 'linear-gradient(135deg, #6366f1, #818cf8)' },
  { slug: 'digital-skills', emoji: '💻', title: "Komputer asoslari — accessibility bilan", cat: "Raqamli", duration: '12 soat', level: 'Boshlang\'ich', rating: 4.8, students: 1890, free: true, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
  { slug: 'business-plan', emoji: '📋', title: "Biznes-reja yozish", cat: "Tadbirkorlik", duration: '6 soat', level: "O'rta", rating: 4.7, students: 980, free: false, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  { slug: 'self-advocacy', emoji: '💪', title: "O'z-o'zini himoya qilish asoslari", cat: "Huquqlar", duration: '5 soat', level: 'Boshlang\'ich', rating: 4.9, students: 3200, free: true, color: 'linear-gradient(135deg, #10b981, #34d399)' },
  { slug: 'mental-resilience', emoji: '🧠', title: "Ruhiy chidamlilikni rivojlantirish", cat: "Ruhiy salomatlik", duration: '7 soat', level: 'Boshlang\'ich', rating: 4.8, students: 1560, free: true, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
  { slug: 'cv-writing', emoji: '📝', title: "CV yozish san'ati (PWD focus)", cat: "Karyera", duration: '4 soat', level: 'Boshlang\'ich', rating: 4.6, students: 2100, free: true, color: 'linear-gradient(135deg, #ec4899, #f472b6)' },
];

export function AcademyLanding({ onGoCatalog, onGoMyCourses, onGoPaths, onGoInstructors, onGoCerts, onGoLive, onOpenCourse }: Props) {
  return (
    <div>
      <div className="acad-hero" role="banner">
        <div className="acad-hero-badge">🎓 IMKON Academy</div>
        <h1 className="acad-hero-title">Bilim — eng kuchli qurol 📚</h1>
        <p className="acad-hero-sub">Nogironligi bo'lgan shaxslar uchun maxsus ishlab chiqilgan kurslar. O'z huquqlaringizni bilin, ko'nikmalar o'rganing, karyera qurin.</p>
        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
          <button className="acad-btn" onClick={onGoCatalog} style={{ background: 'rgba(255,255,255,0.2)', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📚 Kurslar katalogi</button>
          <button className="acad-btn" onClick={onGoMyCourses} style={{ background: 'rgba(255,255,255,0.1)', color: 'white', border: '1.5px solid rgba(255,255,255,0.2)' }}>📖 Mening kurslarim</button>
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
        {[{ num: '60+', label: 'Kurslar' },{ num: '10K+', label: 'Talabalar' },{ num: '30+', label: "O'qituvchilar" },{ num: '10', label: 'Kategoriyalar' },{ num: '4.8', label: 'O\'rtacha baho' }].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#047857' }}>{s.num}</div>
            <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{s.label}</div>
          </div>))}
      </div>

      {/* Quick Nav */}
      <div className="acad-section">
        <h2 className="acad-section-title">🎯 Academy imkoniyatlari</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '0.75rem' }}>
          {[
            { emoji: '📚', title: 'Kurslar katalogi', handler: onGoCatalog, color: 'var(--acad-gradient)' },
            { emoji: '🗺️', title: "O'quv yo'llari", handler: onGoPaths, color: 'linear-gradient(135deg, #6366f1, #818cf8)' },
            { emoji: '🎥', title: 'Jonli efirlar', handler: onGoLive, color: 'linear-gradient(135deg, #ef4444, #f87171)' },
            { emoji: '👨‍🏫', title: "O'qituvchilar", handler: onGoInstructors, color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
            { emoji: '🏆', title: 'Sertifikatlar', handler: onGoCerts, color: 'linear-gradient(135deg, #8b5cf6, #a78bfa)' },
            { emoji: '📖', title: 'Mening kurslarim', handler: onGoMyCourses, color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
          ].map(f => (
            <button key={f.title} className="acad-card" onClick={f.handler} tabIndex={0} aria-label={f.title}>
              <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', background: f.color, fontSize: '1.5rem' }}>{f.emoji}</div>
              <div style={{ padding: '0.6rem', textAlign: 'center' }}><div style={{ fontWeight: 700, fontSize: '0.78rem' }}>{f.title}</div></div>
            </button>))}
        </div>
      </div>

      {/* Featured Courses */}
      <div className="acad-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 className="acad-section-title" style={{ marginBottom: 0 }}>🔥 Mashhur kurslar</h2>
          <button onClick={onGoCatalog} style={{ fontSize: '0.78rem', fontWeight: 600, color: '#059669', background: 'none', border: 'none', cursor: 'pointer' }}>Barchasi →</button>
        </div>
        <div className="acad-grid">
          {FEATURED_COURSES.map(c => (
            <button key={c.slug} className="acad-card" onClick={() => onOpenCourse(c.slug)} tabIndex={0} aria-label={c.title}>
              <div className="acad-card-banner" style={{ background: c.color }}>{c.emoji}</div>
              <div className="acad-card-body">
                <div className="acad-card-meta">
                  <span className="acad-badge acad-badge-green">{c.cat}</span>
                  <span className={`acad-badge ${c.free ? 'acad-badge-free' : 'acad-badge-premium'}`}>{c.free ? '✓ Bepul' : '⭐ Premium'}</span>
                </div>
                <div className="acad-card-title" style={{ marginTop: '0.3rem' }}>{c.title}</div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.3rem', fontSize: '0.72rem', color: '#6b7280' }}>
                  <span>⏱ {c.duration}</span> · <span>📊 {c.level}</span> · <span className="acad-star">★ {c.rating}</span> · <span>👥 {c.students.toLocaleString()}</span>
                </div>
              </div>
            </button>))}
        </div>
      </div>

      {/* Categories */}
      <div className="acad-section">
        <h2 className="acad-section-title">📂 Kategoriyalar</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.5rem' }}>
          {[{ emoji: '⚖️', name: 'Huquqlar va himoya', count: 6 },{ emoji: '💻', name: 'Raqamli ko\'nikmalar', count: 7 },{ emoji: '💼', name: 'Tadbirkorlik', count: 7 },{ emoji: '🧠', name: 'Ruhiy salomatlik', count: 6 },{ emoji: '🏠', name: 'Hayotiy ko\'nikmalar', count: 7 },{ emoji: '👶', name: 'Ota-onalar uchun', count: 6 },{ emoji: '👨‍⚕️', name: 'Mutaxassislar uchun', count: 6 },{ emoji: '📈', name: 'Karyera rivojlanishi', count: 6 },{ emoji: '👨‍👩‍👧', name: 'Oilalar uchun', count: 4 },{ emoji: '♿', name: 'Maxsus kurslar', count: 5 }].map(cat => (
            <div key={cat.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', cursor: 'pointer', textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.15rem' }}>{cat.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.75rem', color: '#111827' }}>{cat.name}</div>
              <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{cat.count} kurs</div>
            </div>))}
        </div>
      </div>
    </div>
  );
}
