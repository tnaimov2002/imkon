import { ArrowLeft, Bus, Train, Plane, Car } from 'lucide-react';

interface Props { onBack: () => void; }

const TRANSPORT = [
  { emoji: '🚇', name: "Toshkent Metrosi", type: 'Metro', desc: "3 ta liniya, 29 ta stansiya. Liftlar, rampa va taktil chiziqlar barcha stansiyalarda mavjud. Aravachaga to'liq mos.", a11y: ['♿', '🦯', '🔊', '📢'], available: true },
  { emoji: '🚌', name: "Shaharlar aro avtobus", type: 'Avtobus', desc: "Toshkent-Samarqand-Buxoro yo'nalishi. Past polkali avtobuslar. Aravachasi lifti bor.", a11y: ['♿', '🦽'], available: true },
  { emoji: '🚄', name: "Afrosiyob tezkor poyezdi", type: 'Poyezd', desc: "Toshkent-Samarqand (2 soat). Aravachaga mos vagon va hammom. Maxsus o'rindiq.", a11y: ['♿', '🦽', '🚿'], available: true },
  { emoji: '✈️', name: "Uzbekistan Airways", type: 'Aviatsiya', desc: "Maxsus xizmat — aeroportda hamrohlik, aravachasi bo'yicha yordam. Oldindan buyurtma.", a11y: ['♿', '🦽', '🔊'], available: true },
  { emoji: '🚕', name: "Moslashtirilgan taksi", type: 'Taksi', desc: "Yandex Go va MyTaxi — aravachaga mos avtomobillar. 30 daqiqada yetib keladi.", a11y: ['♿', '🦽'], available: true },
  { emoji: '🚐', name: "Maxsus transport xizmati", type: "Ijaraga", desc: "Rampali mikroavtobuslar va moslashtirilgan avtomobillar ijarasi. Haydovchi bilan yoki o'zi boshqariladigan.", a11y: ['♿', '🦽', '🚗'], available: true },
  { emoji: '🛤️', name: "Sharq poyezdi", type: 'Poyezd', desc: "Tungi poyezd Toshkent-Buxoro-Xiva. Maxsus kupe va hammom jihozlari.", a11y: ['♿', '🚿'], available: true },
  { emoji: '🚲', name: "Moslashtirilgan velosiped ijarasi", type: "Ijaraga", desc: "Qo'l bilan haydash velosipedlari va tandem velosipedlar. Toshkent parklari yo'nalishi.", a11y: ['♿', '🦽'], available: true },
];

export function AccessibleTransport({ onBack }: Props) {
  return (
    <div>
      <button className="tr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="tr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🚌 Moslashtirilgan transport</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>O'zbekiston bo'ylab moslashtirilgan transport vositalari</p>

      {TRANSPORT.map(t => (
        <div key={t.name} style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6', display: 'flex', gap: '1rem', marginBottom: '0.75rem', transition: 'all 0.2s' }} tabIndex={0} role="article" aria-label={t.name}>
          <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: 'var(--tr-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', flexShrink: 0 }}>{t.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
              <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{t.name}</span>
              <span className="tr-badge tr-badge-sky">{t.type}</span>
              {t.available && <span className="tr-badge tr-badge-green">✓ Mavjud</span>}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.4, margin: '0.3rem 0' }}>{t.desc}</p>
            <div className="tr-a11y-badges">{t.a11y.map(a => <span key={a} className="tr-a11y-badge">{a}</span>)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
