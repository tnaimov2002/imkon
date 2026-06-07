import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function TaxBenefits({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>💰 Soliq imtiyozlari kalkulyatori</h1>
    <div style={{ background: '#fffbeb', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #fde68a', marginBottom: '1.5rem', textAlign: 'center' }}>
      <div style={{ fontSize: '0.82rem', color: '#92400e', marginBottom: '0.25rem' }}>Yillik soliq tejami</div>
      <div style={{ fontSize: '2rem', fontWeight: 800, color: '#b45309' }}>54,000,000 UZS</div>
      <div style={{ fontSize: '0.75rem', color: '#d97706' }}>3 nogiron xodim · 50% soliq imtiyozi</div></div>
    <div className="biz-section"><h2 className="biz-section-title" style={{ fontSize: '0.95rem' }}>👥 Xodimlar bo'yicha tahlil</h2>
      {[{ name: 'Rustamov A.', group: 'II guruh', salary: '6,000,000', tax_saved: '18,000,000' },
        { name: 'Karimova D.', group: 'III guruh', salary: '5,000,000', tax_saved: '15,000,000' },
        { name: 'Toshmatov B.', group: 'I guruh', salary: '7,000,000', tax_saved: '21,000,000' }
      ].map(e => (
        <div key={e.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1rem' }}>👤</span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{e.name}</div><div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{e.group} · Maosh: {e.salary} UZS/yil</div></div>
          <div style={{ textAlign: 'right' }}><div style={{ fontWeight: 800, fontSize: '0.82rem', color: '#10b981' }}>-{e.tax_saved}</div><div style={{ fontSize: '0.6rem', color: '#9ca3af' }}>UZS tejam</div></div></div>))}
    </div>
    <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>📊 Ko'p yillik prognoz</h3>
      {['2026: 54,000,000 UZS','2027: 108,000,000 UZS','2028: 162,000,000 UZS'].map(y => (
        <div key={y} style={{ fontSize: '0.82rem', color: '#374151', marginBottom: '0.2rem' }}>📈 {y}</div>))}
    </div>
  </div>);
}
