import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function EmployeeTraining({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📚 Xodimlar treningi</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1.5rem' }}>
      {[{ num: '8', label: 'Kurslar', color: '#b45309' },{ num: '45', label: 'Xodimlar', color: '#0ea5e9' },{ num: '82%', label: 'Tugallangan', color: '#10b981' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    {[{ emoji: '♿', name: 'Nogironlik xabardorligi 101', duration: '2 soat', enrolled: 42, completion: 95 },
      { emoji: '💬', name: 'Inklyuziv til', duration: '1 soat', enrolled: 38, completion: 88 },
      { emoji: '🤝', name: 'Moslashtirishlar', duration: '1.5 soat', enrolled: 35, completion: 72 },
      { emoji: '👥', name: 'Tarafkashliksiz yollash', duration: '2 soat', enrolled: 20, completion: 60 },
      { emoji: '🏢', name: 'PWD boshqaruvi', duration: '2 soat', enrolled: 12, completion: 50 },
      { emoji: '🛎️', name: 'PWD mijozlarga xizmat', duration: '1 soat', enrolled: 45, completion: 90 },
      { emoji: '🤲', name: 'PWD hamkasblar bilan ishlash', duration: '1.5 soat', enrolled: 40, completion: 85 },
      { emoji: '🚨', name: 'Favqulodda vaziyatlar', duration: '1 soat', enrolled: 45, completion: 92 },
    ].map(c => (
      <div key={c.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--biz-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0 }}>{c.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{c.name}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>⏱ {c.duration} · 👥 {c.enrolled} xodim</div>
          <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2, marginTop: '0.2rem', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${c.completion}%`, background: c.completion >= 80 ? '#10b981' : '#f59e0b', borderRadius: 2 }} /></div></div>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: c.completion >= 80 ? '#10b981' : '#f59e0b' }}>{c.completion}%</span></div>))}
  </div>);
}
