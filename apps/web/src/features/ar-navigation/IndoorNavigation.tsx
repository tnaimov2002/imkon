import { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; }

const FLOORS = [
  { floor: 1, name: "1-qavat", rooms: ['Qabul', 'Kutish zali', 'Hojatxona ♿', 'Dorixona', 'Lift', 'Rampa'], a11y: ['♿ Rampa', '🛗 Lift'] },
  { floor: 2, name: "2-qavat", rooms: ['Pediatriya', 'Terapiya', 'Laboratoriya', 'Lift'], a11y: ['🛗 Lift', '📏 Keng koridor'] },
  { floor: 3, name: "3-qavat", rooms: ['Jarrohlik', 'Rentgen', 'MRT', 'Lift'], a11y: ['🛗 Lift'] },
];

const BUILDINGS = [
  { emoji: '🏥', name: "Toshkent shahar poliklinikasi", floors: 3, a11y_score: 4.2 },
  { emoji: '🏫', name: "TDPU Bosh binosi", floors: 4, a11y_score: 3.8 },
  { emoji: '🏢', name: "Huquqni himoya qilish markazi", floors: 2, a11y_score: 4.5 },
  { emoji: '🏬', name: "Tashkent City Mall", floors: 5, a11y_score: 4.7 },
];

export function IndoorNavigation({ onBack }: Props) {
  const [selectedBuilding, setSelectedBuilding] = useState<number | null>(null);
  const [selectedFloor, setSelectedFloor] = useState(0);

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏢 Bino ichidagi navigatsiya</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Qavatma-qavat xarita va yo'nalishlar</p>

      {selectedBuilding === null ? (
        <div className="ar-section">
          <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>🏗️ Binoni tanlang</h2>
          {BUILDINGS.map((b, i) => (
            <button key={b.name} className="ar-topic-row" onClick={() => setSelectedBuilding(i)} style={{ width: '100%', textAlign: 'left' }}>
              <div style={{ fontSize: '1.8rem' }}>{b.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{b.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.floors} qavat</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#0e7490' }}>♿ {b.a11y_score}</div>
                <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>qulaylik</div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <>
          <button className="ar-back" onClick={() => setSelectedBuilding(null)} style={{ marginBottom: '0.5rem' }}>
            <ArrowLeft size={14} /> {BUILDINGS[selectedBuilding]?.name}
          </button>

          {/* Floor selector */}
          <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem' }}>
            {FLOORS.map((f, i) => (
              <button key={f.floor} className={`ar-btn ${selectedFloor === i ? 'ar-btn-primary' : 'ar-btn-outline'}`} onClick={() => setSelectedFloor(i)} style={{ flex: 1, fontSize: '0.8rem', padding: '0.5rem' }}>{f.name}</button>
            ))}
          </div>

          {/* Indoor Map */}
          <div className="ar-map">
            <div className="ar-map-header">
              <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{FLOORS[selectedFloor]?.name} — {BUILDINGS[selectedBuilding]?.name}</span>
              <span className="ar-badge ar-badge-neon">Jonli</span>
            </div>
            <div className="ar-map-body">
              {/* Simulated floor plan */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                {FLOORS[selectedFloor]?.rooms.map((room, i) => (
                  <div key={room} style={{ background: room.includes('Lift') ? 'linear-gradient(135deg, #dbeafe, #bfdbfe)' : room.includes('♿') ? 'linear-gradient(135deg, #d1fae5, #a7f3d0)' : '#f8fafc', borderRadius: '10px', padding: '0.75rem', textAlign: 'center', border: '1px solid #e5e7eb', cursor: 'pointer', transition: 'all 0.2s' }}>
                    <div style={{ fontSize: '1.2rem', marginBottom: '0.2rem' }}>{room.includes('Lift') ? '🛗' : room.includes('♿') ? '♿' : room.includes('Rampa') ? '📐' : '🚪'}</div>
                    <div style={{ fontWeight: 600, fontSize: '0.72rem', color: '#374151' }}>{room}</div>
                  </div>
                ))}
              </div>

              {/* Path visualization */}
              <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', gap: '0.3rem', justifyContent: 'center' }}>
                <div className="ar-path-point ar-path-start" style={{ position: 'static' }} />
                <div style={{ height: 2, flex: 1, background: 'linear-gradient(90deg, #10b981, #22d3ee)', maxWidth: 120, borderRadius: 1 }} />
                <div className="ar-path-point ar-path-waypoint" style={{ position: 'static' }} />
                <div style={{ height: 2, flex: 1, background: 'linear-gradient(90deg, #22d3ee, #ef4444)', maxWidth: 120, borderRadius: 1 }} />
                <div className="ar-path-point ar-path-end" style={{ position: 'static' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                <span>Kirish</span><span>Lift</span><span>Manzil</span>
              </div>
            </div>
          </div>

          {/* Accessibility features */}
          <div style={{ marginTop: '1rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {FLOORS[selectedFloor]?.a11y.map(a => <span key={a} className="ar-badge ar-badge-green">{a}</span>)}
          </div>

          <button className="ar-btn ar-btn-neon" style={{ width: '100%', marginTop: '1rem' }}>📸 AR navigatsiyani boshlash</button>
        </>
      )}
    </div>
  );
}
