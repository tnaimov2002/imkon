import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function ComplianceReporting({ onBack }: Props) {
  return (<div><button className="ent-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="ent-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📋 Muvofiqlik hisoboti</h1>
    <div style={{ background: '#d1fae5', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #a7f3d0', marginBottom: '1.5rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#065f46' }}>92<span style={{ fontSize: '1rem' }}>/100</span></div>
      <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#10b981' }}>Muvofiqlik bali — "Yaxshi"</div></div>
    {[{ cat: '📊 Ish o\'rinlari kvotasi (3%)', score: 100, detail: 'Bajarilgan: 45 nogiron / 1500 xodim = 3%', status: 'pass' },
      { cat: '♿ WCAG 2.2 AAA', score: 88, detail: 'Veb-sayt va ichki tizimlar — qisman mos', status: 'warning' },
      { cat: '📝 Siyosat hujjatlari', score: 95, detail: "Moslashuv, anti-diskriminatsiya, ko'mak siyosatlari", status: 'pass' },
      { cat: '📚 Xodimlar trening', score: 82, detail: "82% xodim treningdan o'tgan", status: 'warning' },
      { cat: '🏗️ Fizik qulaylik', score: 95, detail: 'Barcha binolar rampali, liftli', status: 'pass' },
    ].map(c => (
      <div key={c.cat} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: `1.5px solid ${c.status === 'pass' ? '#a7f3d0' : '#fde68a'}`, marginBottom: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{c.cat}</span>
          <span style={{ fontWeight: 800, fontSize: '0.85rem', color: c.score >= 90 ? '#10b981' : '#f59e0b' }}>{c.score}%</span></div>
        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.detail}</div></div>))}
    <button className="ent-btn ent-btn-outline" style={{ width: '100%', marginTop: '0.5rem' }}>📥 Hisobotni yuklab olish (PDF)</button>
  </div>);
}
