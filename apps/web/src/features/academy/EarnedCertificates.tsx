import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function EarnedCertificates({ onBack }: Props) {
  return (<div><button className="acad-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="acad-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🏆 Sertifikatlarim</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.5rem', marginBottom: '1.5rem' }}>
      {[{ num: '1', label: 'Olingan', color: '#047857' },{ num: '3', label: 'Davom etilmoqda', color: '#0ea5e9' }].map(s => (
        <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
          <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div></div>))}
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>✅ Olingan sertifikatlar</h2>
      <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '2px solid #10b981', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -10, right: -10, fontSize: '4rem', opacity: 0.05 }}>🏆</div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ width: 60, height: 60, borderRadius: 14, background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>🏆</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>O'z-o'zini himoya qilish asoslari</div>
            <div style={{ fontSize: '0.75rem', color: '#059669', fontWeight: 600 }}>IMKON Academy sertifikati</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280', marginTop: '0.1rem' }}>Olingan: 2026-04-15 · #IMKON-CERT-2026-0001</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
          <button className="acad-btn acad-btn-primary" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>📥 PDF yuklab olish</button>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>🔗 Ulashish</button>
          <button className="acad-btn acad-btn-outline" style={{ fontSize: '0.72rem', padding: '0.3rem 0.6rem' }}>📱 QR kod</button>
        </div>
      </div>
    </div>
    <div className="acad-section"><h2 className="acad-section-title" style={{ fontSize: '0.95rem' }}>📚 Davom etilayotgan</h2>
      {[{ emoji: '⚖️', title: 'PWD huquqlari', progress: 22 },{ emoji: '💻', title: 'Komputer asoslari', progress: 65 },{ emoji: '🧠', title: 'Ruhiy chidamlilik', progress: 10 }].map(c => (
        <div key={c.title} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '1.2rem' }}>{c.emoji}</span>
          <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{c.title}</div>
            <div className="acad-progress" style={{ marginTop: '0.15rem' }}><div className="acad-progress-bar" style={{ width: `${c.progress}%` }} /></div></div>
          <span style={{ fontSize: '0.72rem', color: '#6b7280', fontWeight: 600 }}>{c.progress}%</span></div>))}
    </div>
  </div>);
}
