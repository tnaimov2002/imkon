import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function PartnerDirectory({ onBack }: Props) {
  return (<div><button className="intl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="intl-section-title" style={{ fontSize: '1.3rem' }}>🗺️ Hamkor platformalar</h1>
    {[{ flag: '🇰🇿', platform: 'AccessKZ', country: "Qozog'iston", users: '15,000+', languages: ["Qozoq", "Rus", "Ingliz"], partnership: 'Texnologiya + Foydalanuvchi almashish', since: '2025', description: "Qozog'iston accessibility platformasi. Birgalikda assistiv texnologiya va foydalanuvchi ma'lumotlarini almashish." },
      { flag: '🇹🇷', platform: 'ErisimTR', country: 'Turkiya', users: '45,000+', languages: ["Turk", "Ingliz"], partnership: 'Bilim almashish', since: '2025', description: "Turkiyaning eng katta accessibility platformasi. Kontentlar va best practices almashish." },
      { flag: '🇰🇷', platform: 'AccessKorea', country: 'Janubiy Koreya', users: '80,000+', languages: ["Koreys", "Ingliz"], partnership: 'Texnologiya', since: '2025', description: "Ilg'or assistiv texnologiya va AI loyihalari bo'yicha hamkorlik. Open source dasturlar." },
      { flag: '🇩🇪', platform: 'InklusionDE', country: 'Germaniya', users: '120,000+', languages: ["Nemis", "Ingliz"], partnership: 'Siyosat + Tadqiqot', since: '2025', description: "Yevropa accessibility standartlari va tadqiqot hamkorligi. BMT CRPD bo'yicha birgalikda ish." },
      { flag: '🇬🇧', platform: 'DisabilityRightsUK', country: 'Buyuk Britaniya', users: '200,000+', languages: ["Ingliz"], partnership: 'Advocacy', since: '2024', description: "Xalqaro nogironlik huquqlari bo'yicha strategik hamkor. MoU imzolangan." },
      { flag: '🇮🇳', platform: 'EqualIndia', country: 'Hindiston', users: '500,000+', languages: ["Hindi", "Ingliz"], partnership: 'Bilim + Foydalanuvchi', since: '2025', description: "Eng katta PWD aholisi bilan tajriba almashish. Qishloq accessibility loyihalari." },
    ].map(p => (
      <div key={p.platform} style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.75rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
        <div style={{ fontSize: '2.5rem', flexShrink: 0 }}>{p.flag}</div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div><div style={{ fontWeight: 800, fontSize: '1rem' }}>{p.platform}</div>
              <div style={{ fontSize: '0.72rem', color: '#059669', fontWeight: 600 }}>{p.country}</div></div>
            <span style={{ fontSize: '0.65rem', fontWeight: 600, padding: '0.15rem 0.4rem', borderRadius: '6px', background: '#d1fae5', color: '#065f46' }}>{p.since} dan</span>
          </div>
          <div style={{ fontSize: '0.78rem', color: '#374151', lineHeight: 1.4, margin: '0.2rem 0 0.3rem' }}>{p.description}</div>
          <div style={{ fontSize: '0.72rem', color: '#6b7280', marginBottom: '0.15rem' }}>👥 {p.users} foydalanuvchi · 🗣️ {p.languages.join(', ')}</div>
          <div style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 600 }}>🤝 {p.partnership}</div>
        </div>
      </div>))}
  </div>);
}
