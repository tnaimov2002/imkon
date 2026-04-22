import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; }

const TOPICS = [
  { emoji: '😔', title: "Depressiyani tushunish", desc: "Belgilari, sabablari, miflar va davolash usullari", articles: 8, color: '#dbeafe' },
  { emoji: '😰', title: "Anxiyete buzilishlarini tushunish", desc: "Ijtimoiy anxiyete, panik, GAD va boshqalar", articles: 7, color: '#fef3c7' },
  { emoji: '💔', title: "PTSD va travmani tushunish", desc: "Travmatik tajribalar ta'siri va tiklash yo'llari", articles: 6, color: '#fce7f3' },
  { emoji: '🔄', title: "Bipolyar buzilish", desc: "Maniya va depressiya o'rtasidagi tebranishlar", articles: 5, color: '#ede9fe' },
  { emoji: '🧩', title: "OKB — Obsessiv-kompulsiv", desc: "Takroriy fikrlar va harakatlar haqida", articles: 4, color: '#ccfbf1' },
  { emoji: '🍽️', title: "Ovqatlanish buzilishlari", desc: "Anoreksiya, bulimiya va boshqa holatlar", articles: 5, color: '#fff7ed' },
  { emoji: '💊', title: "Giyohvandlik", desc: "Ichkilik, narkotiklar va qaramlik", articles: 6, color: '#fee2e2' },
  { emoji: '♿', title: "Orttirilgan nogironlik qayg'usi", desc: "Yangi nogironlik bilan yashashni o'rganish", articles: 7, color: '#f0fdf4' },
  { emoji: '💆', title: "Surunkali og'riq va ruhiy salomatlik", desc: "Og'riq ruhiy holatga qanday ta'sir qiladi", articles: 5, color: '#f5f3ff' },
  { emoji: '🪞', title: "Tana obrazi va nogironlik", desc: "Ko'rinadigan nogironlik bilan o'z-o'zini qabul qilish", articles: 4, color: '#fef3c7' },
  { emoji: '🧠', title: "Neyrodivergent ruhiy salomatlik", desc: "Autizm, ADHD va ruhiy salomatlik o'rtasidagi aloqa", articles: 6, color: '#dbeafe' },
  { emoji: '🏠', title: "Yakkalanish va nogironlik", desc: "Ijtimoiy izolyatsiya bilan kurashish", articles: 5, color: '#d1fae5' },
  { emoji: '😴', title: "Uyqu va ruhiy salomatlik", desc: "Sifatli uyqu — ruhiy salomatlik poydevori", articles: 4, color: '#fce7f3' },
  { emoji: '💪', title: "Chidamlilik qurish", desc: "Hayot qiyinchiliklariga bardosh berish kuchini oshirish", articles: 6, color: '#ede9fe' },
  { emoji: '🌟', title: "Umid va tiklanish", desc: "Ruhiy kasallikdan sog'ayish mumkin — muvaffaqiyat hikoyalari", articles: 8, color: '#f0fdf4' },
];

export function PsychoeducationHub({ onBack }: Props) {
  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🧠 Psixo-ta'lim</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Ruhiy salomatlik haqida bilimlar — oddiy tilda, hech qanday qo'rquvsiz</p>

      <div className="mh-grid">
        {TOPICS.map(t => (
          <div key={t.title} className="mh-card" tabIndex={0} role="article" aria-label={t.title}>
            <div className="mh-card-banner" style={{ background: t.color }}>{t.emoji}</div>
            <div className="mh-card-body">
              <div className="mh-card-title">{t.title}</div>
              <div className="mh-card-desc">{t.desc}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="mh-badge mh-badge-violet">📖 {t.articles} maqola</span>
                <ChevronRight size={14} style={{ color: '#d1d5db' }} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
