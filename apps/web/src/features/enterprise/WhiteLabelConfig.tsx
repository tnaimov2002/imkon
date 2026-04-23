import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function WhiteLabelConfig({ onBack }: Props) {
  return (<div><button className="ent-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="ent-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🎨 White-label sozlash</h1>
    <div className="ent-section">
      <h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>🏷️ Brending</h2>
      {[{ label: 'Platforma nomi', value: 'O\'zbekiston Inklyuziv' },{ label: 'Domain', value: 'inclusive.mehnat.uz' },{ label: 'Logo URL', value: 'https://mehnat.uz/logo.svg' }].map(f => (
        <div key={f.label} style={{ marginBottom: '0.5rem' }}>
          <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '0.15rem' }}>{f.label}</label>
          <input style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} defaultValue={f.value} /></div>))}
    </div>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>🎨 Rang sxemasi</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.5rem' }}>
        {[{ name: 'Asosiy', color: '#1e40af' },{ name: 'Ikkinchi', color: '#0d9488' },{ name: 'Aksent', color: '#f59e0b' },{ name: 'Fon', color: '#f8fafc' }].map(c => (
          <div key={c.name} style={{ textAlign: 'center' }}>
            <div style={{ width: '100%', height: 40, background: c.color, borderRadius: 10, marginBottom: '0.2rem', border: '1.5px solid #e5e7eb' }} />
            <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>{c.name}</div></div>))}
      </div>
    </div>
    <div className="ent-section"><h2 className="ent-section-title" style={{ fontSize: '0.95rem' }}>📦 Modul tanlash</h2>
      {['Ta\'lim','Ish','Salomatlik','Sport','Madaniyat','Hujjat yordamchisi','Raqamli dublyor','Biznes portal'].map(m => (
        <div key={m} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.25rem 0', fontSize: '0.82rem' }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, border: '1.5px solid #475569', background: '#f1f5f9' }} /> {m}</div>))}
    </div>
    <button className="ent-btn ent-btn-primary" style={{ width: '100%' }}>💾 Saqlash va deploy qilish</button>
  </div>);
}
