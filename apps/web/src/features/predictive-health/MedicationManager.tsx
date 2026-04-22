import { ArrowLeft, Bell, Plus } from 'lucide-react';
interface Props { onBack: () => void; }

const MEDICATIONS = [
  { name: "Metformin", dose: "500mg", frequency: "Kuniga 2 marta", time: "08:00, 20:00", status: 'active', nextDose: "20:00", emoji: '💊' },
  { name: "Lisinopril", dose: "10mg", frequency: "Kuniga 1 marta", time: "08:00", status: 'active', nextDose: "Ertaga 08:00", emoji: '💊' },
  { name: "Vitamin D3", dose: "1000 IU", frequency: "Kuniga 1 marta", time: "Ertalab", status: 'active', nextDose: "Ertaga", emoji: '☀️' },
  { name: "Omega-3", dose: "1000mg", frequency: "Kuniga 1 marta", time: "Ovqat bilan", status: 'active', nextDose: "Ertaga", emoji: '🐟' },
  { name: "Paracetamol", dose: "500mg", frequency: "Kerak bo'lganda", time: "—", status: 'prn', nextDose: "—", emoji: '🌡️' },
];

const REMINDERS = [
  { time: '08:00', meds: ['Metformin 500mg', 'Lisinopril 10mg'], done: true },
  { time: '12:00', meds: ['Vitamin D3', 'Omega-3'], done: true },
  { time: '20:00', meds: ['Metformin 500mg'], done: false },
];

export function MedicationManager({ onBack }: Props) {
  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>💊 Dori boshqaruvi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Dori eslatmalari va dozalar boshqaruvi</p>

      {/* Today */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>⏰ Bugungi eslatmalar</h2>
        {REMINDERS.map((r, i) => (
          <div key={i} style={{ background: r.done ? '#f0fdf4' : 'white', borderRadius: '14px', padding: '0.75rem 1rem', border: `1.5px solid ${r.done ? '#a7f3d0' : '#fda4af'}`, marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: r.done ? '#d1fae5' : '#ffe4e6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {r.done ? '✅' : <Bell size={16} style={{ color: '#f43f5e' }} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.time}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{r.meds.join(', ')}</div>
            </div>
            {!r.done && <button className="ph-btn ph-btn-primary" style={{ padding: '0.3rem 0.8rem', fontSize: '0.75rem' }}>Qabul qildim</button>}
          </div>
        ))}
      </div>

      {/* Medications list */}
      <div className="ph-section">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
          <h2 className="ph-section-title" style={{ margin: 0 }}>📋 Dorilar ro'yxati</h2>
          <button className="ph-btn ph-btn-outline" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}><Plus size={12} /> Qo'shish</button>
        </div>
        {MEDICATIONS.map(m => (
          <div key={m.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ fontSize: '1.5rem' }}>{m.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{m.name} <span style={{ fontWeight: 400, color: '#6b7280' }}>{m.dose}</span></div>
              <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}>{m.frequency} · {m.time}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`ph-badge ${m.status === 'active' ? 'ph-badge-green' : 'ph-badge-amber'}`}>{m.status === 'active' ? '🟢 Faol' : '📌 Kerakli'}</span>
              <div style={{ fontSize: '0.65rem', color: '#9ca3af', marginTop: '0.15rem' }}>Keyingi: {m.nextDose}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
