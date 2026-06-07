import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onBook: () => void; }

export function SpeakerProfile({ onBack, onBook }: Props) {
  const [tab, setTab] = useState<'bio' | 'topics' | 'experience' | 'media' | 'reviews'>('bio');
  return (<div><button className="spk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <div style={{ background: 'white', borderRadius: '18px', padding: '1.25rem', border: '2px solid #dbeafe', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="spk-avatar" style={{ width: 80, height: 80, fontSize: '2rem' }}>🎯</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.2rem' }}>Aziz Raximov</div>
          <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>Motivatsion spiker · Hayot murabbiy</div>
          <div style={{ fontSize: '0.72rem', color: '#2563eb', fontWeight: 600 }}>🥇 Renowned · ⭐ 4.9 (28 sharh)</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>💰 10,000,000 - 50,000,000 UZS</div>
        </div>
      </div>
      <button className="spk-btn spk-btn-primary" onClick={onBook} style={{ width: '100%' }}>📅 Band qilish</button>
    </div>

    <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      {(['bio', 'topics', 'experience', 'media', 'reviews'] as const).map(t => (
        <button key={t} onClick={() => setTab(t)} style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: tab === t ? '1.5px solid #3b82f6' : '1.5px solid #e5e7eb', background: tab === t ? '#eff6ff' : 'white', color: tab === t ? '#1d4ed8' : '#6b7280', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}>
          {{ bio: '📖 Bio', topics: '🎤 Mavzular', experience: '🏆 Tajriba', media: '🎥 Media', reviews: '⭐ Sharhlar' }[t]}</button>))}
    </div>

    {tab === 'bio' && <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
      <p style={{ fontSize: '0.88rem', color: '#374151', lineHeight: 1.6 }}>Aziz Raximov — 15 yillik tajribaga ega motivatsion spiker. Jismoniy nogironligiga qaramay, 3 ta muvaffaqiyatli biznes yaratdi, 500+ tadbirda nutq o'qidi va minglab insonlarning hayotini o'zgartirdi.</p>
      <p style={{ fontSize: '0.88rem', color: '#374151', lineHeight: 1.6, marginTop: '0.5rem' }}>BMT Bosh Assambleyasi, TEDx Tashkent, va ko'plab xalqaro anjumanlarda nutq so'zlagan. "Imkoniyat chegarasiz" kitobining muallifi.</p>
      <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
        {['🏅 TEDx Speaker', '📖 Muallif', '🏛️ BMT delegat', '🎓 MBA', '💼 3x Tadbirkor'].map(a => (<span key={a} className="spk-tag" style={{ padding: '0.2rem 0.5rem' }}>{a}</span>))}
      </div>
    </div>}
    {tab === 'topics' && <div>
      {[{ title: "Hayot qiyinchiliklarini yengish", audience: 'Umumiy auditoriya', dur: '45-90 daqiqa', desc: "Shaxsiy tajriba asosida qiyinchiliklarni qanday yengish bo'yicha ilhomlantiruvchi nutq." },
        { title: "O'z imkoniyatini kashf etish", audience: 'Talabalar, yoshlar', dur: '60 daqiqa', desc: "Har bir insonning noyob qobiliyatlarini topish va rivojlantirish bo'yicha amaliy maslahatlar." },
        { title: "PWD huquqlari va qo'llab-quvvatlash", audience: 'Korporativ, hukumat', dur: '90-120 daqiqa', desc: "Xalqaro va milliy qonunchilik asosida PWD huquqlari bo'yicha seminar." },
      ].map(t => (
        <div key={t.title} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t.title}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>👥 {t.audience} · ⏱ {t.dur}</div>
          <div style={{ fontSize: '0.78rem', color: '#374151', marginTop: '0.1rem' }}>{t.desc}</div></div>))}
    </div>}
    {tab === 'experience' && <div>
      {[{ event: 'TEDx Tashkent 2025', audience: 2000, topic: "Imkoniyat chegarasiz" },
        { event: 'BMT Bosh Assambleyasi 2024', audience: 500, topic: "PWD huquqlari" },
        { event: "O'zbekiston Tadbirkorlar Forumi", audience: 1500, topic: "Inklyuziv biznes" },
        { event: 'KOICA Xalqaro Anjumani', audience: 300, topic: "Texnologiya va nogironlik" },
      ].map(e => (
        <div key={e.event} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{e.event}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>👥 {e.audience} tinglovchi · 🎤 "{e.topic}"</div></div>))}
    </div>}
    {tab === 'media' && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
      {['🎥 TEDx nutqim (18 min)', '📰 Gazeta intervyu', '🎙️ Podcast: IMKON FM', '📖 "Imkoniyat chegarasiz" kitobi'].map(m => (
        <div key={m} className="spk-card" style={{ padding: '0.75rem', textAlign: 'center', cursor: 'pointer' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.2rem' }}>{m.charAt(0)}{m.charAt(1)}</div>
          <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{m.substring(3)}</div></div>))}
    </div>}
    {tab === 'reviews' && <div>
      {[{ name: "IT Park Tashkent", rating: 5, text: "Ajoyib nutq! Butun jamoamiz ilhomlandi. Albatta yana taklifnoma yuboramiz.", date: '2026-03' },
        { name: "TDYU Rektor", rating: 5, text: "Talabalarimiz uchun eng esda qoladigan tadbir bo'ldi. Rahmat!", date: '2026-02' },
        { name: "NBU Bank HR", rating: 4, text: "Juda professional yondashuv. Xodimlarimiz uchun foydali bo'ldi.", date: '2026-01' },
      ].map(r => (
        <div key={r.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{r.name}</div>
            <span style={{ fontSize: '0.72rem', color: '#f59e0b' }}>{'⭐'.repeat(r.rating)}</span></div>
          <div style={{ fontSize: '0.78rem', color: '#374151', marginTop: '0.1rem' }}>"{r.text}"</div>
          <div style={{ fontSize: '0.65rem', color: '#9ca3af', marginTop: '0.1rem' }}>{r.date}</div></div>))}
    </div>}
  </div>);
}
