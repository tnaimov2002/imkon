import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function EnterpriseDashboard({ onBack }: Props) {
  return (<div><button className="ent-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="ent-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📊 Enterprise boshqaruv paneli</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[{ num: '2,450', label: 'Foydalanuvchilar', color: '#334155' },{ num: '18', label: 'Faol modullar', color: '#6366f1' },{ num: '99.8%', label: 'Uptime', color: '#10b981' },{ num: '3', label: 'Tenant', color: '#f59e0b' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.4rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>🏢 Tenantlar</h2>
      {[{ name: 'O\'zbekiston Mehnat Vazirligi', users: 850, status: 'Faol', modules: 15 },
        { name: 'Toshkent Davlat Universiteti', users: 1200, status: 'Faol', modules: 12 },
        { name: 'UzAuto Motors', users: 400, status: 'Sinov', modules: 8 }
      ].map(t => (
        <div key={t.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--ent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }}>🏢</div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{t.name}</div><div style={{ fontSize: '0.72rem', color: '#6b7280' }}>👥 {t.users} foydalanuvchi · 📦 {t.modules} modul</div></div>
          <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '0.15rem 0.4rem', borderRadius: 6, background: t.status === 'Faol' ? '#d1fae5' : '#fef3c7', color: t.status === 'Faol' ? '#065f46' : '#92400e' }}>{t.status}</span></div>))}
    </div>
    <div style={{ background: '#f1f5f9', borderRadius: '14px', padding: '1rem', border: '1.5px solid #e2e8f0' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#334155', marginBottom: '0.25rem' }}>💳 Oylik daromad</h3>
      <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#1e293b' }}>$12,500</div>
      <div style={{ fontSize: '0.72rem', color: '#64748b' }}>3 tenant · MRR +15% o'sish</div></div>
  </div>);
}
