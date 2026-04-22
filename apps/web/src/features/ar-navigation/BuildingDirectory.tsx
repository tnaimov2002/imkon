import { ArrowLeft, Star, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; onGoIndoor: () => void; }

const BUILDINGS = [
  { emoji: '🏥', name: "Toshkent shahar poliklinikasi", type: "Tibbiy", address: "Amir Temur ko'chasi, 15", a11y_score: 4.2, features: ['♿ Rampa', '🛗 Lift', '🚻 Qulay hojatxona', '📐 Keng koridor'], floors: 3, hasIndoorNav: true },
  { emoji: '🏢', name: "Mehnat va ijtimoiy himoya vazirligi", type: "Davlat", address: "Buyuk Turon ko'chasi, 1", a11y_score: 4.5, features: ['♿ Rampa', '🛗 Lift', '🤟 Imo-ishora', '🚻 Qulay'], floors: 5, hasIndoorNav: true },
  { emoji: '🏫', name: "TDPU — Bosh bino", type: "Ta'lim", address: "Universitet ko'chasi, 3", a11y_score: 3.8, features: ['♿ Rampa', '🛗 Lift', '📏 Keng'], floors: 4, hasIndoorNav: true },
  { emoji: '🏬', name: "Tashkent City Mall", type: "Savdo", address: "Shayxontohur tumani", a11y_score: 4.7, features: ['♿ Rampa', '🛗 Lift', '🚻 Qulay', '🧸 Bolalar xonasi', '📐 Keng'], floors: 5, hasIndoorNav: true },
  { emoji: '🏛️', name: "O'zbekiston Tarixi davlat muzeyi", type: "Madaniy", address: "Rashidov ko'chasi", a11y_score: 3.5, features: ['♿ Rampa', '🛗 Lift'], floors: 3, hasIndoorNav: false },
  { emoji: '🏦', name: "Ipoteka-bank bosh ofisi", type: "Moliyaviy", address: "Mustaqillik maydoni yonida", a11y_score: 4.0, features: ['♿ Rampa', '🛗 Lift', '🚻 Qulay'], floors: 6, hasIndoorNav: true },
  { emoji: '⛪', name: "Toshkent shahridagi ibodatxona", type: "Diniy", address: "Navoi ko'chasi", a11y_score: 2.8, features: ['♿ Rampa (qisman)'], floors: 1, hasIndoorNav: false },
  { emoji: '🏟️', name: "Bunyodkor stadioni", type: "Sport", address: "Bunyodkor ko'chasi", a11y_score: 4.3, features: ["♿ Maxsus o'rindiqlar", '🛗 Lift', '🚻 Qulay', '📐 Keng'], floors: 3, hasIndoorNav: true },
];

function ScoreStars({ score }: { score: number }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
      {[1, 2, 3, 4, 5].map(s => (
        <Star key={s} size={12} fill={s <= Math.round(score) ? '#22d3ee' : 'none'} stroke={s <= Math.round(score) ? '#22d3ee' : '#d1d5db'} />
      ))}
      <span style={{ fontWeight: 700, fontSize: '0.8rem', color: '#0e7490', marginLeft: '0.2rem' }}>{score}</span>
    </div>
  );
}

export function BuildingDirectory({ onBack, onGoIndoor }: Props) {
  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏗️ Binolar katalogi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Qulaylik baholangan binolar — batafsil ma'lumot</p>

      <div className="ar-grid-2">
        {BUILDINGS.map(b => (
          <div key={b.name} className="ar-card" tabIndex={0} role="article" aria-label={b.name} style={{ overflow: 'visible' }}>
            <div style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div style={{ width: 52, height: 52, borderRadius: 14, background: 'var(--ar-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{b.emoji}</div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{b.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.address}</div>
                  <ScoreStars score={b.a11y_score} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {b.features.map(f => <span key={f} className="ar-badge ar-badge-green">{f}</span>)}
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center', fontSize: '0.72rem', color: '#9ca3af', marginBottom: '0.75rem' }}>
                <span className="ar-badge ar-badge-cyan">{b.type}</span>
                <span>{b.floors} qavat</span>
              </div>
              {b.hasIndoorNav && <button className="ar-btn ar-btn-primary" onClick={onGoIndoor} style={{ width: '100%', fontSize: '0.8rem' }}>🏢 Ichki navigatsiya</button>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
