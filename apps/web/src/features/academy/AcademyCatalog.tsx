import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
interface Props { onBack: () => void; onOpenCourse: (slug: string) => void; }

const ALL_COURSES = [
  { slug: 'pwd-rights', emoji: '⚖️', title: "PWD huquqlari", cat: "Huquqlar", dur: '8s', lvl: 'Boshlang\'ich', r: 4.9, s: 2450, free: true, color: '#6366f1' },
  { slug: 'self-advocacy', emoji: '💪', title: "O'z-o'zini himoya", cat: "Huquqlar", dur: '5s', lvl: 'Boshlang\'ich', r: 4.9, s: 3200, free: true, color: '#10b981' },
  { slug: 'anti-discrimination', emoji: '🛡️', title: "Diskriminatsiyaga qarshi", cat: "Huquqlar", dur: '6s', lvl: "O'rta", r: 4.7, s: 890, free: true, color: '#8b5cf6' },
  { slug: 'legal-help', emoji: '📜', title: "Qonuniy yordam olish", cat: "Huquqlar", dur: '4s', lvl: 'Boshlang\'ich', r: 4.6, s: 1200, free: true, color: '#0ea5e9' },
  { slug: 'digital-skills', emoji: '💻', title: "Komputer asoslari", cat: "Raqamli", dur: '12s', lvl: 'Boshlang\'ich', r: 4.8, s: 1890, free: true, color: '#0ea5e9' },
  { slug: 'internet-safety', emoji: '🔒', title: "Internet xavfsizligi", cat: "Raqamli", dur: '3s', lvl: 'Boshlang\'ich', r: 4.5, s: 1450, free: true, color: '#ef4444' },
  { slug: 'social-media', emoji: '📱', title: "Ijtimoiy tarmoqlar", cat: "Raqamli", dur: '5s', lvl: 'Boshlang\'ich', r: 4.4, s: 2100, free: true, color: '#f59e0b' },
  { slug: 'screen-reader', emoji: '🖥️', title: "Screen reader bilan kompyuter", cat: "Raqamli", dur: '8s', lvl: 'Boshlang\'ich', r: 4.9, s: 670, free: true, color: '#334155' },
  { slug: 'business-idea', emoji: '💡', title: "Biznes g'oyasini topish", cat: "Tadbirkorlik", dur: '4s', lvl: 'Boshlang\'ich', r: 4.7, s: 1100, free: true, color: '#f59e0b' },
  { slug: 'business-plan', emoji: '📋', title: "Biznes-reja yozish", cat: "Tadbirkorlik", dur: '6s', lvl: "O'rta", r: 4.7, s: 980, free: false, color: '#f59e0b' },
  { slug: 'finance-literacy', emoji: '💰', title: "Moliyaviy savodxonlik", cat: "Tadbirkorlik", dur: '5s', lvl: 'Boshlang\'ich', r: 4.8, s: 1350, free: true, color: '#10b981' },
  { slug: 'online-shop', emoji: '🛒', title: "Onlayn do'kon ochish", cat: "Tadbirkorlik", dur: '7s', lvl: "O'rta", r: 4.6, s: 760, free: false, color: '#8b5cf6' },
  { slug: 'mental-resilience', emoji: '🧠', title: "Ruhiy chidamlilik", cat: "Ruhiy salomatlik", dur: '7s', lvl: 'Boshlang\'ich', r: 4.8, s: 1560, free: true, color: '#8b5cf6' },
  { slug: 'self-worth', emoji: '🌟', title: "O'zingizni qadrlash", cat: "Ruhiy salomatlik", dur: '5s', lvl: 'Boshlang\'ich', r: 4.9, s: 2300, free: true, color: '#f59e0b' },
  { slug: 'stress-management', emoji: '🧘', title: "Stress boshqaruvi", cat: "Hayotiy", dur: '4s', lvl: 'Boshlang\'ich', r: 4.7, s: 1800, free: true, color: '#10b981' },
  { slug: 'daily-meditation', emoji: '🕉️', title: "Kundalik meditatsiya", cat: "Ruhiy salomatlik", dur: '3s', lvl: 'Boshlang\'ich', r: 4.8, s: 2600, free: true, color: '#6366f1' },
  { slug: 'financial-independence', emoji: '🏦', title: "Moliyaviy mustaqillik", cat: "Hayotiy", dur: '6s', lvl: "O'rta", r: 4.6, s: 890, free: true, color: '#10b981' },
  { slug: 'cv-writing', emoji: '📝', title: "CV yozish san'ati", cat: "Karyera", dur: '4s', lvl: 'Boshlang\'ich', r: 4.6, s: 2100, free: true, color: '#ec4899' },
  { slug: 'interview-prep', emoji: '🎤', title: "Intervyuga tayyorlanish", cat: "Karyera", dur: '5s', lvl: "O'rta", r: 4.7, s: 1450, free: true, color: '#ef4444' },
  { slug: 'salary-negotiation', emoji: '💵', title: "Maosh muzokara", cat: "Karyera", dur: '3s', lvl: 'Yuqori', r: 4.5, s: 560, free: false, color: '#f59e0b' },
  { slug: 'autism', emoji: '🧩', title: "Autizm bilan yashash", cat: "Ota-onalar", dur: '8s', lvl: 'Boshlang\'ich', r: 4.9, s: 1200, free: true, color: '#3b82f6' },
  { slug: 'down-syndrome', emoji: '🌈', title: "Down sindromi parvarish", cat: "Ota-onalar", dur: '7s', lvl: 'Boshlang\'ich', r: 4.8, s: 890, free: true, color: '#ec4899' },
  { slug: 'pwd-doctor', emoji: '👨‍⚕️', title: "Shifokorlar uchun: PWD kompetensiya", cat: "Mutaxassislar", dur: '10s', lvl: "O'rta", r: 4.7, s: 340, free: false, color: '#0ea5e9' },
  { slug: 'inclusive-classroom', emoji: '🏫', title: "O'qituvchilar: Inklyuziv sinf", cat: "Mutaxassislar", dur: '8s', lvl: "O'rta", r: 4.8, s: 670, free: false, color: '#10b981' },
  { slug: 'inclusive-hiring', emoji: '🤝', title: "Ish beruvchilar: Inklyuziv yollash", cat: "Mutaxassislar", dur: '6s', lvl: "O'rta", r: 4.6, s: 450, free: false, color: '#f59e0b' },
  { slug: 'adaptive-cooking', emoji: '🍳', title: "Moslashgan ovqat tayyorlash", cat: "Hayotiy", dur: '5s', lvl: 'Boshlang\'ich', r: 4.5, s: 780, free: true, color: '#ef4444' },
  { slug: 'family-support', emoji: '👨‍👩‍👧', title: "Oila a'zosini qo'llash", cat: "Oilalar", dur: '5s', lvl: 'Boshlang\'ich', r: 4.8, s: 1100, free: true, color: '#ec4899' },
  { slug: 'caregiver-burnout', emoji: '🔥', title: "Caregiver burnout bilan kurash", cat: "Oilalar", dur: '4s', lvl: "O'rta", r: 4.9, s: 890, free: true, color: '#f59e0b' },
  { slug: 'video-creation', emoji: '🎬', title: "Video dars yaratish", cat: "Raqamli", dur: '8s', lvl: "O'rta", r: 4.5, s: 430, free: false, color: '#ef4444' },
  { slug: 'podcast-creation', emoji: '🎙️', title: "Podcast yaratish", cat: "Raqamli", dur: '6s', lvl: "O'rta", r: 4.4, s: 320, free: false, color: '#8b5cf6' },
];

const CATEGORIES = ['Barchasi', 'Huquqlar', 'Raqamli', 'Tadbirkorlik', 'Ruhiy salomatlik', 'Hayotiy', 'Karyera', 'Ota-onalar', 'Oilalar', 'Mutaxassislar'];

export function AcademyCatalog({ onBack, onOpenCourse }: Props) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Barchasi');
  const [freeOnly, setFreeOnly] = useState(false);

  const filtered = ALL_COURSES.filter(c => {
    if (cat !== 'Barchasi' && c.cat !== cat) return false;
    if (freeOnly && !c.free) return false;
    if (search && !c.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>📚 Kurslar katalogi</h1>
    <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>60+ kurs — barchasi accessibility-first</p>
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Kurs qidirish..." style={{ width: '100%', padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} />
      </div>
      <label style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 600, color: '#065f46', cursor: 'pointer' }}>
        <input type="checkbox" checked={freeOnly} onChange={e => setFreeOnly(e.target.checked)} /> Faqat bepul
      </label>
    </div>
    <div style={{ display: 'flex', gap: '0.3rem', overflowX: 'auto', marginBottom: '1rem', paddingBottom: '0.3rem' }}>
      {CATEGORIES.map(c => (
        <button key={c} onClick={() => setCat(c)} className={`acad-tab ${cat === c ? 'acad-tab-active' : ''}`} style={{ padding: '0.3rem 0.6rem', fontSize: '0.72rem', borderRadius: '8px', border: cat === c ? '1.5px solid #10b981' : '1.5px solid #e5e7eb', background: cat === c ? '#ecfdf5' : 'white', borderBottom: 'none' }}>{c}</button>))}
    </div>
    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.75rem' }}>{filtered.length} kurs topildi</div>
    <div className="acad-grid">
      {filtered.map(c => (
        <button key={c.slug} className="acad-card" onClick={() => onOpenCourse(c.slug)} tabIndex={0} aria-label={c.title}>
          <div style={{ height: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: c.color, fontSize: '1.8rem' }}>{c.emoji}</div>
          <div className="acad-card-body">
            <div className="acad-card-meta"><span className="acad-badge acad-badge-green">{c.cat}</span><span className={`acad-badge ${c.free ? 'acad-badge-free' : 'acad-badge-premium'}`}>{c.free ? 'Bepul' : 'Premium'}</span></div>
            <div className="acad-card-title" style={{ marginTop: '0.25rem' }}>{c.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.15rem' }}>⏱ {c.dur} · 📊 {c.lvl} · <span className="acad-star">★ {c.r}</span> · 👥 {c.s.toLocaleString()}</div>
          </div>
        </button>))}
    </div>
  </div>);
}
