import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function BuddyCircles({ onBack }: Props) {
  return (<div><button className="bud-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>👥 Buddy doiralari</h1>
    <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>3-5 kishilik kichik guruhlar — o'xshash tajriba va qiziqishlar asosida.</p>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
      {[{ emoji: '🆕', name: 'Yangi tashxis guruhi', members: '4/5', schedule: 'Har shanba 16:00', desc: "Yaqinda nogironlik tashxisi qo'yilgan shaxslar uchun qo'llab-quvvatlash guruhi.", open: true },
        { emoji: '👨‍👩‍👧', name: "Ota-ona guruhi", members: '5/5', schedule: 'Har chorshanba 20:00', desc: "Nogironligi bor bolalar ota-onalari uchun tajriba almashish va qo'llab-quvvatlash.", open: false },
        { emoji: '💼', name: 'Ish joyida navigatsiya', members: '3/5', schedule: 'Har juma 18:00', desc: "Ish joyida nogironlik bilan bog'liq muammolar va yechimlarni muhokama qilish.", open: true },
        { emoji: '🎨', name: "Ijodiy ifoda guruhi", members: '4/5', schedule: 'Har seshanba 17:00', desc: "San'at, musiqa, adabiyot orqali o'z-o'zini ifodalash va davolanish.", open: true },
        { emoji: '💪', name: "Sport va fitness guruhi", members: '5/5', schedule: 'Har dushanba 10:00', desc: "Adaptive sport mashqlari va sog'lom turmush tarzi haqida suhbat.", open: false },
        { emoji: '🧘', name: "Ruhiy salomatlik guruhi", members: '3/5', schedule: 'Har payshanba 19:00', desc: "Stress boshqarish, meditatsiya va ruhiy sog'liqni saqlash.", open: true },
        { emoji: '💻', name: "Texnologiya guruhi", members: '4/5', schedule: 'Har shanba 14:00', desc: "Assistiv texnologiya, dasturlash va raqamli ko'nikmalar.", open: true },
        { emoji: '📚', name: "Kitob klubi", members: '3/5', schedule: "Oyiga 2 marta", desc: "Nogironlik va inklyuzivlik mavzusidagi kitoblarni muhokama qilish.", open: true },
      ].map(c => (
        <div key={c.name} className="bud-card">
          <div style={{ height: 55, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bud-gradient)', fontSize: '1.4rem' }}>{c.emoji}</div>
          <div style={{ padding: '0.65rem' }}>
            <div style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '0.1rem' }}>{c.name}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', lineHeight: 1.3, marginBottom: '0.3rem' }}>{c.desc}</div>
            <div style={{ fontSize: '0.65rem', color: '#6b7280', marginBottom: '0.2rem' }}>👥 {c.members} · 📅 {c.schedule}</div>
            <button className={c.open ? 'bud-btn bud-btn-primary' : 'bud-btn bud-btn-outline'} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', width: '100%' }}>
              {c.open ? '➕ Qo\'shilish' : '⏳ To\'lgan'}</button>
          </div>
        </div>))}
    </div>
  </div>);
}
