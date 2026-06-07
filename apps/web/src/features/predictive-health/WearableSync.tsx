import { ArrowLeft, Bluetooth, Wifi } from 'lucide-react';
interface Props { onBack: () => void; }

const DEVICES = [
  { name: 'Mi Band 8', type: 'Fitness treker', status: 'connected', battery: 72, data: ['Yurak urishi', 'Qadamlar', 'Uyqu'], emoji: '⌚', lastSync: '5 daqiqa oldin' },
  { name: 'Omron M3', type: 'Qon bosimi o\'lchagich', status: 'connected', battery: 85, data: ['Sistolik', 'Diastolik', 'Puls'], emoji: '🩺', lastSync: '1 soat oldin' },
  { name: 'Accu-Chek', type: 'Glyukometr', status: 'disconnected', battery: 0, data: ['Qand darajasi'], emoji: '💉', lastSync: '3 kun oldin' },
  { name: 'Withings Scale', type: 'Smart tarozi', status: 'connected', battery: 90, data: ['Vazn', 'BMI', 'Yog\' miqdori'], emoji: '⚖️', lastSync: '2 soat oldin' },
];

const COMPATIBLE = [
  { brand: 'Apple', devices: ['Apple Watch Series 5+', 'AirPods Pro (Eshitish)'], emoji: '🍏' },
  { brand: 'Samsung', devices: ['Galaxy Watch 4+', 'Galaxy Fit 2+'], emoji: '📱' },
  { brand: 'Xiaomi', devices: ['Mi Band 7+', 'Mi Watch S1+'], emoji: '🔴' },
  { brand: 'Huawei', devices: ['Watch GT 3+', 'Band 8'], emoji: '🟡' },
];

export function WearableSync({ onBack }: Props) {
  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>⌚ Qurilma sinxronlash</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Smart qurilmalardan salomatlik ma'lumotlarini oling</p>

      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>📡 Ulangan qurilmalar</h2>
        {DEVICES.map(d => (
          <div key={d.name} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: `1.5px solid ${d.status === 'connected' ? '#a7f3d0' : '#fecdd3'}`, marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ fontSize: '1.8rem' }}>{d.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{d.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{d.type}</div>
              <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap', marginTop: '0.2rem' }}>
                {d.data.map(dd => <span key={dd} className="ph-badge ph-badge-blue">{dd}</span>)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`ph-badge ${d.status === 'connected' ? 'ph-badge-green' : 'ph-badge-rose'}`}>{d.status === 'connected' ? '🟢 Ulangan' : '🔴 Uzilgan'}</span>
              {d.battery > 0 && <div style={{ fontSize: '0.65rem', color: '#9ca3af', marginTop: '0.15rem' }}>🔋 {d.battery}%</div>}
              <div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>{d.lastSync}</div>
            </div>
          </div>
        ))}
        <button className="ph-btn ph-btn-primary" style={{ width: '100%' }}><Bluetooth size={14} /> Yangi qurilma qo'shish</button>
      </div>

      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>✅ Mos qurilmalar</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.6rem' }}>
          {COMPATIBLE.map(c => (
            <div key={c.brand} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1px solid #f3f4f6' }}>
              <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center', marginBottom: '0.3rem' }}>
                <span style={{ fontSize: '1.1rem' }}>{c.emoji}</span>
                <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>{c.brand}</span>
              </div>
              {c.devices.map(d => <div key={d} style={{ fontSize: '0.72rem', color: '#6b7280' }}>• {d}</div>)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
