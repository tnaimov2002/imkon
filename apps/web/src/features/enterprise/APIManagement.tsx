import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function APIManagement({ onBack }: Props) {
  return (<div><button className="ent-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="ent-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🔌 API boshqaruvi</h1>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>🔑 API kalitlari</h2>
      {[{ name: 'Production', key: 'imkon_ent_pk_live_****7h2k', status: 'Faol', created: '2026-01-15' },
        { name: 'Staging', key: 'imkon_ent_pk_test_****9m3j', status: 'Faol', created: '2026-02-01' },
        { name: 'Development', key: 'imkon_ent_pk_dev_****4p1d', status: "To'xtatilgan", created: '2026-03-10' }
      ].map(k => (
        <div key={k.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--ent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.7rem', flexShrink: 0 }}>🔑</div>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{k.name}</div><div style={{ fontSize: '0.68rem', color: '#9ca3af', fontFamily: 'monospace' }}>{k.key}</div></div>
          <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.1rem 0.4rem', borderRadius: 6, background: k.status === 'Faol' ? '#d1fae5' : '#fee2e2', color: k.status === 'Faol' ? '#065f46' : '#991b1b' }}>{k.status}</span></div>))}
      <button className="ent-btn ent-btn-outline" style={{ width: '100%', fontSize: '0.78rem', marginTop: '0.3rem' }}>➕ Yangi kalit yaratish</button>
    </div>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>📈 Foydalanish statistikasi</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
        {[{ num: '145K', label: "So'rovlar/kun" },{ num: '23ms', label: 'O\'rtacha javob' },{ num: '99.9%', label: 'Uptime' }].map(s => (
          <div key={s.label} style={{ background: '#f1f5f9', borderRadius: '12px', padding: '0.6rem', textAlign: 'center' }}>
            <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#334155' }}>{s.num}</div>
            <div style={{ fontSize: '0.62rem', color: '#64748b' }}>{s.label}</div></div>))}
      </div>
    </div>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>🔗 Webhook'lar</h2>
      {[{ url: 'https://mehnat.uz/api/webhook', events: 'user.created, form.submitted', status: 'Faol' },
        { url: 'https://analytics.uzauto.uz/hook', events: 'training.completed', status: 'Faol' }
      ].map(w => (
        <div key={w.url} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem 0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.3rem', fontSize: '0.82rem' }}>
          <div style={{ fontWeight: 600, fontFamily: 'monospace', fontSize: '0.72rem', color: '#334155' }}>{w.url}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{w.events}</div></div>))}
    </div>
  </div>);
}
