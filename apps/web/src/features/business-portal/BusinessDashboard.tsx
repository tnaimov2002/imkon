import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function BusinessDashboard({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📊 Biznes paneli</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '12', label: 'Faol vakansiyalar', color: '#b45309' },{ num: '156', label: 'Jami arizalar', color: '#0ea5e9' },{ num: '8', label: 'Qabul qilingan', color: '#10b981' },{ num: '78%', label: 'Inklyuzivlik bali', color: '#8b5cf6' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="biz-section"><h2 className="biz-section-title" style={{ fontSize: '0.95rem' }}>📋 Faol vakansiyalar</h2>
      {[{ title: 'Frontend dasturchi', apps: 23, days: 5, status: 'Faol' },{ title: 'Dizayner', apps: 15, days: 12, status: 'Faol' },{ title: 'Ma\'lumotlar tahlilchisi', apps: 8, days: 3, status: 'Yangi' }].map(v => (
        <div key={v.title} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--biz-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }}>💼</div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{v.title}</div><div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{v.apps} ariza · {v.days} kun oldin</div></div>
          <span className="biz-badge biz-badge-green">{v.status}</span></div>))}
    </div>
    <div style={{ background: '#fffbeb', borderRadius: '14px', padding: '1rem', border: '1.5px solid #fde68a' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#92400e', marginBottom: '0.3rem' }}>💰 Oylik soliq tejami</h3>
      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#b45309' }}>4,500,000 UZS</div>
      <div style={{ fontSize: '0.72rem', color: '#d97706' }}>3 nogiron xodim uchun 50% soliq imtiyozi</div></div>
  </div>);
}
