import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function FoundationPrograms({ onBack }: Props) {
  return (<div><button className="fnd-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="fnd-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📋 Grant dasturlari</h1>
    {[{ emoji: '🎓', name: 'IMKON Stipendiyalar', budget: '500M UZS', beneficiaries: 50, deadline: '2026-06-01', status: 'Qabul qilinmoqda', desc: "Oliy ta'lim uchun to'liq va qisman stipendiyalar. Barcha nogironlik turlari." },
      { emoji: '♿', name: 'Accessibility Grantlar', budget: '300M UZS', beneficiaries: 30, deadline: '2026-07-15', status: 'Qabul qilinmoqda', desc: "Kichik bizneslar, maktablar va jamoat binolari uchun accessibility yaxshilash grantlari." },
      { emoji: '🆘', name: 'Favqulodda Fond', budget: '200M UZS', beneficiaries: 100, deadline: 'Doimo ochiq', status: 'Doimo', desc: "Tibbiy favqulodda holat, uy-joy inqirozi, asbob-uskunalar ehtiyoji uchun tezkor yordam." },
      { emoji: '🔬', name: 'Tadqiqot Grantlari', budget: '400M UZS', beneficiaries: 10, deadline: '2026-08-01', status: 'Tez orada', desc: "O'zbekistonga oid nogironlik tadqiqotlarini moliyalashtirish. Akademik-sanoat hamkorliklari." },
      { emoji: '🌟', name: 'Yetakchilik Dasturi', budget: '150M UZS', beneficiaries: 15, deadline: '2026-09-01', status: 'Tez orada', desc: "Yetakchi PWD shaxslar uchun 6-12 oylik fellowship dasturi. Mentorlik va ko'nikmalar." },
      { emoji: '🎨', name: 'Ijodkor Grantlari', budget: '100M UZS', beneficiaries: 20, deadline: '2026-06-15', status: 'Qabul qilinmoqda', desc: "San'atkor, musiqa, yozuvchi va ijodkorlar uchun asbob, studio va ko'rgazma qo'llashi." },
      { emoji: '💻', name: 'Texnologiya Kirischi', budget: '350M UZS', beneficiaries: 200, deadline: 'Doimo ochiq', status: 'Doimo', desc: "Assistiv texnologiya, kompyuter, screen reader va maxsus dasturlar uchun grantlar." },
    ].map(p => (
      <div key={p.name} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.75rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div style={{ width: 50, height: 50, borderRadius: 14, background: 'var(--fnd-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{p.emoji}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.1rem' }}>
            <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{p.name}</div>
            <span style={{ fontSize: '0.62rem', fontWeight: 600, padding: '0.1rem 0.4rem', borderRadius: '6px', background: p.status === 'Qabul qilinmoqda' ? '#d1fae5' : p.status === 'Doimo' ? '#dbeafe' : '#fef3c7', color: p.status === 'Qabul qilinmoqda' ? '#065f46' : p.status === 'Doimo' ? '#1e40af' : '#92400e' }}>{p.status}</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.3rem' }}>{p.desc}</div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.68rem', color: '#6b7280' }}>
            <span>💰 {p.budget}</span> · <span>👥 {p.beneficiaries} foydalanuvchi</span> · <span>📅 {p.deadline}</span>
          </div>
          <button className="fnd-btn fnd-btn-primary" style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem', marginTop: '0.3rem' }}>📝 Ariza berish</button>
        </div>
      </div>))}
  </div>);
}
