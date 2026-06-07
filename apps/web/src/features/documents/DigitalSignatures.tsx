import { ArrowLeft, Key, Shield, PenTool } from 'lucide-react';
interface Props { onBack: () => void; }

export function DigitalSignatures({ onBack }: Props) {
  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>✍️ Raqamli imzo boshqaruvi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>E-imzo va raqamli imzo xizmatlari</p>

      <div className="doc-section">
        <h2 className="doc-section-title" style={{ fontSize: '0.95rem' }}>🔐 Imzo usullari</h2>
        {[
          { emoji: '🖊️', title: "Ekranda imzolash", desc: "Barmoq yoki sichqoncha bilan raqamli imzo yarating", status: 'active', action: "Imzo yaratish" },
          { emoji: '🔐', title: "E-imzo (O'zbekiston)", desc: "Davlat E-imzo tizimi orqali rasmiy imzolash", status: 'setup', action: "Sozlash" },
          { emoji: '📱', title: "OneID orqali", desc: "OneID ilovasi orqali identifikatsiya va imzolash", status: 'active', action: "Ulash" },
        ].map(m => (
          <div key={m.title} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: `1.5px solid ${m.status === 'active' ? '#a7f3d0' : '#fde68a'}`, marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ fontSize: '1.5rem' }}>{m.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{m.title}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{m.desc}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <span className={`doc-badge ${m.status === 'active' ? 'doc-badge-green' : 'doc-badge-amber'}`}>{m.status === 'active' ? '🟢 Faol' : '⚙️ Sozlash kerak'}</span>
              <div><button className="doc-btn doc-btn-outline" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', marginTop: '0.3rem' }}>{m.action}</button></div>
            </div>
          </div>
        ))}
      </div>

      <div className="doc-section">
        <h2 className="doc-section-title" style={{ fontSize: '0.95rem' }}>📜 Imzo tarixi</h2>
        {[
          { name: 'VITEK arizasi', date: '2026-04-15', method: 'E-imzo', status: '✅ Muvaffaqiyatli' },
          { name: 'Nafaqa arizasi', date: '2026-04-10', method: 'Ekranda', status: '✅ Muvaffaqiyatli' },
          { name: 'Stipendiya arizasi', date: '2026-02-20', method: 'E-imzo', status: '✅ Muvaffaqiyatli' },
        ].map(h => (
          <div key={h.name + h.date} style={{ background: '#f8fafc', borderRadius: '10px', padding: '0.6rem 0.85rem', marginBottom: '0.3rem', display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.82rem' }}>
            <PenTool size={14} style={{ color: '#4338ca', flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600 }}>{h.name}</span>
              <span style={{ color: '#9ca3af', marginLeft: '0.3rem' }}>· {h.date} · {h.method}</span>
            </div>
            <span style={{ fontSize: '0.72rem', color: '#059669' }}>{h.status}</span>
          </div>
        ))}
      </div>

      <div style={{ background: '#eef2ff', borderRadius: '14px', padding: '1rem', marginTop: '0.5rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
          <Shield size={18} style={{ color: '#4338ca', flexShrink: 0, marginTop: '0.1rem' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#312e81' }}>Xavfsizlik</div>
            <div style={{ fontSize: '0.75rem', color: '#4338ca' }}>Barcha raqamli imzolar shifrlangan va blockchain orqali himoyalangan. Sizning imzongiz faqat sizning ruxsatingiz bilan ishlatiladi.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
