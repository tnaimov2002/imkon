import { ArrowLeft, ChevronRight, Heart, CheckCircle } from 'lucide-react';

interface Props { onBack: () => void; }

const TOPICS = [
  { emoji: '🧬', title: "Genetik maslahat", desc: "Irsiy holatlar uchun genetik konsultant bilan suhbat — nima kutish kerak, nima mumkin", color: '#ede9fe' },
  { emoji: '🤰', title: "Nogironlik bilan homiladorlik", desc: "Homiladorlik davridagi maxsus ehtiyotkorliklar, dori-darmonlar, shifokor tanlash", color: '#dbeafe' },
  { emoji: '👶', title: "Tug'ruqni rejalashtirish", desc: "Tug'ruq usullari, kasarevo yoki tabiiy, maxsus moslashmalar", color: '#d1fae5' },
  { emoji: '🤱', title: "Tug'ilganidan keyingi davr", desc: "Postpartum holat, moslashish, yordam tarmoqlarini qurish", color: '#fef3c7' },
  { emoji: '💰', title: "Moliyaviy tayyorgarlik", desc: "Bolaga ketadigan xarajatlar, maxsus jihozlar, davlat yordami", color: '#fce7f3' },
  { emoji: '🤝', title: "Qo'llab-quvvatlash tarmog'i", desc: "Oila, do'stlar, hamjamiyat — kimdan yordam kutish mumkin", color: '#ccfbf1' },
  { emoji: '💬', title: "Qiyinchiliklar haqida halollik", desc: "Real tajribalar — nogironligi bor ota-onalar haqiqatni aytadi", color: '#fff7ed' },
  { emoji: '🎉', title: "Qarorni nishonlash", desc: "Ota-ona bo'lish — ajoyib qaror. Kelajakni umid bilan kutish", color: '#f0fdf4' },
];

const CHECKLIST = [
  "Genetik maslahat olish (kerak bo'lsa)",
  "Ginekolog/urolog bilan gaplashish",
  "Dori-darmonlarni tekshirish (homiladorlik uchun xavfsizlik)",
  "Moliyaviy reja tuzish",
  "Qo'llab-quvvatlash tarmog'ini aniqlash",
  "Uy-joyni tayyorlash (moslashmalar)",
  "Ish beruvchi bilan gaplashish (dekret ta'tili)",
  "Tibbiy sug'urta holatini tekshirish",
];

export function PreparingForParenthood({ onBack }: Props) {
  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <div style={{ background: 'linear-gradient(135deg, #f0fdf4, #d1fae5)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #a7f3d0', marginBottom: '2rem' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🌱</div>
        <h1 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#065f46', marginBottom: '0.5rem' }}>Ota-onalikka tayyorlanish</h1>
        <p style={{ fontSize: '0.85rem', color: '#047857', lineHeight: 1.6 }}>
          Farzand ko'rish — hayotdagi eng go'zal qarorlardan biri. Nogironligingiz bilan bog'liq savollaringiz bo'lsa — bu yerda javoblar bor. Siz tayyor bo'lishingiz mumkin.
        </p>
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">📚 Mavzular</h2>
        <div className="pr-grid">
          {TOPICS.map(t => (
            <div key={t.title} className="pr-card" tabIndex={0} role="article" aria-label={t.title}>
              <div className="pr-card-banner" style={{ background: t.color }}>{t.emoji}</div>
              <div className="pr-card-body">
                <div className="pr-card-title">{t.title}</div>
                <div className="pr-card-desc">{t.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pr-section">
        <h2 className="pr-section-title">✅ Tayyorgarlik ro'yxati</h2>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
          {CHECKLIST.map((c, i) => (
            <label key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.6rem 0', borderBottom: i < CHECKLIST.length - 1 ? '1px solid #f9fafb' : 'none', cursor: 'pointer' }}>
              <input type="checkbox" style={{ width: 20, height: 20, accentColor: '#f43f5e' }} aria-label={c} />
              <span style={{ fontSize: '0.85rem', color: '#374151' }}>{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center', padding: '1.5rem', background: 'linear-gradient(135deg, #fff1f2, #fce7f3)', borderRadius: '16px', border: '1.5px solid #fecdd3' }}>
        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>❤️👶❤️</div>
        <p style={{ fontWeight: 700, color: '#9f1239', fontSize: '0.95rem', marginBottom: '0.3rem' }}>Siz ajoyib ota-ona bo'lasiz</p>
        <p style={{ fontSize: '0.8rem', color: '#be123c' }}>Minglab nogironligi bor ota-onalar buning dalili. Sizning kuchingiz va sevgingiz yetarli.</p>
      </div>
    </div>
  );
}
