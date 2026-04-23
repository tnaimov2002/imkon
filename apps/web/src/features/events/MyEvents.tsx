import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function MyEvents({ onBack }: Props) {
  return (<div><button className="evt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="evt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🎫 Mening tadbirlarim</h1>
    <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#ea580c', marginBottom: '0.5rem' }}>📅 Kelgusi tadbirlar</h2>
    {[{ title: 'Haftalik jamoaviy uchrashuv', date: '2026-04-25 19:00', format: 'Virtual', code: 'EVT-8472' },
      { title: "Assistiv texnologiya ko'rgazmasi", date: '2026-05-10 09:00', format: 'Shaxsan', code: 'EVT-8501' },
    ].map(e => (
      <div key={e.code} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{e.title}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>📅 {e.date} · {e.format}</div></div>
        <span style={{ fontSize: '0.65rem', fontWeight: 600, color: '#065f46', background: '#d1fae5', padding: '0.15rem 0.4rem', borderRadius: '6px' }}>✓ Tasdiqlangan</span>
      </div>))}
    <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#6b7280', marginTop: '1rem', marginBottom: '0.5rem' }}>📂 O'tgan tadbirlar</h2>
    {[{ title: 'IT karyerasi vebinari', date: '2026-04-15', rating: 5 },
      { title: 'Haftalik uchrashuv #42', date: '2026-04-11', rating: 4 },
      { title: "Toshkent PWD networking", date: '2026-04-05', rating: 5 },
    ].map(e => (
      <div key={e.title} style={{ background: '#f9fafb', borderRadius: '12px', padding: '0.75rem', marginBottom: '0.35rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div><div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#6b7280' }}>{e.title}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>📅 {e.date}</div></div>
        <span style={{ fontSize: '0.72rem', color: '#f59e0b' }}>{'⭐'.repeat(e.rating)}</span>
      </div>))}
  </div>);
}
