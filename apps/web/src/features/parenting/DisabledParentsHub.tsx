import { ArrowLeft, ChevronRight, ExternalLink } from 'lucide-react';

interface Props { onBack: () => void; onGoCoach: () => void; }

const BY_AGE = [
  { emoji: '🤰', title: "Homiladorlik va tug'ruq", desc: "Nogironligi bor onalar uchun homiladorlik davri", badge: '0-1 yil', color: '#fef3c7' },
  { emoji: '👶', title: "Chaqaloq parvarishi", desc: "Emizish moslamalari, taglik almashtirish usullari", badge: '0-1 yil', color: '#dbeafe' },
  { emoji: '🧒', title: "Kichkintoy parvarishi", desc: "Yurish, o'yin, xavfsizlik moslamalari", badge: '1-3 yil', color: '#d1fae5' },
  { emoji: '🎨', title: "Bog'cha davri", desc: "O'qitish, ijodiy mashg'ulotlar, bog'cha tanlash", badge: '3-6 yil', color: '#ede9fe' },
  { emoji: '📚', title: "Maktab davri", desc: "Uy vazifasi, sport, do'stlar bilan munosabat", badge: '6-12 yil', color: '#fce7f3' },
  { emoji: '🎓', title: "O'smirlik davri", desc: "Mustaqillik, munozaralar, kelajak rejalar", badge: '13-17 yil', color: '#ccfbf1' },
];

const BY_DISABILITY = [
  { emoji: '👁️', title: "Ko'rish qobiliyati cheklangan ota-onalar", desc: "Bolani kuzatish, xavfsizlik texnologiyalari, o'qitish usullari" },
  { emoji: '👂', title: "Eshitish qobiliyati cheklangan ota-onalar", desc: "Muloqot usullari, signal tizimlari, imo-ishora tili o'rgatish" },
  { emoji: '♿', title: "Harakatlanish cheklangan ota-onalar", desc: "Aravachada parvarish, ko'tarish usullari, moslashtirilgan jihozlar" },
  { emoji: '💊', title: "Surunkali kasallik bilan ota-onalik", desc: "Energiya boshqarish, og'riq paytida parvarish, bolaga tushuntirish" },
  { emoji: '🧠', title: "Neyrodivergent ota-onalar", desc: "Tartib yaratish, hissiy boshqarish, bolaga moslashish" },
];

const TOPICS = [
  { emoji: '🍼', title: "Emizish moslamalari", articles: 8 },
  { emoji: '🚿', title: "Cho'miltirish va gigiena", articles: 6 },
  { emoji: '😴', title: "Uyqu tartibi", articles: 5 },
  { emoji: '🎮', title: "Bola bilan o'ynash", articles: 10 },
  { emoji: '📝', title: "Uy vazifasiga yordam", articles: 7 },
  { emoji: '🏥', title: "Tibbiy uchrashuvlar", articles: 4 },
  { emoji: '⚽', title: "Sport va mashg'ulotlar", articles: 6 },
  { emoji: '✈️', title: "Bolalar bilan sayohat", articles: 5 },
  { emoji: '🍳', title: "Ovqat tayyorlash moslamalari", articles: 8 },
  { emoji: '💬', title: "Hissiy aloqa", articles: 9 },
];

export function DisabledParentsHub({ onBack, onGoCoach }: Props) {
  return (
    <div>
      <button className="pr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      {/* Welcome */}
      <div style={{ background: 'linear-gradient(135deg, #fff1f2, #fce7f3)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #fecdd3', marginBottom: '2rem' }}>
        <h1 style={{ fontWeight: 800, fontSize: '1.3rem', color: '#9f1239', marginBottom: '0.5rem' }}>👨‍🦽 Nogironligingiz ota-onalikka to'sqinlik qilmaydi</h1>
        <p style={{ fontSize: '0.85rem', color: '#be123c', lineHeight: 1.6 }}>
          Minglab nogironligi bor ota-onalar ajoyib farzandlarni tarbiyalamoqda. Bu yerda siz amaliy maslahatlar, moslashtirilgan jihozlar va bir-birini tushunuvchi hamjamiyat topasiz.
        </p>
        <button className="pr-btn pr-btn-primary" onClick={onGoCoach} style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}>🤖 AI maslahatchi bilan gaplashing</button>
      </div>

      {/* By Child Age */}
      <div className="pr-section">
        <h2 className="pr-section-title">👶 Bola yoshiga qarab</h2>
        <div className="pr-grid">
          {BY_AGE.map(a => (
            <div key={a.title} className="pr-card" tabIndex={0} role="article" aria-label={a.title}>
              <div className="pr-card-banner" style={{ background: a.color }}>{a.emoji}</div>
              <div className="pr-card-body">
                <div className="pr-card-title">{a.title}</div>
                <div className="pr-card-desc">{a.desc}</div>
                <span className="pr-badge pr-badge-rose">{a.badge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* By Parent Disability */}
      <div className="pr-section">
        <h2 className="pr-section-title">♿ Nogironlik turiga qarab</h2>
        {BY_DISABILITY.map(d => (
          <div key={d.title} className="pr-topic-row" tabIndex={0} role="article" aria-label={d.title}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--pr-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{d.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{d.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{d.desc}</div>
            </div>
            <ChevronRight size={16} style={{ color: '#d1d5db' }} />
          </div>
        ))}
      </div>

      {/* By Topic */}
      <div className="pr-section">
        <h2 className="pr-section-title">📚 Mavzular bo'yicha</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.6rem' }}>
          {TOPICS.map(t => (
            <div key={t.title} className="pr-topic-row" tabIndex={0} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.3rem' }}>{t.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#111827' }}>{t.title}</div>
                <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{t.articles} ta maqola</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Expert Content */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827', marginBottom: '0.75rem' }}>🎓 Ekspert kontenti</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            { emoji: '🎥', label: "Video darsliklar", desc: "Nogironligi bor ota-onalar tomonidan", count: 24 },
            { emoji: '👩‍⚕️', label: "Pediatr maslahatlari", desc: "Bolalar shifokorlari", count: 18 },
            { emoji: '🧑‍⚕️', label: "Ergoterapeut maslahati", desc: "Moslashtirilgan usullar", count: 12 },
            { emoji: '👪', label: "Oilaviy terapiya", desc: "Oila munosabatlari", count: 8 },
          ].map(e => (
            <div key={e.label} style={{ padding: '0.75rem', borderRadius: '12px', background: '#fafafa', textAlign: 'center' }}>
              <div style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>{e.emoji}</div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: '#111827' }}>{e.label}</div>
              <div style={{ fontSize: '0.7rem', color: '#6b7280' }}>{e.desc}</div>
              <span className="pr-badge pr-badge-rose" style={{ marginTop: '0.3rem' }}>{e.count} ta</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
