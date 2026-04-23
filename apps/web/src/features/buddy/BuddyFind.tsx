import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function BuddyFind({ onBack }: Props) {
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const toggleSelect = (id: string) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 3 ? [...prev, id] : prev);

  if (step === 1) return (<div><button className="bud-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem' }}>📋 O'zingiz haqida aytib bering</h1>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', maxWidth: 500 }}>
      <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Nogironlik turi</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Jismoniy nogironlik</option><option>Ko'rish buzilishi</option><option>Eshitish buzilishi</option><option>Intellektual nogironlik</option><option>Ruhiy salomatlik</option><option>Boshqa</option>
        </select></div>
      <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Hayot bosqichi</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Talaba</option><option>Ishchi</option><option>Ish qidiruvchi</option><option>Ota-ona</option><option>Nafaqaxo'r</option>
        </select></div>
      <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Muloqot uslubi</label>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {['Gapdon', 'O\'ylanuvchi', 'Tinch'].map(s => (<button key={s} className="bud-tag" style={{ cursor: 'pointer', padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>{s}</button>))}
        </div></div>
      <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Qiyinchiliklaringiz</label>
        <textarea placeholder="Hozir qanday qiyinchiliklarga duch kelyapsiz?" rows={3} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /></div>
      <div style={{ marginBottom: '0.75rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.2rem' }}>Viloyat</label>
        <select style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem' }}>
          <option>Toshkent shahri</option><option>Toshkent viloyati</option><option>Samarqand</option><option>Buxoro</option><option>Farg'ona</option><option>Andijon</option><option>Namangan</option><option>Xorazm</option><option>Navoiy</option><option>Qashqadaryo</option><option>Surxondaryo</option><option>Sirdaryo</option><option>Qoraqalpog'iston</option>
        </select></div>
      <button className="bud-btn bud-btn-primary" style={{ width: '100%' }} onClick={() => setStep(2)}>🤖 Buddylarni topish</button>
    </div>
  </div>);

  if (step === 2) return (<div><button className="bud-back" onClick={() => setStep(1)}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem' }}>🤝 Sizga mos buddylar</h1>
    <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>AI 5 ta eng mos buddyni tanladi. 3 tagacha tanlang.</p>
    {[{ id: 'b1', name: 'Sardor K.', match: 94, disability: "Jismoniy nogironlik", exp: '2 yil', bio: "IT sohasida ishlayman, yangi foydalanuvchilarga platforma bilan tanishishga yordam beraman.", tags: ['Dasturchil', 'Sport', 'Kitob'] },
      { id: 'b2', name: 'Dilnoza M.', match: 91, disability: "Ko'rish buzilishi", exp: '1.5 yil', bio: "Screen reader yordamida ishlashni o'rgataman, audio kitoblar va podcast yarataman.", tags: ['Texnologiya', 'Musiqa', 'Ta\'lim'] },
      { id: 'b3', name: 'Akbar T.', match: 88, disability: "Jismoniy nogironlik", exp: '3 yil', bio: "Paraolimpiya sportchisi, motivatsion nutqlar o'qiyman, ishga joylashish bo'yicha maslahat beraman.", tags: ['Sport', 'Motivatsiya', 'Karyera'] },
      { id: 'b4', name: 'Gulnora S.', match: 85, disability: "Eshitish buzilishi", exp: '1 yil', bio: "Imo-ishora tili o'qituvchisi, san'at va dizayn bilan shug'ullanaman.", tags: ['San\'at', 'Dizayn', 'Imo-ishora'] },
      { id: 'b5', name: 'Jamshid R.', match: 82, disability: "Ruhiy salomatlik", exp: '2 yil', bio: "Psixolog ta'limim bor, stressni boshqarish va o'z-o'zini rivojlantirish bo'yicha yordam beraman.", tags: ['Psixologiya', 'Meditatsiya', 'Suhbat'] },
    ].map(b => (
      <div key={b.id} className={`bud-match-card ${selected.includes(b.id) ? 'selected' : ''}`} onClick={() => toggleSelect(b.id)} style={{ marginBottom: '0.75rem', display: 'flex', gap: '0.75rem' }}>
        <div className="bud-avatar">{b.name.charAt(0)}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{b.name}</div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0d9488', background: '#ccfbf1', padding: '0.1rem 0.4rem', borderRadius: '6px' }}>{b.match}% mos</span>
          </div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.15rem' }}>{b.disability} · {b.exp} tajriba</div>
          <div style={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.4, marginBottom: '0.3rem' }}>{b.bio}</div>
          <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
            {b.tags.map(t => <span key={t} className="bud-tag">{t}</span>)}
          </div>
          {selected.includes(b.id) && <div style={{ marginTop: '0.3rem', fontSize: '0.72rem', color: '#0d9488', fontWeight: 600 }}>✓ Tanlangan</div>}
        </div>
      </div>))}
    <button className="bud-btn bud-btn-primary" style={{ width: '100%', marginTop: '0.5rem' }} disabled={selected.length === 0} onClick={() => setStep(3)}>📨 So'rov yuborish ({selected.length}/3)</button>
  </div>);

  return (<div><button className="bud-back" onClick={() => setStep(2)}><ArrowLeft size={16} /> Orqaga</button>
    <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
      <h1 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.3rem' }}>So'rov yuborildi!</h1>
      <p style={{ fontSize: '0.88rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>Tanlangan buddylarga bildirish yuborildi. Ular sizning profilingizni ko'rib chiqishadi. O'zaro rozi bo'lgach — juftlik tashkil etiladi!</p>
      <div style={{ background: '#f0fdfa', borderRadius: '14px', padding: '1rem', border: '1.5px solid #ccfbf1', maxWidth: 400, margin: '0 auto 1rem' }}>
        <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f766e', marginBottom: '0.3rem' }}>📋 Keyingi qadamlar</div>
        {['1-2 kun ichida javob kutiladi', 'O\'zaro rozi bo\'lgach — birinchi suhbat rejalashtiriladi', '4 haftalik tuzilgan dastur boshlanadi'].map(s => (
          <div key={s} style={{ fontSize: '0.78rem', color: '#115e59', marginBottom: '0.1rem' }}>✓ {s}</div>))}
      </div>
      <button className="bud-btn bud-btn-outline" onClick={onBack}>🏠 Bosh sahifaga</button>
    </div>
  </div>);
}
