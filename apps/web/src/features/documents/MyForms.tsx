import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

const FORMS = [
  { emoji: '♿', name: 'Nogironlik guruhini tasdiqlash arizasi', date: '2026-04-15', status: 'submitted', ref: 'VTK-2026-0412', agency: 'VITEK' },
  { emoji: '💰', name: 'Ijtimoiy nafaqa arizasi', date: '2026-04-10', status: 'approved', ref: 'PF-2026-1187', agency: 'Pensiya fondi' },
  { emoji: '💊', name: 'Bepul dori-darmon arizasi', date: '2026-03-28', status: 'approved', ref: 'SSV-2026-0834', agency: 'SSV' },
  { emoji: '💼', name: 'Ishga qabul arizasi', date: '2026-04-01', status: 'draft', ref: '—', agency: 'IMKON LLC' },
  { emoji: '🏠', name: 'Kommunal imtiyoz arizasi', date: '2026-03-15', status: 'rejected', ref: 'HKM-2026-0211', agency: 'Hokim' },
  { emoji: '🎓', name: 'Stipendiya arizasi', date: '2026-02-20', status: 'approved', ref: 'TDPU-2026-0055', agency: 'TDPU' },
];

const STATUS_MAP: Record<string, { label: string; color: string; bg: string }> = {
  draft: { label: '📝 Qoralama', color: '#6b7280', bg: '#f3f4f6' },
  submitted: { label: '📤 Yuborilgan', color: '#0ea5e9', bg: '#dbeafe' },
  approved: { label: '✅ Tasdiqlangan', color: '#059669', bg: '#d1fae5' },
  rejected: { label: '❌ Rad etilgan', color: '#dc2626', bg: '#fee2e2' },
  needs_revision: { label: '🔄 Tuzatish kerak', color: '#f59e0b', bg: '#fef3c7' },
};

export function MyForms({ onBack }: Props) {
  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📁 Mening arizalarim</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Barcha arizalaringiz tarixi va holati</p>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem', marginBottom: '1.5rem' }}>
        {[
          { num: 6, label: 'Jami', color: '#4338ca' },
          { num: 3, label: 'Tasdiqlangan', color: '#059669' },
          { num: 1, label: 'Yuborilgan', color: '#0ea5e9' },
          { num: 1, label: 'Rad etilgan', color: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ background: 'white', borderRadius: '12px', padding: '0.6rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.3rem', fontWeight: 800, color: s.color }}>{s.num}</div>
            <div style={{ fontSize: '0.65rem', color: '#9ca3af' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {FORMS.map(f => {
        const st = STATUS_MAP[f.status] ?? { label: f.status, color: '#6b7280', bg: '#f3f4f6' };
        return (
          <div key={f.ref + f.name} className="doc-template" tabIndex={0}>
            <div style={{ fontSize: '1.3rem' }}>{f.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{f.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{f.agency} · {f.date} · Ref: {f.ref}</div>
            </div>
            <span className="doc-badge" style={{ background: st.bg, color: st.color, border: 'none' }}>{st.label}</span>
          </div>
        );
      })}
    </div>
  );
}
