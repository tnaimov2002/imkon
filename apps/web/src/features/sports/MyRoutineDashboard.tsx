/**
 * MyRoutineDashboard — Personal fitness hub with progress tracking
 */
import { useState } from 'react';
import { ArrowLeft, Flame, TrendingUp, Heart, Zap, Clock, Plus } from 'lucide-react';

interface Props { onBack: () => void; }

const STATS = [
  { icon: '🔥', label: 'Faol kunlar', value: '12/14', color: 'green' },
  { icon: '⏱️', label: 'Mashq vaqti', value: '340 daq', color: 'blue' },
  { icon: '💪', label: 'Kuch korsatkichi', value: '+18%', color: 'amber' },
  { icon: '❤️', label: "Kayfiyat o'rtachasi", value: '4.2/5', color: 'rose' },
];

const WEEKLY_PLAN = [
  { day: 'Dushanba', exercises: [{ name: "Yuqori tana kuchi", dur: '30 daq', done: true }, { name: "Cho'zilish", dur: '10 daq', done: true }] },
  { day: 'Seshanba', exercises: [{ name: "Suzish", dur: '45 daq', done: true }, { name: "Nafas mashqi", dur: '5 daq', done: true }] },
  { day: "Chorshanba", exercises: [{ name: "Dam olish kuni", dur: '—', done: true }] },
  { day: "Payshanba", exercises: [{ name: "Moslashtirilgan yoga", dur: '40 daq', done: false }, { name: "Meditatsiya", dur: '10 daq', done: false }] },
  { day: "Juma", exercises: [{ name: "Kuch mashqi", dur: '30 daq', done: false }, { name: "Kardio", dur: '20 daq', done: false }] },
  { day: 'Shanba', exercises: [{ name: "Jamoaviy basketbol", dur: '60 daq', done: false }] },
  { day: 'Yakshanba', exercises: [{ name: "Yengil sayr / dam olish", dur: '30 daq', done: false }] },
];

const PROGRESS_DATA = [
  { week: '1-hafta', minutes: 120 },
  { week: '2-hafta', minutes: 180 },
  { week: '3-hafta', minutes: 150 },
  { week: '4-hafta', minutes: 220 },
  { week: '5-hafta', minutes: 260 },
  { week: '6-hafta', minutes: 290 },
  { week: '7-hafta', minutes: 340 },
];

export function MyRoutineDashboard({ onBack }: Props) {
  const [selectedDay, setSelectedDay] = useState(3); // Thursday

  const maxMin = Math.max(...PROGRESS_DATA.map(d => d.minutes));

  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        📊 Shaxsiy mashq dasturim
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Sizning jismoniy taraqqiyotingiz va haftalik rejangiz
      </p>

      {/* Stats overview */}
      <div className="sp-routine-grid">
        {STATS.map(s => (
          <div key={s.label} className="sp-routine-stat">
            <div className={`sp-routine-stat-icon ${s.color}`}>{s.icon}</div>
            <div>
              <div className="sp-routine-stat-val">{s.value}</div>
              <div className="sp-routine-stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress chart */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title"><TrendingUp size={18} style={{ display: 'inline', verticalAlign: '-3px', marginRight: '0.4rem', color: '#059669' }} /> Haftalik progress</h2>
        </div>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '0.5rem', height: '120px' }}>
            {PROGRESS_DATA.map((d, i) => (
              <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem' }}>
                <span style={{ fontSize: '0.65rem', fontWeight: 700, color: '#059669' }}>{d.minutes}</span>
                <div style={{
                  width: '100%', maxWidth: '40px',
                  height: `${(d.minutes / maxMin) * 100}%`,
                  background: i === PROGRESS_DATA.length - 1 ? 'linear-gradient(180deg, #22c55e, #059669)' : '#d1fae5',
                  borderRadius: '8px', transition: 'height 0.5s',
                  minHeight: '8px',
                }} />
                <span style={{ fontSize: '0.6rem', color: '#9ca3af' }}>{d.week.replace('-hafta', 'H')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Weekly plan */}
      <div className="sp-section">
        <div className="sp-section-header">
          <h2 className="sp-section-title">📅 Haftalik reja</h2>
        </div>

        {/* Day pills */}
        <div className="sp-filters" style={{ marginBottom: '1rem' }}>
          {WEEKLY_PLAN.map((d, i) => (
            <button
              key={d.day}
              className={`sp-filter-chip ${selectedDay === i ? 'active' : ''}`}
              onClick={() => setSelectedDay(i)}
            >
              {d.day.slice(0, 3)}
            </button>
          ))}
        </div>

        {/* Exercises for selected day */}
        <div className="sp-workout-list">
          {WEEKLY_PLAN[selectedDay]?.exercises.map((ex, i) => (
            <div key={i} className={`sp-workout-item ${ex.done ? 'completed' : ''}`}>
              <div className={`sp-workout-check ${ex.done ? 'done' : ''}`}>
                {ex.done && '✓'}
              </div>
              <div>
                <div className="sp-workout-name">{ex.name}</div>
                <div className="sp-workout-detail">{WEEKLY_PLAN[selectedDay]?.day}</div>
              </div>
              <span className="sp-workout-dur">{ex.dur}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Quick add */}
      <button className="sp-btn sp-btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
        <Plus size={16} /> Mashq qo'shish
      </button>
    </div>
  );
}
