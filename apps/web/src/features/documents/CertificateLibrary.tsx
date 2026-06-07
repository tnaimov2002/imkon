import { ArrowLeft, Download, Share2, ExternalLink } from 'lucide-react';
interface Props { onBack: () => void; }

const CERTS = [
  { emoji: '🎓', name: "IT asoslari kursi", issuer: 'IMKON Ta\'lim', date: '2026-03-15', type: 'Ta\'lim', verified: true },
  { emoji: '💼', name: "Mehnat huquqi seminar", issuer: 'IMKON Ish joylari', date: '2026-02-20', type: 'Professional', verified: true },
  { emoji: '🏅', name: "O'z-o'zini himoya qilish treningi", issuer: 'IMKON Mentor', date: '2026-01-10', type: 'Trening', verified: true },
  { emoji: '🎨', name: "Dizayn asoslari kursi", issuer: 'IMKON Ta\'lim', date: '2025-12-05', type: 'Ta\'lim', verified: true },
  { emoji: '🤝', name: "Volontyorlik sertifikati", issuer: 'IMKON Jamiyat', date: '2025-11-20', type: 'Jamiyat', verified: true },
  { emoji: '📱', name: "Mobil dasturlash", issuer: 'IMKON Ta\'lim', date: '2025-10-15', type: 'Ta\'lim', verified: false },
  { emoji: '⚖️', name: "Nogironlar huquqlari kursi", issuer: 'IMKON Huquq', date: '2025-09-01', type: 'Huquq', verified: true },
];

export function CertificateLibrary({ onBack }: Props) {
  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🏅 Sertifikatlar kutubxonasi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>O'rganish sertifikatlari, guvohnomalar va yutuqlar</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[
          { num: CERTS.length, label: 'Jami', color: '#4338ca' },
          { num: CERTS.filter(c => c.verified).length, label: 'Tasdiqlangan', color: '#059669' },
          { num: CERTS.filter(c => c.type === "Ta'lim").length, label: "Ta'lim", color: '#0ea5e9' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color }}>{s.num}</div>
            <div style={{ fontSize: '0.62rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {CERTS.map(c => (
        <div key={c.name} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--doc-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{c.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{c.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{c.issuer} · {c.date}</div>
              <div style={{ display: 'flex', gap: '0.2rem', marginTop: '0.2rem' }}>
                <span className="doc-badge doc-badge-indigo">{c.type}</span>
                {c.verified && <span className="doc-badge doc-badge-green">✅ Tasdiqlangan</span>}
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
            <button className="doc-btn doc-btn-outline" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}><Download size={10} /> PDF</button>
            <button className="doc-btn doc-btn-outline" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}><Share2 size={10} /> Ulashish</button>
            <button className="doc-btn doc-btn-outline" style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem' }}><ExternalLink size={10} /> LinkedIn</button>
          </div>
        </div>
      ))}
    </div>
  );
}
