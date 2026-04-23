import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function FoundationPartners({ onBack }: Props) {
  return (<div><button className="fnd-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="fnd-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>🤝 Korporativ hamkorlik</h1>
    <div className="fnd-section"><h2 className="fnd-section-title" style={{ fontSize: '0.95rem' }}>🏅 Hamkorlik darajalari</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '0.75rem' }}>
        {[{ tier: '🥉 Bronza', range: '$5,000-$15,000/yil', features: ['Logotip fondning saytda','Yillik hisobotda eslatish','Tadbirlarga taklif'] },
          { tier: '🥈 Kumush', range: '$15,000-$50,000/yil', features: ['Bronza + Featured joylashtirish','Hamkorlik kontenti','Choraklik ta\'sir hisobotlari'] },
          { tier: '🥇 Oltin', range: '$50,000-$200,000/yil', features: ['Kumush + Ko\'rgazmali joylashtirish','Hamkorlikda ishlab chiqilgan dasturlar','PR imkoniyatlari'] },
          { tier: '💎 Platina', range: '$200,000+/yil', features: ['Oltin + Nomlangan dastur homiylik','Kengash kuzatuvchisi','Strategik hamkorlik'] },
        ].map(t => (
          <div key={t.tier} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
            <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: '0.1rem' }}>{t.tier}</div>
            <div style={{ fontSize: '0.72rem', color: '#be185d', fontWeight: 600, marginBottom: '0.4rem' }}>{t.range}</div>
            {t.features.map(f => <div key={f} style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.1rem' }}>✓ {f}</div>)}
          </div>))}
      </div>
    </div>
    <div className="fnd-section"><h2 className="fnd-section-title" style={{ fontSize: '0.95rem' }}>🏢 Joriy hamkorlar</h2>
      {[{ name: 'TechPro LLC', tier: '🥇 Oltin', since: '2025', contribution: '$80,000' },
        { name: 'Uzbekistan Airways', tier: '🥈 Kumush', since: '2025', contribution: '$25,000' },
        { name: 'NBU Bank', tier: '💎 Platina', since: '2024', contribution: '$250,000' },
        { name: 'Artel Electronics', tier: '🥉 Bronza', since: '2026', contribution: '$10,000' },
        { name: 'IT Park Tashkent', tier: '🥈 Kumush', since: '2025', contribution: '$30,000' },
      ].map(p => (
        <div key={p.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div><div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.name}</div>
            <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{p.tier} · {p.since} yildan</div></div>
          <div style={{ fontWeight: 700, fontSize: '0.82rem', color: '#be185d' }}>{p.contribution}</div>
        </div>))}
    </div>
    <button className="fnd-btn fnd-btn-primary" style={{ width: '100%' }}>📧 Hamkorlik uchun murojaat qilish</button>
  </div>);
}
