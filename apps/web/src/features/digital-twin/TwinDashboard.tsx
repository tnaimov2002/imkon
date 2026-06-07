import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function TwinDashboard({ onBack }: Props) {
  return (
    <div>
      <button className="twin-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📊 Dublyor paneli — sizning AI ko'zgugingiz</h1>

      {/* Twin summary */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #99f6e4', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--twin-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🧑</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1rem' }}>Sizning AI dublyoringiz</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Oxirgi yangilash: bugun, 14:30</div>
          </div>
        </div>
        <div style={{ background: '#f0fdfa', borderRadius: '12px', padding: '0.85rem', fontSize: '0.82rem', color: '#115e59', lineHeight: 1.6, fontStyle: 'italic' }}>
          "Siz texnologiyaga qiziquvchi, 38 yoshli erkaksiz. II guruh nogironligi bor. IT sohasida 5 yillik tajribangiz bor. Dasturlash, dizayn va tillarni o'rganish sizning kuchli tomonlaringiz. Oila — asosiy qadryatingiz. Siz rasman, lekin do'stona gaplashasiz."
        </div>
      </div>

      {/* Key facts */}
      <div className="twin-section">
        <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>📌 Asosiy faktlar</h2>
        <div style={{ display: 'grid', gap: '0.4rem' }}>
          {[
            { label: 'Kasb', value: 'Dasturchi', emoji: '💻' },
            { label: 'Tajriba', value: '5 yil', emoji: '📆' },
            { label: 'Nogironlik', value: 'II guruh — eshitish', emoji: '♿' },
            { label: 'Kuchli tomonlar', value: 'IT, kreativlik, sabr', emoji: '💪' },
            { label: "O'sish sohasi", value: "Jamoat oldida gapirish", emoji: '🎯' },
            { label: 'Qadryat', value: 'Oila, mustaqillik', emoji: '❤️' },
          ].map(f => (
            <div key={f.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem 0.85rem', border: '1.5px solid #f3f4f6', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '1rem' }}>{f.emoji}</span>
              <span style={{ fontSize: '0.78rem', color: '#6b7280', minWidth: 80 }}>{f.label}:</span>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#111827' }}>{f.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent patterns */}
      <div className="twin-section">
        <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>📈 So'nggi naqshlar</h2>
        {[
          { emoji: '🎯', text: "Siz so'nggi haftada yangi texnologiyalarni o'rganishga ko'p vaqt sarflayapsiz", type: 'positive' },
          { emoji: '💤', text: "Uyqu jadvalingiz barqaror — yaxshi belgi", type: 'positive' },
          { emoji: '⚠️', text: "Ijtimoiy faolligingiz kamaygan — yangi tanishlardan cho'chimaysizmi?", type: 'caution' },
        ].map((p, i) => (
          <div key={i} style={{ background: p.type === 'positive' ? '#f0fdf4' : '#fef3c7', borderRadius: '12px', padding: '0.6rem 0.85rem', marginBottom: '0.3rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start', fontSize: '0.82rem' }}>
            <span>{p.emoji}</span>
            <span style={{ color: p.type === 'positive' ? '#065f46' : '#92400e' }}>{p.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
