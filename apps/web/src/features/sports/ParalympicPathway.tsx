/**
 * ParalympicPathway — Guide to Paralympic competition track
 */
import { ArrowLeft, ExternalLink, Award, Flag, Users, Globe } from 'lucide-react';

interface Props { onBack: () => void; }

const PATHWAY_STEPS = [
  {
    num: "1-qadam", title: "Sport turini tanlang",
    desc: "O'zingizga mos paralimpik sport turini toping. O'zbekistonda 15 dan ortiq paralimpik sport turlari mavjud.",
  },
  {
    num: "2-qadam", title: "Klassifikatsiyadan o'ting",
    desc: "Milliy Paralimpik Qo'mita tomonidan rasmiy klassifikatsiya olasiz. Bu sizning raqobat guruhingizni belgilaydi.",
  },
  {
    num: "3-qadam", title: "Trening dasturiga qo'shiling",
    desc: "Professional murabbiy ostida muntazam mashqlarni boshlang. Haftada kamida 4-5 marta mashq qilish tavsiya etiladi.",
  },
  {
    num: "4-qadam", title: "Mahalliy musobaqalarda qatnashing",
    desc: "Viloyat va shahar darajasidagi musobaqalarda tajriba to'plang. Har yili 20+ mahalliy musobaqa o'tkaziladi.",
  },
  {
    num: "5-qadam", title: "Milliy terma jamoaga saralash",
    desc: "Eng yaxshi natijalar bilan O'zbekiston milliy terma jamoasi tarkibiga kirish imkoniyatini qo'lga kiriting.",
  },
  {
    num: "6-qadam", title: "Xalqaro musobaqalar",
    desc: "Osiyo Para O'yinlari, Jahon chempionatlari va Paralimpik O'yinlarda O'zbekiston sharafini himoya qiling.",
  },
];

const ATHLETES = [
  { name: "Sharif Xalilov", sport: "Yengil atletika", medal: "🥇 Tokyo 2020 — Oltin", desc: "T11 toifasida 100m yugurish bo'yicha Paralimpik chempion" },
  { name: "Odina Rahimova", sport: "Kamonchilik", medal: "🥈 Beijing 2022 — Kumush", desc: "W1 toifasida kamonchilik bo'yicha jahon rekordchisi" },
  { name: "Sanjar Musayev", sport: "Suzish", medal: "🥉 London 2012 — Bronza", desc: "S6 toifasida 50m erkin suzish bo'yicha Osiyo chempioni" },
  { name: "Nargiza Tursunova", sport: "Stol tennisi", medal: "🏅 Rio 2016 — 4-o'rin", desc: "TT5 toifasida stol tennisi bo'yicha ko'p karra milliy chempion" },
];

const SPORTS_LIST = [
  { emoji: '🏊', name: 'Suzish', classes: 14 },
  { emoji: '🏃', name: 'Atletika', classes: 53 },
  { emoji: '🏀', name: 'Aravachada basketbol', classes: 1 },
  { emoji: '🎯', name: 'Kamonchilik', classes: 3 },
  { emoji: '🏓', name: 'Stol tennisi', classes: 11 },
  { emoji: '🏋️', name: 'Og\'irlik ko\'tarish', classes: 10 },
  { emoji: '🚴', name: 'Velosipedchilik', classes: 12 },
  { emoji: '⚽', name: 'Futbol 5', classes: 1 },
  { emoji: '🎾', name: 'Tennis', classes: 2 },
  { emoji: '🏒', name: 'Chanali hokkey', classes: 1 },
];

export function ParalympicPathway({ onBack }: Props) {
  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      {/* Hero */}
      <div className="sp-hero" style={{ background: 'linear-gradient(135deg, #064e3b 0%, #b45309 50%, #f59e0b 100%)' }}>
        <div className="sp-hero-badge"><Award size={14} /> Paralimpik yo'li</div>
        <h1 className="sp-hero-title">🏅 Paralimpik sportchiga aylaning</h1>
        <p className="sp-hero-sub">
          O'zbekiston Paralimpik harakati — dunyoda 40+ davlatdan sportchilar qatnashgan. Siz ham bu yo'lni boshlashingiz mumkin.
        </p>
        <div className="sp-hero-stats">
          <div className="sp-hero-stat"><Flag size={16} /> <div><strong>15+</strong> sport turi</div></div>
          <div className="sp-hero-stat"><Users size={16} /> <div><strong>200+</strong> sportchi</div></div>
          <div className="sp-hero-stat"><Globe size={16} /> <div><strong>12</strong> medal</div></div>
        </div>
      </div>

      {/* Pathway Steps */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1.5rem' }}>🛤️ Paralimpik yo'li — bosqichlar</h2>
        <div className="sp-pathway-steps">
          {PATHWAY_STEPS.map(s => (
            <div key={s.num} className="sp-pathway-step">
              <div className="sp-pathway-step-num">{s.num}</div>
              <div className="sp-pathway-step-title">{s.title}</div>
              <div className="sp-pathway-step-desc">{s.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Paralympic Sports */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>🏆 Paralimpik sport turlari</h2>
        <div className="sp-activity-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))' }}>
          {SPORTS_LIST.map(s => (
            <div key={s.name} className="sp-activity-card" tabIndex={0}>
              <div className="sp-activity-emoji">{s.emoji}</div>
              <div className="sp-activity-name">{s.name}</div>
              <span className="sp-badge">{s.classes} toifa</span>
            </div>
          ))}
        </div>
      </div>

      {/* Athletes */}
      <div className="sp-section">
        <h2 className="sp-section-title" style={{ marginBottom: '1rem' }}>⭐ O'zbekiston Paralimpik yulduzlari</h2>
        <div className="sp-trainer-grid">
          {ATHLETES.map(a => (
            <div key={a.name} className="sp-trainer-card" tabIndex={0} role="article">
              <div className="sp-trainer-avatar">{a.name.split(' ').map(n => n[0]).join('')}</div>
              <div>
                <div className="sp-trainer-name">{a.name}</div>
                <div className="sp-trainer-spec">{a.sport}</div>
                <span className="sp-badge paralympic">{a.medal}</span>
                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.35rem' }}>{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '2rem 0' }}>
        <a
          href="https://paralympic.uz"
          target="_blank"
          rel="noopener noreferrer"
          className="sp-btn sp-btn-primary"
          style={{ textDecoration: 'none' }}
        >
          <ExternalLink size={16} /> O'zbekiston Paralimpik Qo'mitasi sayti
        </a>
      </div>
    </div>
  );
}
