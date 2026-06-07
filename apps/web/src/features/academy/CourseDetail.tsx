import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { courseSlug: string | null; onBack: () => void; onStartLearning: () => void; }

export function CourseDetail({ courseSlug, onBack, onStartLearning }: Props) {
  const [tab, setTab] = useState(0);
  const tabs = ['Umumiy', 'Dastur', "O'qituvchi", 'Sharhlar', 'Accessibility', 'FAQ'];

  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Katalogga</button>
    {/* Hero */}
    <div style={{ background: 'linear-gradient(135deg, #047857, #10b981)', borderRadius: '20px', padding: '2rem', color: 'white', marginBottom: '1.5rem', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -20, right: -20, fontSize: '8rem', opacity: 0.1 }}>⚖️</div>
      <span className="acad-badge acad-badge-free" style={{ marginBottom: '0.5rem' }}>✓ Bepul kurs</span>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.3rem' }}>Nogironligi bo'lgan shaxslar huquqlari</h1>
      <p style={{ fontSize: '0.88rem', opacity: 0.9, marginBottom: '1rem' }}>O'zbekiston qonunchiligi va xalqaro standartlar bo'yicha PWD huquqlari</p>
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', fontSize: '0.82rem', marginBottom: '1rem' }}>
        <span>⏱ 8 soat</span> <span>📦 6 modul</span> <span>📖 24 dars</span> <span className="acad-star">★ 4.9</span> <span>👥 2,450</span>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button className="acad-btn" onClick={onStartLearning} style={{ background: 'white', color: '#047857' }}>▶️ O'rganishni boshlash</button>
        <button className="acad-btn" style={{ background: 'transparent', color: 'white', border: '1.5px solid rgba(255,255,255,0.3)' }}>📋 Syllabusni yuklab olish</button>
      </div>
    </div>

    {/* Tabs */}
    <div className="acad-tabs">{tabs.map((t, i) => (<button key={t} className={`acad-tab ${tab === i ? 'acad-tab-active' : ''}`} onClick={() => setTab(i)}>{t}</button>))}</div>

    {tab === 0 && (<div>
      <div className="acad-section"><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>📋 Nimalarni o'rganasiz</h3>
        {['O\'zbekiston PWD qonunchiligi (2008 yil qonuni)','Xalqaro CRPD konvensiyasi','Mehnat huquqlari va kvota tizimi','Ijtimoiy himoya va imtiyozlar','Diskriminatsiyaga qarshi harakat','O\'z huquqingiz uchun kurashish usullari','Qonuniy yordam olish kanallari','Amaliy case study\'lar'].map(l => (
          <div key={l} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>✅ {l}</div>))}
      </div>
      <div className="acad-section"><h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>🎯 Kim uchun</h3>
        {['Nogironligi bo\'lgan barcha shaxslar','Ota-onalar va oila a\'zolari','Qonunchilik mutaxassislari','Ijtimoiy xodimlar','Davlat xodimlari'].map(t => (
          <div key={t} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>👤 {t}</div>))}
      </div>
    </div>)}

    {tab === 1 && (<div>
      {[{ mod: '1. Kirish', lessons: ['PWD nima?', 'O\'zbekistonda nogironlik statistikasi', 'Kurs tuzilishi'], dur: '45 daq' },
        { mod: '2. O\'zbekiston qonunchiligi', lessons: ['2008 yil qonuni', 'Ijtimoiy himoya kodeksi', 'Mehnat kodeksi'], dur: '90 daq' },
        { mod: '3. Xalqaro huquq', lessons: ['UN CRPD', 'Ixtiyoriy protokol', 'Boshqa xalqaro shartnomalar'], dur: '60 daq' },
        { mod: '4. Mehnat huquqlari', lessons: ['3% kvota tizimi', 'Oqilona moslashuvlar', 'Diskriminatsiya aniqlash', 'Shikoyat berish'], dur: '120 daq' },
        { mod: '5. Ijtimoiy himoya', lessons: ['Nogironlik nafaqasi', 'Tibbiy xizmatlar', 'Assistiv texnologiya', 'Transport imtiyozlari'], dur: '90 daq' },
        { mod: '6. Amaliy ko\'nikmalar', lessons: ['Ariza yozish', 'Advokat topish', 'Media bilan ishlash', 'Jamoaviy himoya'], dur: '75 daq' },
      ].map(m => (
        <div key={m.mod} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}><span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{m.mod}</span><span style={{ fontSize: '0.72rem', color: '#6b7280' }}>{m.dur}</span></div>
          {m.lessons.map(l => <div key={l} style={{ fontSize: '0.78rem', color: '#6b7280', marginLeft: '0.75rem' }}>📖 {l}</div>)}
        </div>))}
    </div>)}

    {tab === 2 && (<div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--acad-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'white', flexShrink: 0 }}>👨‍⚖️</div>
        <div><div style={{ fontWeight: 800, fontSize: '1rem' }}>Abdullayev Bobur</div><div style={{ fontSize: '0.82rem', color: '#6b7280' }}>Huquqshunos, PWD huquqlari bo'yicha mutaxassis</div><div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>★ 4.9 · 3 kurs · 4,500+ talaba</div></div>
      </div>
      <p style={{ fontSize: '0.82rem', color: '#374151', lineHeight: 1.5 }}>10 yillik tajriba, 200+ PWD huquqiy ishlarni olib borgan. O'zbekiston PWD huquqlari bo'yicha etakchi mutaxassis. Xalqaro konferensiyalarda qatnashgan.</p>
    </div>)}

    {tab === 3 && (<div>
      <div style={{ textAlign: 'center', marginBottom: '1rem' }}><div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#047857' }}>4.9</div><div style={{ fontSize: '0.82rem', color: '#6b7280' }}>2,450 sharhdan</div></div>
      {[{ name: 'Dilnoza K.', text: 'Bu kurs mening hayotimni o\'zgartirdi. Endi huquqlarimni bilaman!', r: 5, date: '2 haft oldin' },
        { name: 'Rustam M.', text: 'Juda foydali amaliy misollar. Ish joyimda diskriminatsiyaga qarshi chiqdim.', r: 5, date: '1 oy oldin' },
        { name: 'Sarvinoz A.', text: 'Odam huquq kurs bo\'lmasa, bilmasdi. Har birga tavsiya etaman.', r: 4, date: '2 oy oldin' }
      ].map(rv => (
        <div key={rv.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}><span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{rv.name}</span><span style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{rv.date}</span></div>
          <div style={{ color: '#f59e0b', fontSize: '0.72rem', marginBottom: '0.15rem' }}>{'★'.repeat(rv.r)}{'☆'.repeat(5-rv.r)}</div>
          <div style={{ fontSize: '0.78rem', color: '#374151' }}>{rv.text}</div>
        </div>))}
    </div>)}

    {tab === 4 && (<div>
      <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>♿ Accessibility imkoniyatlari</h3>
      {['📹 Video darslari — barcha darslarda','📝 To\'liq transkriptlar — 4 tilda','💬 Subtitrlar — qo\'lda tekshirilgan','🤟 Imo-ishora tili versiyasi — mavjud','🔊 Audio tavsif — ko\'r foydalanuvchilar uchun','🎧 Faqat audio versiya — yuklab olish mumkin','⏱️ Tezlikni o\'zgartirish (0.5x-2x)','♾️ Vaqt chegarasi yo\'q — testlarda','🔄 Cheksiz urinishlar — viktorinalarda','📖 Sodda til varianti — mavjud'].map(f => (
          <div key={f} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>{f}</div>))}
    </div>)}

    {tab === 5 && (<div>
      {[{ q: 'Kurs bepulmi?', a: 'Ha, bu kurs butunlay bepul.' },
        { q: 'Qancha vaqt oladi?', a: 'Taxminan 8 soat. O\'z tezligingizda o\'rganishingiz mumkin.' },
        { q: 'Sertifikat beriladimi?', a: 'Ha, kursni tugatgandan so\'ng raqamli sertifikat beriladi.' },
        { q: 'Mobil telefondan foydalansa bo\'ladimi?', a: 'Ha, butunlay responsive dizayn.' },
        { q: 'Internetga doimiy ulanish kerakmi?', a: 'Premium Plus foydalanuvchilari oflayn yuklab olishlari mumkin.' },
      ].map(f => (
        <div key={f.q} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.15rem' }}>❓ {f.q}</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{f.a}</div>
        </div>))}
    </div>)}
  </div>);
}
