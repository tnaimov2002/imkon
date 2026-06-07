import { ArrowLeft, ChevronRight } from 'lucide-react';

interface Props { onBack: () => void; }

const ROUTE_TYPES = [
  { emoji: '♿', title: "Aravachalar yo'li", desc: "Panduslar, liftlar, keng yo'laklar — balandlik farqi yo'q", features: ["Panduslar", "Keng yo'l", "Lift mavjud", "Tekis sirt"], color: '#d1fae5' },
  { emoji: '👁️', title: "Ko'rish cheklangan uchun", desc: "Taktil yo'laklar, ovozli signallar, kontrast belgilar", features: ["Taktil chiziqlar", "Ovozli signal", "Kontrast belgilar", "Audio navigatsiya"], color: '#dbeafe' },
  { emoji: '🦻', title: "Eshitish cheklangan uchun", desc: "Vizual signallar, tebranishli qurilmalar, yozma ko'rsatmalar", features: ["Vizual belgilar", "Tebranishli bildirishnoma", "Yozma ko'rsatmalar", "LED yo'llar"], color: '#fef3c7' },
  { emoji: '🧠', title: "Kognitiv moslashtirilgan", desc: "Oddiy belgilar, kam tanlov, bosqichma-bosqich ko'rsatmalar", features: ["Oddiy tuzilma", "Kam tanlov", "Bosqichma-bosqich", "Ranglar kodi"], color: '#ede9fe' },
  { emoji: '🤰', title: "Bolali oilalar uchun", desc: "Lift, keng yo'l, dam olish joylari, bolalar xonasi", features: ["Lift mavjud", "Dam olish joylari", "Bolalar xonasi", "Aravacha qulay"], color: '#fce7f3' },
  { emoji: '🧓', title: "Keksalar uchun", desc: "Qisqa yo'l, dam olish o'rindiqlari, sekin tezlik", features: ["Qisqa masofa", "O'rindiqlar", "Sekin tezlik", "Yaqin transport"], color: '#ccfbf1' },
];

const SAMPLE_ROUTES = [
  { from: "Amir Temur metro", to: "Toshkent shahar poliklinikasi", distance: "350m", time: "5 daq", a11y: '♿ To\'liq qulay', steps: 4 },
  { from: "Korzinka (Chilonzor)", to: "Ipoteka banki", distance: "500m", time: "7 daq", a11y: '♿ Qulay', steps: 6 },
  { from: "TDPU kirish eshigi", to: "3-qavat, 305-xona", distance: "180m", time: "4 daq", a11y: '🛗 Lift mavjud', steps: 5 },
];

export function AccessibleRoutes({ onBack }: Props) {
  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>♿ Qulay yo'llar</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Har bir nogironlik turi uchun maxsus optimallashtirilgan yo'nalishlar</p>

      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>🎯 Yo'l turlari</h2>
        <div className="ar-grid">
          {ROUTE_TYPES.map(r => (
            <div key={r.title} className="ar-card" tabIndex={0} role="article" aria-label={r.title}>
              <div className="ar-card-banner" style={{ background: r.color }}>{r.emoji}</div>
              <div className="ar-card-body">
                <div className="ar-card-title">{r.title}</div>
                <div className="ar-card-desc">{r.desc}</div>
                <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
                  {r.features.map(f => <span key={f} className="ar-badge ar-badge-cyan">{f}</span>)}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📍 Namuna yo'llar</h2>
        {SAMPLE_ROUTES.map(r => (
          <div key={r.from + r.to} className="ar-topic-row" tabIndex={0}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{r.from} → {r.to}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{r.distance} · {r.time} · {r.steps} qadam</div>
              <span className="ar-badge ar-badge-green" style={{ marginTop: '0.3rem' }}>{r.a11y}</span>
            </div>
            <ChevronRight size={16} style={{ color: '#d1d5db' }} />
          </div>
        ))}
      </div>
    </div>
  );
}
