import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function InstructorDirectory({ onBack }: Props) {
  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>👨‍🏫 O'qituvchilar</h1>
    <div className="acad-grid">
      {[{ name: 'Abdullayev Bobur', title: 'Huquqshunos', spec: 'PWD huquqlari', courses: 3, students: 4500, rating: 4.9, emoji: '👨‍⚖️' },
        { name: 'Karimova Dilnoza', title: 'IT mutaxassisi', spec: 'Raqamli ko\'nikmalar', courses: 4, students: 3200, rating: 4.8, emoji: '👩‍💻' },
        { name: 'Toshmatov Jasur', title: 'Tadbirkor', spec: 'Biznes va marketing', courses: 3, students: 2100, rating: 4.7, emoji: '👨‍💼' },
        { name: 'Raxmanova Sevara', title: 'Psixolog', spec: 'Ruhiy salomatlik', courses: 5, students: 5800, rating: 4.9, emoji: '👩‍⚕️' },
        { name: 'Umarov Sardor', title: 'Defektolog', spec: 'Ota-onalar uchun', courses: 3, students: 1800, rating: 4.8, emoji: '👨‍🏫' },
        { name: 'Axmedova Nigora', title: 'Karyera maslahatchi', spec: 'Ish va karyera', courses: 4, students: 3500, rating: 4.7, emoji: '👩‍🎓' },
        { name: 'Qodirov Anvar', title: 'Stress coach', spec: 'Hayotiy ko\'nikmalar', courses: 2, students: 1200, rating: 4.6, emoji: '🧘‍♂️' },
        { name: 'Yusupova Madina', title: 'Terapevt', spec: 'Oila terapiyasi', courses: 2, students: 890, rating: 4.8, emoji: '👩‍🔬' },
        { name: 'Mirzayev Otabek', title: 'Web developer', spec: 'Accessibility', courses: 3, students: 780, rating: 4.5, emoji: '👨‍💻' },
      ].map(i => (
        <div key={i.name} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', margin: '0 auto 0.5rem' }}>{i.emoji}</div>
          <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: '0.1rem' }}>{i.name}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.15rem' }}>{i.title}</div>
          <span className="acad-badge acad-badge-green" style={{ marginBottom: '0.3rem' }}>{i.spec}</span>
          <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.3rem' }}>📦 {i.courses} kurs · 👥 {i.students.toLocaleString()} · <span className="acad-star">★ {i.rating}</span></div>
        </div>))}
    </div>
  </div>);
}
