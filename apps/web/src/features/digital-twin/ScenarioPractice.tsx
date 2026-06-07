import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const SCENARIOS = [
  { cat: '🏥 Tibbiy', items: [
    { id: 1, name: "Shifokorga simptomlarni tushuntirish", diff: "O'rta", time: '10 min' },
    { id: 2, name: "Davolanish rejasi haqida so'rash", diff: 'Qiyin', time: '15 min' },
    { id: 3, name: "Ruhiy salomatlik haqida gaplashish", diff: 'Qiyin', time: '15 min' },
  ]},
  { cat: '💼 Ish', items: [
    { id: 4, name: "Ish intervyusi mashqi", diff: "O'rta", time: '20 min' },
    { id: 5, name: "Maosh muzokarasi", diff: 'Qiyin', time: '15 min' },
    { id: 6, name: "Moslashtirishlarni so'rash", diff: 'Oson', time: '10 min' },
    { id: 7, name: "Hamkasblar bilan nizoni hal qilish", diff: "O'rta", time: '12 min' },
  ]},
  { cat: '⚖️ Huquqiy', items: [
    { id: 8, name: "Politsiya bilan muloqot", diff: 'Qiyin', time: '10 min' },
    { id: 9, name: "Huquqlaringizni himoya qilish", diff: "O'rta", time: '12 min' },
  ]},
  { cat: '🫂 Ijtimoiy', items: [
    { id: 10, name: "Tanishuvda nogironlik haqida gapirish", diff: "O'rta", time: '10 min' },
    { id: 11, name: "Oilaga ehtiyojlaringizni tushuntirish", diff: 'Oson', time: '8 min' },
    { id: 12, name: "Nojo'ya gaplarga javob berish", diff: 'Qiyin', time: '10 min' },
  ]},
];

export function ScenarioPractice({ onBack }: Props) {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div>
      <button className="twin-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🎭 Stsenariy mashqi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>50+ hayotiy stsenariyda mashq qiling — AI realitik muhit yaratadi</p>

      {active === null ? (
        SCENARIOS.map(cat => (
          <div key={cat.cat} className="twin-section">
            <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>{cat.cat}</h2>
            {cat.items.map(s => (
              <div key={s.id} onClick={() => setActive(s.id)} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.75rem', alignItems: 'center', cursor: 'pointer' }} tabIndex={0}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--twin-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }}>🎭</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{s.name}</div>
                  <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>Qiyinlik: {s.diff} · ⏱ {s.time}</div>
                </div>
                <span className="twin-badge twin-badge-teal">Mashq</span>
              </div>
            ))}
          </div>
        ))
      ) : (
        <div>
          <button className="twin-back" onClick={() => setActive(null)}>← Stsenariylar</button>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #99f6e4', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>🎭 Mashq suhbati</h3>
            <div style={{ background: '#f0fdfa', borderRadius: '12px', padding: '0.85rem', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: '#0f766e', marginBottom: '0.3rem', fontWeight: 600 }}>🤖 AI (shifokor rolida):</div>
              <div style={{ fontSize: '0.85rem', color: '#111827' }}>Assalomu alaykum. Bugungi kelishingizdan maqsadingiz nima? Qanday muammo bilan keldingiz?</div>
            </div>
            <div style={{ background: '#f5f3ff', borderRadius: '12px', padding: '0.85rem', marginBottom: '0.75rem' }}>
              <div style={{ fontSize: '0.78rem', color: '#6d28d9', marginBottom: '0.3rem', fontWeight: 600 }}>🧑 Siz:</div>
              <div style={{ fontSize: '0.85rem', color: '#111827' }}>Salom, doktor. Oxirgi haftada boshim og'riydi va kechasi uxlay olmayapman...</div>
            </div>
            <div style={{ background: '#f0fdfa', borderRadius: '12px', padding: '0.85rem' }}>
              <div style={{ fontSize: '0.78rem', color: '#0f766e', marginBottom: '0.3rem', fontWeight: 600 }}>🤖 AI (shifokor rolida):</div>
              <div style={{ fontSize: '0.85rem', color: '#111827' }}>Tushundim. Qachondan beri? Dori-darmon qabul qilayapsizmi?</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="twin-btn twin-btn-primary" style={{ flex: 1 }}>💬 Javob yozish</button>
            <button className="twin-btn twin-btn-outline" style={{ flex: 1 }}>🔄 Qayta boshlash</button>
          </div>
        </div>
      )}
    </div>
  );
}
