import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function CertificationProgram({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🏅 IMKON inklyuziv sertifikatsiya</h1>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem', marginBottom: '1.5rem' }}>
      {[
        { name: '🥉 Bronza', req: '3% kvota, asosiy qulaylik', color: '#CD7F32' },
        { name: '🥈 Kumush', req: 'Kvotadan oshiq, keng qulaylik', color: '#C0C0C0' },
        { name: '🥇 Oltin', req: "Inklyuziv lider, innovatsion dasturlar", color: '#FFD700' },
        { name: '💎 Platina', req: "Soha standartlarini belgilaydi", color: '#E5E4E2' },
      ].map(c => (
        <div key={c.name} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{c.name.split(' ')[0]}</div>
          <div style={{ fontWeight: 800, fontSize: '0.85rem', color: c.color, marginBottom: '0.15rem' }}>{c.name.split(' ').slice(1).join(' ')}</div>
          <div style={{ fontSize: '0.68rem', color: '#6b7280', lineHeight: 1.3 }}>{c.req}</div></div>))}
    </div>
    <div style={{ background: '#d1fae5', borderRadius: '16px', padding: '1rem', border: '1.5px solid #a7f3d0', marginBottom: '1rem' }}>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#065f46', marginBottom: '0.25rem' }}>Sizning kompaniyangiz: 🥉 Bronza</div>
      <div style={{ fontSize: '0.78rem', color: '#059669' }}>3% kvota bajarilgan, asosiy qulaylik bor. Kumush uchun — xodimlar trenigini tamamlang.</div></div>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>✨ Sertifikat foydalari</h3>
      {['🏷️ Veb-sayt va marketing uchun rasmiy badge','🌐 IMKON hamkor ro\'yxatida ko\'rinish','📰 PR imkoniyatlari','🤝 Sertifikatlangan kompaniyalar tarmog\'i','🏛️ Hukumat tan olishi'].map(b => (
        <div key={b} style={{ fontSize: '0.78rem', color: '#374151', marginBottom: '0.2rem' }}>{b}</div>))}
    </div>
  </div>);
}
