import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const VITALS = [
  { emoji: '❤️', label: 'Yurak urishi', value: '72', unit: 'bpm', trend: '↓2', trendColor: '#10b981', color: '#ffe4e6', range: 'Normal (60-100)' },
  { emoji: '🩸', label: 'Qon bosimi', value: '120/80', unit: 'mmHg', trend: '→', trendColor: '#6b7280', color: '#dbeafe', range: 'Normal (<120/80)' },
  { emoji: '🫁', label: 'Kislorod', value: '98', unit: '%', trend: '→', trendColor: '#6b7280', color: '#d1fae5', range: 'Normal (95-100%)' },
  { emoji: '🌡️', label: 'Harorat', value: '36.6', unit: '°C', trend: '→', trendColor: '#6b7280', color: '#fef3c7', range: 'Normal (36.1-37.2)' },
  { emoji: '⚖️', label: 'Vazn', value: '72.5', unit: 'kg', trend: '↓0.3', trendColor: '#10b981', color: '#ede9fe', range: 'BMI: 23.4 (Normal)' },
  { emoji: '💧', label: 'Qand', value: '5.2', unit: 'mmol/L', trend: '→', trendColor: '#6b7280', color: '#fce7f3', range: 'Normal (3.9-5.6)' },
];

const WEEKLY_HEART = [68, 72, 75, 70, 73, 71, 72];
const DAYS = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sh', 'Ya'];

export function HealthDashboard({ onBack }: Props) {
  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📊 Salomatlik paneli</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Barcha hayotiy ko'rsatkichlaringiz</p>

      {/* Health Score */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem', display: 'flex', gap: '1.25rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <div className="ph-score-ring" style={{ background: 'conic-gradient(#10b981 0deg, #10b981 280deg, #e5e7eb 280deg)', flexShrink: 0 }}>
          <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: '#10b981' }}>78</div>
            <div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>/ 100</div>
          </div>
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>Umumiy salomatlik bahosi</div>
          <div style={{ fontSize: '0.82rem', color: '#10b981', fontWeight: 600 }}>✅ Yaxshi holat</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.25rem' }}>Suv istamol qilishni oshiring va harakatlanishni ko'paytiring</div>
        </div>
      </div>

      {/* Vitals grid */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>💓 Hayotiy ko'rsatkichlar</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '0.6rem' }}>
          {VITALS.map(v => (
            <div key={v.label} className="ph-vital">
              <div className="ph-vital-icon" style={{ background: v.color }}>{v.emoji}</div>
              <div style={{ flex: 1 }}>
                <div className="ph-vital-label">{v.label}</div>
                <div className="ph-vital-value">{v.value} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#9ca3af' }}>{v.unit}</span></div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{v.range}</div>
              </div>
              <div className="ph-vital-trend" style={{ color: v.trendColor }}>{v.trend}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly heart rate chart */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>📈 Haftalik yurak urishi</h2>
        <div className="ph-chart">
          {WEEKLY_HEART.map((v, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, gap: '0.2rem' }}>
              <div style={{ fontSize: '0.6rem', color: '#6b7280' }}>{v}</div>
              <div className="ph-chart-bar" style={{ height: `${(v - 60) * 6}px`, background: 'var(--ph-gradient)', width: '100%' }} />
              <div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>{DAYS[i]}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
