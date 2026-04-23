import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function MarketplaceOrders({ onBack }: Props) {
  return (<div><button className="mkt-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="mkt-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🛒 Buyurtmalar</h1>
    <div style={{ background: 'white', borderRadius: '14px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', marginBottom: '0.3rem' }}>📋</div>
      <div style={{ fontSize: '0.82rem', color: '#6b7280' }}>Hali buyurtmalar mavjud emas</div>
      <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.2rem' }}>Xizmatlarni ko'rib chiqing va birinchi buyurtmani bering!</div>
    </div>
  </div>);
}
