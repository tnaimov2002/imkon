import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function WorkplaceAudit({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🔍 Ish joyi auditi</h1>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #fde68a', marginBottom: '1rem', textAlign: 'center' }}>
      <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#b45309' }}>78<span style={{ fontSize: '1rem' }}>/100</span></div>
      <div style={{ fontSize: '0.82rem', color: '#92400e', fontWeight: 600 }}>Umumiy qulaylik bali</div></div>
    {[{ cat: '🏗️ Fizik qulaylik', score: 82, items: ['Kirish joyi — ♿ rampasi bor', 'Lift — barcha qavatlar', 'Hojatxona — 1 ta qulay'] },
      { cat: '💻 Raqamli qulaylik', score: 65, items: ['Veb-sayt — qisman qulay', 'Ichki tizimlar — takomillashtirish kerak', 'Aloqa vositalari — Zoom, chat'] },
      { cat: '📜 Siyosat', score: 90, items: ['Moslashuv siyosati — bor', 'Anti-diskriminatsiya — bor', 'PWD fikr kanallari — bor'] },
      { cat: '🫂 Madaniyat', score: 75, items: ['Rahbariyat trenigi — o\'tilgan', 'Xabardarlik — yillik tadbir', 'PWD xodimlar — 3%'] }
    ].map(c => (
      <div key={c.cat} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{c.cat}</span>
          <span style={{ fontWeight: 800, fontSize: '0.9rem', color: c.score >= 80 ? '#10b981' : c.score >= 60 ? '#f59e0b' : '#ef4444' }}>{c.score}/100</span></div>
        {c.items.map(i => <div key={i} style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.15rem' }}>• {i}</div>)}</div>))}
  </div>);
}
