import { ArrowLeft, Scale, ChevronRight, Shield, AlertTriangle } from 'lucide-react';

interface Props { onBack: () => void; }

const FOR_DISABLED_PARENTS = [
  { emoji: '⚖️', title: "Ota-onalik huquqi", desc: "Faqat nogironlik asosida bolani tarbiyalash huquqi rad etilishi mumkin emas" },
  { emoji: '🏛️', title: "Sud jarayonlarida moslamalar", desc: "Vasiylik ishlari uchun oqilona moslashmalar talab qilish huquqi" },
  { emoji: '🛡️', title: "Bolalar himoyasi tizimida navigatsiya", desc: "Noto'g'ri tekshiruvlardan himoyalanish va huquqlaringizni bilish" },
  { emoji: '📋', title: "Asrab olish huquqlari", desc: "Nogironligi bor shaxslarning farzand asrab olish huquqi" },
  { emoji: '🏡', title: "Tarbiyachi ota-onalik", desc: "Nogironligi bor shaxslar tarbiyachi ota-ona bo'lishi mumkin" },
  { emoji: '💊', title: "Tibbiy qarorlar", desc: "Farzandlar uchun tibbiy qarorlar qabul qilish huquqi" },
];

const FOR_PARENTS_OF_PWD = [
  { emoji: '📚', title: "Maxsus ta'lim huquqlari", desc: "Inklyuziv ta'lim, individual dastur (IEP), moslashtirilgan imtihonlar" },
  { emoji: '🏥', title: "Tibbiy qaror qabul qilish", desc: "Farzandning tibbiy paravishi haqida to'liq huquqlar" },
  { emoji: '📋', title: "Vasiylik rejalashtirish", desc: "18 yoshdan keyin vasiylilk o'tkazish boyicha huquqiy yo'riqnoma" },
  { emoji: '🛡️', title: "Sug'urta va imtiyozlar", desc: "Nogironligi bor bolalar uchun davlat yordami va sug'urta" },
  { emoji: '⚖️', title: "Diskriminatsiyadan himoya", desc: "Oila a'zolarining kamsitilishdan himoyalanish huquqi" },
  { emoji: '💰', title: "Moliyaviy yordam", desc: "Nafaqalar, kompensatsiyalar va boshqa moliyaviy yordamlar" },
];

const IMPORTANT_LAWS = [
  { title: "O'zR 'Nogironligi bo'lgan shaxslar huquqlari to'g'risida'gi qonun", year: "2008" },
  { title: "O'zR 'Ta'lim to'g'risida'gi qonun — inklyuziv ta'lim moddalari", year: "2020" },
  { title: "BMT Nogironligi bo'lgan shaxslar huquqlari konventsiyasi", year: "2009 yil ratifikatsiya" },
  { title: "O'zR Oila kodeksi — ota-onalik huquqlari moddalari", year: "1998" },
];

export function ParentalRightsHub({ onBack }: Props) {
  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="pr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.25rem' }}>⚖️ Ota-onalik huquqlari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Qonuniy huquqlaringiz va himoya mexanizmlari</p>

      <div className="pr-section">
        <h2 className="pr-section-title">👨‍🦽 Nogironligi bor ota-onalar huquqlari</h2>
        {FOR_DISABLED_PARENTS.map(r => (
          <div key={r.title} className="pr-topic-row" tabIndex={0} role="article" aria-label={r.title}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #fecdd3, #ffe4e6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{r.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{r.desc}</div>
            </div>
            <ChevronRight size={16} style={{ color: '#d1d5db' }} />
          </div>
        ))}
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">👶 Nogironligi bor bolalar ota-onalari huquqlari</h2>
        {FOR_PARENTS_OF_PWD.map(r => (
          <div key={r.title} className="pr-topic-row" tabIndex={0} role="article" aria-label={r.title}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{r.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>{r.desc}</div>
            </div>
            <ChevronRight size={16} style={{ color: '#d1d5db' }} />
          </div>
        ))}
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">📜 Muhim qonunlar</h2>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
          {IMPORTANT_LAWS.map((l, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem 0', borderBottom: i < IMPORTANT_LAWS.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{l.title}</span>
              <span className="pr-badge pr-badge-blue">{l.year}</span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: '#fef3c7', borderRadius: '14px', padding: '1rem', border: '1px solid #fde68a', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} />
        <p style={{ fontSize: '0.78rem', color: '#92400e', lineHeight: 1.5 }}>Bu ma'lumotlar umumiy xarakterga ega. Aniq vaziyatingiz uchun yurist bilan maslahatlashing. Bepul yuridik maslahat: 1174 (Adliya vazirligi yordamchi liniyasi).</p>
      </div>
    </div>
  );
}
