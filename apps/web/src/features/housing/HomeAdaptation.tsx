import { ArrowLeft, CheckCircle, Phone } from 'lucide-react';

interface Props { onBack: () => void; }

const SERVICES = [
  { emoji: '🚪', title: "Keng eshiklar o'rnatish", desc: "Standard eshiklarni aravachaga mos 90cm+ eshiklarga almashtirish.", price: '2 000 000', dur: '1-2 kun' },
  { emoji: '🚿', title: "Hammom moslashmasi", desc: "Dastaklar, past vannacha, duş o'rindig'i va sirpanmaydigan pol o'rnatish.", price: '5 500 000', dur: '3-5 kun' },
  { emoji: '📐', title: "Rampa o'rnatish", desc: "Kirish joylariga rampa qurilishi va mavjud zinapoyalarni moslashlash.", price: '3 800 000', dur: '2-4 kun' },
  { emoji: '🛗', title: "Uy lifti o'rnatish", desc: "Vertikal platform lift yoki zinapoya lifti o'rnatish xizmati.", price: '25 000 000', dur: '5-10 kun' },
  { emoji: '💡', title: "Aqlli uy tizimlari", desc: "Ovoz bilan boshqariladigan chiroqlar, eshiklar va termostat o'rnatish.", price: '8 000 000', dur: '2-3 kun' },
  { emoji: '🔧', title: "Oshxona moslashmasi", desc: "Past shkaflar, moslashtirilgan kran va elektr asboblar joylashuvi.", price: '7 500 000', dur: '3-5 kun' },
  { emoji: '💺', title: "Mebel moslashmasi", desc: "Ko'tarma karavot, ergonomik stol va maxsus mebel buyurtmasi.", price: '4 000 000', dur: '3-7 kun' },
  { emoji: '🔔', title: "Signal tizimi", desc: "Vizual va tebranish signallari — eshik qo'ng'irog'i, alarm va telefon uchun.", price: '1 500 000', dur: '1 kun' },
];

export function HomeAdaptation({ onBack }: Props) {
  return (
    <div>
      <button className="hs-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="hs-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🔧 Uy adaptatsiya xizmatlari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Uyingizni qulayroq va xavfsizroq qilish uchun professional xizmatlar</p>

      <div className="hs-grid">
        {SERVICES.map(s => (
          <div key={s.title} className="hs-card" tabIndex={0} role="article" aria-label={s.title}>
            <div className="hs-card-banner" style={{ background: 'var(--hs-gradient)' }}>{s.emoji}</div>
            <div className="hs-card-body">
              <div className="hs-card-title">{s.title}</div>
              <p className="hs-card-desc">{s.desc}</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <span className="hs-badge hs-badge-green">⏱️ {s.dur}</span>
                <span className="hs-badge hs-badge-amber">✓ Kafolat</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid #f3f4f6' }}>
                <span style={{ fontWeight: 800, color: '#047857' }}>{s.price} <span style={{ fontSize: '0.7rem', fontWeight: 400, color: '#6b7280' }}>so'mdan</span></span>
                <button className="hs-btn hs-btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}><Phone size={12} /> Buyurtma</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: 'linear-gradient(135deg, #ecfdf5, #d1fae5)', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #a7f3d0', marginBottom: '2rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#064e3b', marginBottom: '0.5rem' }}>💡 Davlat subsidiyasi</h3>
        <p style={{ fontSize: '0.8rem', color: '#065f46', lineHeight: 1.6 }}>
          Nogiron shaxslar uchun uy adaptatsiyasi xarajatlarining <strong>50% gacha</strong> davlat tomonidan qoplanishi mumkin.
          Buning uchun MTSS (Mehnat va ijtimoiy ta'minot vazirligi) orqali ariza topshiring.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
          {['MTSS arizasi', 'VTEK xulosasi', 'Uy-joy hujjatlari'].map(d => (
            <span key={d} style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 600, color: '#065f46' }}><CheckCircle size={12} style={{ color: '#10b981' }} /> {d}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
