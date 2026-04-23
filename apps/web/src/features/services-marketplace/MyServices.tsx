import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function MyServices({ onBack }: Props) {
  return (<div><button className="mkt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📦 Mening xizmatlarim</h1>
    <div style={{ background: '#f0fdf4', borderRadius: '14px', padding: '1rem', border: '1.5px solid #bbf7d0', textAlign: 'center', marginBottom: '1rem' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>🚀</div>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#166534' }}>Xizmat ko'rsatuvchi bo'ling!</div>
      <div style={{ fontSize: '0.78rem', color: '#047857' }}>Ko'nikmalaringizdan daromad olishni boshlang</div>
    </div>
  </div>);
}
