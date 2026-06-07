import { useState } from 'react';
import { ArrowLeft, CheckCircle, Lock } from 'lucide-react';

interface Props { onBack: () => void; }

const LEVELS = [
  { emoji: '🌱', name: "Boshlang'ich", lessons: [
    { title: "Alifbo ishoralari", desc: "29 ta harfning ishoralari", signs: 29, duration: '30 daq', unlocked: true },
    { title: "Raqamlar 0-20", desc: "Asosiy raqam ishoralari", signs: 20, duration: '20 daq', unlocked: true },
    { title: "Salomlashish", desc: "Kundalik salomlashish ishoralari", signs: 15, duration: '25 daq', unlocked: true },
    { title: "Oila a'zolari", desc: "Oila a'zolari ishoralari", signs: 12, duration: '20 daq', unlocked: true },
    { title: "Raqamlar 20-100", desc: "Katta raqamlar", signs: 15, duration: '15 daq', unlocked: false },
  ]},
  { emoji: '🌿', name: "O'rta", lessons: [
    { title: "Kundalik so'zlar", desc: "Eng ko'p ishlatiladigan so'zlar", signs: 30, duration: '35 daq', unlocked: false },
    { title: "Savol berish", desc: "Kim? Nima? Qachon? Qayerda?", signs: 15, duration: '25 daq', unlocked: false },
    { title: "Ovqat va ichimlik", desc: "Oshxona ishoralari", signs: 25, duration: '30 daq', unlocked: false },
    { title: "Transport va yo'nalish", desc: "Yo'l-yo'riq ishoralari", signs: 15, duration: '20 daq', unlocked: false },
    { title: "Hissiyotlar", desc: "Hislarni ifodalash", signs: 16, duration: '25 daq', unlocked: false },
  ]},
  { emoji: '🌳', name: "Yuqori", lessons: [
    { title: "Gap tuzish", desc: "Oddiy gaplar tuzish", signs: 20, duration: '40 daq', unlocked: false },
    { title: "Suhbat yuritish", desc: "To'liq suhbat amaliyoti", signs: 25, duration: '45 daq', unlocked: false },
    { title: "Professional so'zlar", desc: "Ish va ta'limda", signs: 20, duration: '30 daq', unlocked: false },
    { title: "Tibbiy terminlar", desc: "Shifoxona va poliklinikada", signs: 18, duration: '25 daq', unlocked: false },
    { title: "Huquqiy terminlar", desc: "Huquqiy muassasalarda", signs: 14, duration: '20 daq', unlocked: false },
  ]},
];

export function LearningMode({ onBack }: Props) {
  const [selectedLevel, setSelectedLevel] = useState(0);

  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🎓 O'rganish rejimi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Bosqichma-bosqich imo-ishora tilini o'rganing</p>

      {/* Progress */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--usl-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 800, fontSize: '1.1rem' }}>3<span style={{ fontSize: '0.6rem', fontWeight: 400 }}>/15</span></div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>Sizning progressingiz</div>
          <div style={{ height: 6, background: '#e5e7eb', borderRadius: 3, marginTop: '0.3rem', overflow: 'hidden' }}><div style={{ height: '100%', width: '20%', background: 'var(--usl-gradient)', borderRadius: 3 }} /></div>
          <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '0.15rem' }}>3 dars tugatildi · 64 ishora o'rganildi</div>
        </div>
      </div>

      {/* Level tabs */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.25rem' }}>
        {LEVELS.map((l, i) => (
          <button key={l.name} className={`usl-btn ${selectedLevel === i ? 'usl-btn-primary' : 'usl-btn-outline'}`} onClick={() => setSelectedLevel(i)} style={{ flex: 1, fontSize: '0.78rem' }}>{l.emoji} {l.name}</button>
        ))}
      </div>

      {/* Lessons */}
      {LEVELS[selectedLevel]?.lessons.map((lesson, i) => (
        <div key={lesson.title} style={{ background: lesson.unlocked ? 'white' : '#f9fafb', borderRadius: '14px', padding: '1rem', border: `1.5px solid ${lesson.unlocked ? '#f3f4f6' : '#e5e7eb'}`, marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center', opacity: lesson.unlocked ? 1 : 0.6, cursor: lesson.unlocked ? 'pointer' : 'default' }} tabIndex={lesson.unlocked ? 0 : -1}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: lesson.unlocked ? 'var(--usl-gradient)' : '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>
            {lesson.unlocked ? (i < 3 ? <CheckCircle size={18} /> : `${i + 1}`) : <Lock size={14} />}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{lesson.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{lesson.desc}</div>
            <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.25rem' }}>
              <span className="usl-badge usl-badge-green">{lesson.signs} ishora</span>
              <span className="usl-badge usl-badge-blue">{lesson.duration}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
