/**
 * TeamSportsHub — Team sports, events, and community
 */
import { ArrowLeft, MapPin, Users, Calendar } from 'lucide-react';

interface Props { onBack: () => void; }

const TEAMS = [
  { sport: 'Basketbol', name: "Toshkent G'ururlari", loc: 'Toshkent', members: 12, max: 15, schedule: 'Sha, Yak — 10:00', accepting: true, achievements: ['2025 Milliy chempion'] },
  { sport: 'Suzish', name: "Suv Qahrxmonlari", loc: 'Toshkent', members: 18, max: 20, schedule: 'Dush, Chor, Jum — 08:00', accepting: true, achievements: ['3 ta oltin medal'] },
  { sport: 'Stol tennisi', name: "Samarqand Yulduzlari", loc: 'Samarqand', members: 8, max: 10, schedule: 'Sesh, Pay — 16:00', accepting: true, achievements: ['Viloyat chempioni'] },
  { sport: 'Atletika', name: "Tezkor Oyoqlar", loc: 'Toshkent', members: 15, max: 20, schedule: 'Har kuni — 07:00', accepting: true, achievements: ['Paralimpik saralash'] },
  { sport: 'Futbol', name: "Ko\'rlar Futbol Klubi", loc: 'Toshkent', members: 10, max: 12, schedule: 'Chor, Sha — 15:00', accepting: false, achievements: ['Markaziy Osiyo kubogi'] },
  { sport: 'Kamonchilik', name: "Bunyodkor Kamondozlari", loc: 'Buxoro', members: 6, max: 12, schedule: 'Jum, Sha — 09:00', accepting: true, achievements: [] },
];

const EVENTS = [
  { day: '28', month: 'Apr', title: "Moslashtirilgan basketbol o'yini", loc: 'Toshkent Sport Majmuasi', type: "O'yin" },
  { day: '5', month: 'May', title: "Paralimpik suzish musobaqasi", loc: 'Aqua Park Toshkent', type: 'Musobaqa' },
  { day: '12', month: 'May', title: "Nogironlar uchun yoga festivali", loc: 'Yoshlar markazi', type: 'Festival' },
  { day: '20', month: 'May', title: "Stol tennisi turniri", loc: "Samarqand Sport Zali", type: 'Turnir' },
  { day: '1', month: 'Iyun', title: "Halqaro Paralimpik Kuni", loc: "Milliy Stadion", type: 'Bayram' },
];

export function TeamSportsHub({ onBack }: Props) {
  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        👥 Jamoaviy sport va hamjamiyat
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Jamoalarga qo'shiling, tadbirlarda qatnashing va sport do'stlarini toping
      </p>

      {/* Teams */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">🏀 Faol jamoalar</h2>
        </div>
        <div className="sp-team-grid">
          {TEAMS.map(t => (
            <div key={t.name} className="sp-team-card" tabIndex={0} role="article">
              <div className="sp-team-sport">{t.sport}</div>
              <div className="sp-team-name">{t.name}</div>
              <div className="sp-team-info">
                <MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.loc} · <Calendar size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.schedule}
              </div>

              {t.achievements.length > 0 && (
                <div style={{ marginBottom: '0.5rem' }}>
                  {t.achievements.map(a => (
                    <span key={a} className="sp-badge paralympic" style={{ marginRight: '0.25rem' }}>🏆 {a}</span>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="sp-team-members">
                  <div className="sp-team-avatar-stack">
                    {Array.from({ length: Math.min(4, t.members) }).map((_, i) => (
                      <span key={i}>{String.fromCharCode(65 + i)}</span>
                    ))}
                  </div>
                  <span className="sp-team-count">{t.members}/{t.max}</span>
                </div>
                {t.accepting ? (
                  <button className="sp-btn sp-btn-primary" style={{ padding: '0.35rem 0.8rem', fontSize: '0.75rem' }}>Qo'shilish</button>
                ) : (
                  <span style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 600 }}>To'ldi</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Events */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">📅 Yaqinlashayotgan tadbirlar</h2>
        </div>
        {EVENTS.map((e, i) => (
          <div key={i} className="sp-event-card" tabIndex={0} role="article">
            <div className="sp-event-date-box">
              <span className="day">{e.day}</span>
              <span className="month">{e.month}</span>
            </div>
            <div style={{ flex: 1 }}>
              <div className="sp-event-title">{e.title}</div>
              <div className="sp-event-location">📍 {e.loc}</div>
            </div>
            <span className="sp-badge">{e.type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
