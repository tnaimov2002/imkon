import { useState } from 'react';
import { ArrowLeft, Navigation, Wifi, Battery, Volume2, RotateCcw } from 'lucide-react';

interface Props { onBack: () => void; }

export function ARCameraView({ onBack }: Props) {
  const [isActive, setIsActive] = useState(false);
  const [destination, setDestination] = useState('');

  const DESTINATIONS = [
    { emoji: '🏥', name: "Toshkent shahar poliklinikasi", distance: "350m", time: "5 daqiqa" },
    { emoji: '🏫', name: "TDPU Bosh binosi", distance: "800m", time: "12 daqiqa" },
    { emoji: '🏪', name: "Korzinka supermarketi", distance: "200m", time: "3 daqiqa" },
    { emoji: '🏦', name: "Ipoteka banki filiali", distance: "500m", time: "7 daqiqa" },
    { emoji: '🚇', name: "Amir Temur metro bekati", distance: "600m", time: "9 daqiqa" },
  ];

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📸 AR Kamera ko'rinishi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Kamerangiz orqali real vaqtda yo'nalishlarni ko'ring</p>

      {!isActive ? (
        <>
          {/* Destination selector */}
          <div className="ar-section">
            <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📍 Manzilni tanlang</h2>
            {DESTINATIONS.map(d => (
              <button key={d.name} className={`ar-topic-row ${destination === d.name ? 'selected' : ''}`} onClick={() => setDestination(d.name)} style={{ width: '100%', textAlign: 'left', ...(destination === d.name ? { borderColor: '#22d3ee', background: '#ecfeff' } : {}) }}>
                <div style={{ fontSize: '1.5rem' }}>{d.emoji}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{d.name}</div>
                  <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{d.distance} · {d.time}</div>
                </div>
                {destination === d.name && <span className="ar-badge ar-badge-cyan">✓ Tanlangan</span>}
              </button>
            ))}
          </div>
          <button className="ar-btn ar-btn-primary" style={{ width: '100%' }} disabled={!destination} onClick={() => setIsActive(true)}>📸 AR navigatsiyani boshlash</button>
        </>
      ) : (
        <>
          {/* AR Viewport Simulation */}
          <div className="ar-viewport">
            <div className="ar-viewport-grid" />
            <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
              <div className="ar-direction-arrow">⬆️</div>
              <div className="ar-waypoint" style={{ margin: '1rem auto' }}>
                <Navigation size={20} style={{ color: '#00f5d4' }} />
              </div>
              <p style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.25rem' }}>To'g'riga yuring</p>
              <p style={{ fontSize: '0.85rem', opacity: 0.7 }}>120m keyin chapga buriling</p>
            </div>

            {/* HUD */}
            <div className="ar-hud">
              <div>
                <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>Manzil</div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>{destination.split(' ').slice(0, 2).join(' ')}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, fontSize: '1.1rem', color: '#00f5d4' }}>350m</div>
                <div style={{ fontSize: '0.65rem', opacity: 0.5 }}>qoldi</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.7rem', opacity: 0.5 }}>Vaqt</div>
                <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>~5 daq</div>
              </div>
            </div>
          </div>

          {/* AR Controls */}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="ar-btn ar-btn-outline" onClick={() => setIsActive(false)}><RotateCcw size={14} /> Boshidan</button>
            <button className="ar-btn ar-btn-outline"><Volume2 size={14} /> Ovozli</button>
            <button className="ar-btn ar-btn-primary" onClick={onBack}>✓ Tugatish</button>
          </div>

          {/* AR Info */}
          <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
            {[
              { icon: <Wifi size={14} />, label: 'GPS', value: 'Yaxshi' },
              { icon: <Battery size={14} />, label: 'Batareya', value: '78%' },
              { icon: <Navigation size={14} />, label: 'Kompas', value: 'Shimol' },
            ].map(s => (
              <div key={s.label} style={{ background: '#f8fafc', borderRadius: '10px', padding: '0.5rem', textAlign: 'center', fontSize: '0.72rem' }}>
                <div style={{ color: '#0e7490', display: 'flex', justifyContent: 'center', marginBottom: '0.2rem' }}>{s.icon}</div>
                <div style={{ color: '#9ca3af' }}>{s.label}</div>
                <div style={{ fontWeight: 700, color: '#111827' }}>{s.value}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
