import { useState } from 'react';
import { ArrowLeft, BookOpen, MessageSquare, Download } from 'lucide-react';
interface Props { onBack: () => void; }

const LESSONS = [
  { mod: 'Modul 1: Kirish', lessons: [{ t: 'PWD nima?', dur: '12:30', done: true },{ t: "O'zbekistonda statistika", dur: '15:45', done: true },{ t: 'Kurs tuzilishi', dur: '8:20', done: false }] },
  { mod: 'Modul 2: O\'zbekiston qonunchiligi', lessons: [{ t: '2008 yil qonuni', dur: '25:10', done: false },{ t: 'Ijtimoiy himoya kodeksi', dur: '20:35', done: false },{ t: 'Mehnat kodeksi', dur: '18:50', done: false }] },
  { mod: 'Modul 3: Xalqaro huquq', lessons: [{ t: 'UN CRPD', dur: '22:15', done: false },{ t: 'Ixtiyoriy protokol', dur: '15:40', done: false },{ t: 'Boshqa shartnomalar', dur: '12:55', done: false }] },
];

export function LearningInterface({ onBack }: Props) {
  const [currentLesson, setCurrentLesson] = useState(2);
  const [showSidebar, setShowSidebar] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState('');
  const [speed, setSpeed] = useState(1);
  const [captions, setCaptions] = useState(true);

  const totalLessons = LESSONS.reduce((a, m) => a + m.lessons.length, 0);
  const completedLessons = LESSONS.reduce((a, m) => a + m.lessons.filter(l => l.done).length, 0);
  const progress = Math.round((completedLessons / totalLessons) * 100);

  return (<div>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
      <button className="acad-back" onClick={onBack} style={{ marginBottom: 0 }}><ArrowLeft size={16} /> Kurs sahifasi</button>
      <div style={{ fontSize: '0.78rem', color: '#059669', fontWeight: 600 }}>{progress}% tugallandi</div>
    </div>
    <div className="acad-progress" style={{ marginBottom: '1rem' }}><div className="acad-progress-bar" style={{ width: `${progress}%` }} /></div>

    <div style={{ display: 'flex', gap: '1rem' }}>
      {/* Sidebar */}
      {showSidebar && (<div style={{ width: 260, flexShrink: 0 }}>
        <div style={{ background: 'white', borderRadius: '14px', border: '1.5px solid #f3f4f6', overflow: 'hidden', maxHeight: '70vh', overflowY: 'auto' }}>
          {LESSONS.map((m, mi) => (<div key={m.mod}>
            <div style={{ padding: '0.6rem 0.75rem', fontWeight: 700, fontSize: '0.78rem', background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>{m.mod}</div>
            {m.lessons.map((l, li) => { const idx = LESSONS.slice(0, mi).reduce((a, mm) => a + mm.lessons.length, 0) + li; return (
              <button key={l.t} onClick={() => setCurrentLesson(idx)} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.5rem 0.75rem', width: '100%', border: 'none', background: currentLesson === idx ? '#ecfdf5' : 'transparent', cursor: 'pointer', borderLeft: currentLesson === idx ? '3px solid #10b981' : '3px solid transparent', textAlign: 'left' }}>
                <span style={{ fontSize: '0.72rem' }}>{l.done ? '✅' : '⬜'}</span>
                <div><div style={{ fontSize: '0.78rem', fontWeight: currentLesson === idx ? 700 : 500 }}>{l.t}</div><div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{l.dur}</div></div>
              </button>); })}
          </div>))}
        </div>
      </div>)}

      {/* Main */}
      <div style={{ flex: 1 }}>
        {/* Video Player */}
        <div style={{ background: '#0f172a', borderRadius: '16px', aspectRatio: '16/9', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', marginBottom: '0.75rem', position: 'relative', overflow: 'hidden' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>▶️</div>
            <div style={{ fontWeight: 700 }}>Kurs tuzilishi</div>
            <div style={{ fontSize: '0.82rem', opacity: 0.7 }}>8:20 daqiqa</div>
          </div>
          {/* Controls bar */}
          <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', padding: '0.5rem 0.75rem', display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.72rem' }}>
            <button style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>⏸️</button>
            <div style={{ flex: 1, height: 3, background: 'rgba(255,255,255,0.3)', borderRadius: 2 }}><div style={{ width: '35%', height: '100%', background: '#10b981', borderRadius: 2 }} /></div>
            <span>2:55 / 8:20</span>
            <button onClick={() => setCaptions(!captions)} style={{ background: captions ? '#10b981' : 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', borderRadius: 4, padding: '0.1rem 0.3rem', cursor: 'pointer', fontSize: '0.62rem' }}>CC</button>
            <select value={speed} onChange={e => setSpeed(Number(e.target.value))} style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.3)', color: 'white', borderRadius: 4, fontSize: '0.62rem', cursor: 'pointer' }}>
              {[0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option key={s} value={s}>{s}x</option>)}
            </select>
            <button style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>🤟</button>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <button onClick={() => setShowSidebar(!showSidebar)} className="acad-btn acad-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><BookOpen size={14} /> {showSidebar ? 'Yopish' : 'Darslar'}</button>
          <button onClick={() => setShowNotes(!showNotes)} className="acad-btn acad-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><MessageSquare size={14} /> Eslatmalar</button>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}><Download size={14} /> Materiallar</button>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}>🤖 AI tutor</button>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}>🔖 Saqlash</button>
        </div>

        {/* Captions */}
        {captions && (<div style={{ background: '#f9fafb', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.75rem', fontSize: '0.82rem', color: '#374151', lineHeight: 1.5 }}>
          <strong>Transkript:</strong> "...Kurs 6 ta moduldan iborat bo'lib, har bir modul o'ziga xos mavzuga bag'ishlangan. Birinchi modulda biz nogironlik tushunchasi va O'zbekistondagi vaziyat haqida gaplashamiz..."
        </div>)}

        {/* Notes */}
        {showNotes && (<div style={{ marginBottom: '0.75rem' }}>
          <label style={{ fontWeight: 600, fontSize: '0.82rem', display: 'block', marginBottom: '0.2rem' }}>📝 Eslatmalar</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Bu yerga eslatmalaringizni yozing..." style={{ width: '100%', minHeight: 100, padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} />
        </div>)}

        <button className="acad-btn acad-btn-primary" style={{ width: '100%' }}>✅ Darsni tugatdim — keyingisiga o'tish</button>
      </div>
    </div>
  </div>);
}
