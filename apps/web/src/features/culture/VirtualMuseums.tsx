/**
 * VirtualMuseums — Virtual museum tours accessible from home
 */
import { ArrowLeft, Globe, Clock, ExternalLink } from 'lucide-react';

interface Props { onBack: () => void; }

const MUSEUMS = [
  {
    emoji: '🏛️', name: "Davlat San'at Muzeyi", loc: 'Toshkent',
    desc: "O'zbekiston eng katta san'at to'plami. 70 000+ asar. 3D virtual sayohat.",
    features: ['3D tur', 'Audio gid', 'Braille katalog', 'Aravachaga mos'],
    tours: 5, dur: '30-60 daq', color: 'linear-gradient(135deg, #4f46e5, #6366f1)',
  },
  {
    emoji: '🕌', name: "Registon Ensembl Virtual Turi", loc: 'Samarqand',
    desc: "Temuriylar davri me'morchiligi. 360° panoramik ko'rinish va tarixiy ma'lumotlar.",
    features: ['360° panorama', 'Audio gid', 'Tarix', 'UZ/RU/EN'],
    tours: 3, dur: '20-40 daq', color: 'linear-gradient(135deg, #b45309, #f59e0b)',
  },
  {
    emoji: '📜', name: "Amir Temur Muzeyi", loc: 'Toshkent',
    desc: "Amir Temur va Temuriylar sulolasining buyuk merosi. Noyob qo'lyozmalar va asarlar.",
    features: ['Virtual eksponat', 'Audio gid', 'So\'qir foydalanuvchi uchun'],
    tours: 4, dur: '25-45 daq', color: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
  },
  {
    emoji: '🎨', name: "Igor Savitskiy Muzeyi", loc: "Nukus",
    desc: "Markaziy Osiyoning eng katta avangard san'at to'plami. 90 000+ asar.",
    features: ['Virtual galeriya', 'Audio tavsif', 'HD rasmlar'],
    tours: 6, dur: '40-90 daq', color: 'linear-gradient(135deg, #dc2626, #ef4444)',
  },
  {
    emoji: '🏺', name: "Arxeologiya Muzeyi", loc: 'Termiz',
    desc: "Qadimiy Baktria va Kushon madaniyati yodgorliklari. 3D artefaktlar.",
    features: ['3D artefaktlar', 'Touch-screen', 'Audio gid'],
    tours: 3, dur: '20-35 daq', color: 'linear-gradient(135deg, #059669, #10b981)',
  },
  {
    emoji: '📚', name: "Navoiy Adabiyot Muzeyi", loc: 'Toshkent',
    desc: "Alisher Navoiy va o'zbek adabiyoti. Audio kitoblar va braille nashrlari.",
    features: ['Audio kitoblar', 'Braille', 'She\'riyat', 'UZ/RU'],
    tours: 2, dur: '15-30 daq', color: 'linear-gradient(135deg, #6366f1, #d946ef)',
  },
  {
    emoji: '🎭', name: "Teatr va Sahna San'ati Muzeyi", loc: 'Toshkent',
    desc: "O'zbek teatr tarixi. Sahna liboslari, fotolavhalar va video arxiv.",
    features: ['Video arxiv', 'Audio gid', 'Virtual sahna'],
    tours: 2, dur: '20-30 daq', color: 'linear-gradient(135deg, #db2777, #f472b6)',
  },
  {
    emoji: '🧵', name: "Hunarmandchilik Muzeyi", loc: 'Buxoro',
    desc: "An'anaviy kashtachilik, zargarlik, kulolchilik. 360° ustaxona sayohati.",
    features: ['360° tur', 'Craft video', 'Sensorli'],
    tours: 3, dur: '25-40 daq', color: 'linear-gradient(135deg, #0d9488, #14b8a6)',
  },
];

export function VirtualMuseums({ onBack }: Props) {
  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🏛️ Virtual muzeylar
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Uyingizdan turib O'zbekiston muzeylarini kezib chiqing — barcha turlar maxsus imkoniyatlarga moslashtirilgan
      </p>

      <div className="cu-grid">
        {MUSEUMS.map(m => (
          <div key={m.name} className="cu-tour-card" tabIndex={0} role="article" aria-label={m.name}>
            <div className="cu-tour-banner" style={{ background: m.color }}>
              <span style={{ fontSize: '3rem' }}>{m.emoji}</span>
              <span className="cu-tour-dur"><Clock size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {m.dur}</span>
            </div>
            <div className="cu-tour-body">
              <div className="cu-tour-title">{m.name}</div>
              <div className="cu-tour-loc"><Globe size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {m.loc} · {m.tours} tur mavjud</div>
              <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: '0.5rem 0', lineHeight: 1.4 }}>{m.desc}</p>
              <div className="cu-tour-features">
                {m.features.map(f => <span key={f} className="cu-badge cu-badge-indigo">{f}</span>)}
              </div>
              <button className="cu-btn cu-btn-primary" style={{ width: '100%', marginTop: '0.75rem', fontSize: '0.8rem' }}>
                <ExternalLink size={14} /> Virtual turni boshlash
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
