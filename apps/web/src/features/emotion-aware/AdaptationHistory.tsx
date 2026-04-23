import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const HISTORY = [
  { date: 'Bugun', items: [
    { time: '14:30', type: "Dam olish taklifi", reason: '4+ soat uzluksiz ish', state: '😴 Charchagan', accepted: false, feedback: 'Men yaxshi edim' },
    { time: '14:20', type: 'Ranglar yumshatildi', reason: "Ko'z charchoq signali", state: '😴 Charchagan', accepted: true, feedback: null },
    { time: '14:15', type: 'Matn kattalashtirildi', reason: 'Charchoq aniqlandi', state: '😴 Charchagan', accepted: true, feedback: null },
    { time: '11:30', type: 'Yordam taklifi', reason: "Sahifada uzoq turish", state: '😰 Xavotirli', accepted: true, feedback: 'Foydali edi' },
  ]},
  { date: 'Kecha', items: [
    { time: '16:00', type: 'Sodda rejim', reason: "Ko'p sahifa almashtirish", state: '😵 Toliqish', accepted: true, feedback: null },
    { time: '15:30', type: "Tanaffus taklifi", reason: '3+ soat uzluksiz', state: '😴 Charchagan', accepted: true, feedback: 'Kerakli edi' },
    { time: '10:00', type: 'Nafas mashqi taklifi', reason: 'Stress signallari', state: '😰 Xavotirli', accepted: false, feedback: null },
  ]},
  { date: '3 kun oldin', items: [
    { time: '13:00', type: "Fokus rejimi", reason: "Bir vazifaga uzoq e'tibor", state: '🎯 Diqqatli', accepted: true, feedback: null },
  ]},
];

export function AdaptationHistory({ onBack }: Props) {
  return (
    <div>
      <button className="emo-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📜 Moslashuv tarixi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Qanday moslashuvlar qo'llanilgani va fikr-mulohazalar</p>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[
          { num: '8', label: 'Jami', color: '#6d28d9' },
          { num: '6', label: 'Qabul qilingan', color: '#10b981' },
          { num: '2', label: 'Rad etilgan', color: '#f43f5e' },
          { num: '75%', label: 'Qabul %', color: '#0ea5e9' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
            <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {HISTORY.map(day => (
        <div key={day.date} className="emo-section">
          <h2 className="emo-section-title" style={{ fontSize: '0.9rem' }}>📅 {day.date}</h2>
          {day.items.map((item, i) => (
            <div key={i} style={{ background: item.accepted ? '#f0fdf4' : '#fef3c7', borderRadius: '12px', padding: '0.75rem 0.85rem', marginBottom: '0.4rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.2rem' }}>
                <span>{item.accepted ? '✅' : '❌'}</span>
                <span style={{ fontWeight: 700, fontSize: '0.85rem', flex: 1 }}>{item.type}</span>
                <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{item.time}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                Holat: {item.state} · Sabab: {item.reason}
              </div>
              {item.feedback && (
                <div style={{ fontSize: '0.72rem', color: '#6d28d9', marginTop: '0.15rem', fontStyle: 'italic' }}>
                  💬 "{item.feedback}"
                </div>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
