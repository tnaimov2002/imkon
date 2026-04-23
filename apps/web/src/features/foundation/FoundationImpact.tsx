import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function FoundationImpact({ onBack }: Props) {
  return (<div><button className="fnd-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="fnd-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📊 Ta'sir ko'rsatkichlari</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '₿ 2.3B', label: 'Jamlangan mablag\'', color: '#be185d' },{ num: '1,200+', label: 'Benefitsiarlar', color: '#ec4899' },{ num: '92%', label: 'Dasturlarga', color: '#059669' },{ num: '8%', label: 'Admin xarajatlar', color: '#6b7280' },{ num: '15', label: 'Hamkorlar', color: '#0ea5e9' },{ num: '50', label: 'Stipendiyalar', color: '#f59e0b' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.75rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="fnd-section"><h2 className="fnd-section-title" style={{ fontSize: '0.95rem' }}>📈 Dasturlar bo'yicha taqsimot</h2>
      {[{ name: 'Stipendiyalar', amount: '500M', pct: 22, color: '#6366f1' },
        { name: 'Texnologiya kirischi', amount: '350M', pct: 15, color: '#0ea5e9' },
        { name: 'Accessibility grantlar', amount: '300M', pct: 13, color: '#10b981' },
        { name: 'Tadqiqot grantlari', amount: '400M', pct: 17, color: '#f59e0b' },
        { name: 'Favqulodda fond', amount: '200M', pct: 9, color: '#ef4444' },
        { name: 'Yetakchilik dasturi', amount: '150M', pct: 7, color: '#8b5cf6' },
        { name: 'Ijodkor grantlari', amount: '100M', pct: 4, color: '#ec4899' },
        { name: 'Admin', amount: '180M', pct: 8, color: '#94a3b8' },
      ].map(p => (
        <div key={p.name} style={{ marginBottom: '0.5rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.1rem' }}>
            <span style={{ fontWeight: 600 }}>{p.name}</span><span style={{ color: '#6b7280' }}>{p.amount} UZS ({p.pct}%)</span></div>
          <div style={{ height: 8, background: '#f3f4f6', borderRadius: 4, overflow: 'hidden' }}><div style={{ height: '100%', width: `${p.pct * 1.1}%`, background: p.color, borderRadius: 4 }} /></div>
        </div>))}
    </div>
    <div className="fnd-section"><h2 className="fnd-section-title" style={{ fontSize: '0.95rem' }}>🏆 Muvaffaqiyat hikoyalari</h2>
      {[{ name: "Dilnoza K.", story: "Stipendiya yordamida TDYU'da o'qishni tugatdi, hozir dasturchi bo'lib ishlaydi.", emoji: '👩‍💻' },
        { name: "Rustam M.", story: "Texnologiya granti bilan screen reader va noutbuk oldi, freelancer bo'ldi.", emoji: '💻' },
        { name: "Sarvinoz A.", story: "Favqulodda fond yordamida elektr kolyaska oldi, endi mustaqil harakatlanadi.", emoji: '♿' },
      ].map(s => (
        <div key={s.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <span style={{ fontSize: '1.3rem' }}>{s.emoji}</span>
          <div><div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.name}</div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280', lineHeight: 1.4 }}>{s.story}</div></div>
        </div>))}
    </div>
    <button className="fnd-btn fnd-btn-outline" style={{ width: '100%' }}>📥 Yillik hisobot yuklab olish (PDF)</button>
  </div>);
}
