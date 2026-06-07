import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
interface Props { onBack: () => void; onSelectTemplate: (id: string) => void; }

const CATEGORIES = [
  { emoji: '🏛️', name: 'Davlat imtiyozlari', templates: [
    { id: 'disability-cert', name: 'Nogironlik guruhini tasdiqlash arizasi', agency: 'VITEK', time: '30 kun', official: true },
    { id: 'social-benefit', name: 'Ijtimoiy nafaqa arizasi', agency: 'Pensiya fondi', time: '15 kun', official: true },
    { id: 'pension', name: 'Pensiya arizasi', agency: 'Pensiya fondi', time: '20 kun', official: true },
    { id: 'free-meds', name: 'Bepul dori-darmon arizasi', agency: "Sog'liqni saqlash vazirligi", time: '10 kun', official: true },
    { id: 'wheelchair', name: 'Nogironlar aravachasi arizasi', agency: 'VITEK', time: '45 kun', official: true },
    { id: 'hearing-aid', name: 'Eshitish apparati arizasi', agency: 'VITEK', time: '30 kun', official: true },
    { id: 'prosthesis', name: 'Protez arizasi', agency: 'VITEK', time: '60 kun', official: true },
    { id: 'sanatorium', name: "Sanatoriya yo'llanmasi", agency: 'Pensiya fondi', time: '30 kun', official: true },
  ]},
  { emoji: '🏥', name: 'Tibbiy', templates: [
    { id: 'vitek-exam', name: "VITEK ko'rikga yozilish", agency: 'VITEK', time: '14 kun', official: true },
    { id: 'doctor-visit', name: 'Shifokor qabuli ariza', agency: 'Poliklinika', time: '1-3 kun', official: false },
    { id: 'free-exam', name: 'Bepul tibbiy tekshiruv ariza', agency: "SSV", time: '14 kun', official: true },
    { id: 'hospital-admit', name: 'Statsionar qabul ariza', agency: 'Kasalxona', time: '3-7 kun', official: true },
    { id: 'prescription-renew', name: 'Retsept uzaytirish ariza', agency: 'Poliklinika', time: '1-3 kun', official: false },
  ]},
  { emoji: '💼', name: 'Ish va bandlik', templates: [
    { id: 'job-app', name: 'Ishga qabul arizasi (standart)', agency: 'Ish beruvchi', time: '1 kun', official: false },
    { id: 'labor-book', name: 'Mehnat daftarchasi to\'ldirish', agency: 'HR', time: '1 kun', official: false },
    { id: 'job-benefit', name: 'Ish berishdan imtiyoz arizasi', agency: 'Mehnat vazirligi', time: '10 kun', official: true },
    { id: 'social-protect', name: 'Ishchi uchun ijtimoiy himoya arizasi', agency: 'Mehnat vazirligi', time: '15 kun', official: true },
    { id: 'retirement', name: 'Pensiyaga chiqish arizasi', agency: 'Ish beruvchi', time: '14 kun', official: false },
    { id: 'flex-hours', name: 'Imtiyozli mehnat soatlari arizasi', agency: 'Ish beruvchi', time: '3 kun', official: false },
  ]},
  { emoji: '🎓', name: "Ta'lim", templates: [
    { id: 'uni-admission', name: 'Universitet qabuliga hujjatlar', agency: 'OTM', time: '— ', official: false },
    { id: 'edu-benefit', name: "Imtiyozli ta'limga ariza", agency: "Ta'lim vazirligi", time: '14 kun', official: true },
    { id: 'scholarship', name: 'Stipendiya arizasi', agency: 'OTM', time: '7 kun', official: false },
    { id: 'academic-leave', name: "Akademik ta'til ariza", agency: 'OTM', time: '3 kun', official: false },
    { id: 'special-conditions', name: 'Maxsus sharoitlar ariza', agency: 'OTM', time: '7 kun', official: false },
  ]},
  { emoji: '⚖️', name: 'Huquqiy', templates: [
    { id: 'legal-complaint', name: 'Huquqiy shikoyat shabloni', agency: 'Sud', time: '30 kun', official: true },
    { id: 'marriage', name: 'Nikoh arizasi', agency: 'FHDYO', time: '30 kun', official: true },
    { id: 'divorce', name: 'Ajralish arizasi', agency: 'FHDYO/Sud', time: '30-90 kun', official: true },
    { id: 'inheritance', name: 'Meros arizasi', agency: "Notarius", time: '6 oy', official: true },
    { id: 'court-app', name: 'Sud arizasi', agency: 'Sud', time: '30 kun', official: true },
  ]},
  { emoji: '🏠', name: 'Uy-joy', templates: [
    { id: 'housing-credit', name: 'Uy-joy kredit arizasi', agency: 'Bank', time: '14 kun', official: false },
    { id: 'utility-benefit', name: 'Kommunal imtiyoz arizasi', agency: 'Hokim', time: '14 kun', official: true },
    { id: 'repair-subsidy', name: "Uy ta'mirlash subsidiya arizasi", agency: 'Hokim', time: '30 kun', official: true },
    { id: 'rental-contract', name: 'Ijara shartnomasi', agency: 'Ijara beruvchi', time: '1 kun', official: false },
  ]},
  { emoji: '🏦', name: 'Bank va moliya', templates: [
    { id: 'bank-account', name: 'Bank hisob ochish', agency: 'Bank', time: '1 kun', official: false },
    { id: 'loan-app', name: 'Kredit arizasi', agency: 'Bank', time: '3-14 kun', official: false },
    { id: 'card-app', name: 'Karta olish arizasi', agency: 'Bank', time: '3 kun', official: false },
  ]},
  { emoji: '🚗', name: 'Transport', templates: [
    { id: 'vehicle-app', name: 'Nogironlar avtoulovi arizasi', agency: 'Mehnat vazirligi', time: '60 kun', official: true },
    { id: 'transport-benefit', name: 'Transport imtiyozi arizasi', agency: 'Hokim', time: '14 kun', official: true },
    { id: 'medical-commission', name: "Haydovchilik guvohnomasi uchun tibbiy komissiya", agency: 'Poliklinika', time: '3 kun', official: true },
  ]},
  { emoji: '⚡', name: 'Kommunal xizmatlar', templates: [
    { id: 'internet-benefit', name: 'Internet imtiyoz arizasi', agency: 'Provayder', time: '7 kun', official: false },
    { id: 'electric-benefit', name: 'Elektr energiya imtiyozi', agency: "Hududiy elektr tarmoq", time: '14 kun', official: true },
    { id: 'gas-benefit', name: 'Gaz imtiyozi', agency: "Hududgaz", time: '14 kun', official: true },
    { id: 'water-benefit', name: 'Suv imtiyozi', agency: "Suv ta'minoti", time: '14 kun', official: true },
  ]},
];

export function FormTemplateLibrary({ onBack, onSelectTemplate }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<number | null>(null);

  const filtered = search
    ? CATEGORIES.map(c => ({ ...c, templates: c.templates.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.agency.toLowerCase().includes(search.toLowerCase())) })).filter(c => c.templates.length > 0)
    : CATEGORIES;

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📋 Ariza shablonlari kutubxonasi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>50+ rasmiy va xususiy ariza shablonlari</p>

      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.25rem', borderRadius: '12px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} placeholder="Ariza qidirish..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Qidirish" />
      </div>

      {selectedCat === null ? (
        <div className="doc-grid">
          {filtered.map((c, i) => (
            <button key={c.name} className="doc-card" onClick={() => setSelectedCat(CATEGORIES.indexOf(c))} tabIndex={0}>
              <div className="doc-card-banner" style={{ background: 'var(--doc-gradient)' }}>{c.emoji}</div>
              <div className="doc-card-body">
                <div className="doc-card-title">{c.name}</div>
                <span className="doc-badge doc-badge-indigo">{c.templates.length} shablon</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <>
          <button className="doc-back" onClick={() => setSelectedCat(null)}><ArrowLeft size={14} /> {CATEGORIES[selectedCat]?.emoji} {CATEGORIES[selectedCat]?.name}</button>
          {CATEGORIES[selectedCat]?.templates.map(t => (
            <div key={t.id} className="doc-template" onClick={() => onSelectTemplate(t.id)} tabIndex={0}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--doc-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '0.9rem', flexShrink: 0 }}>📄</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{t.name}</div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{t.agency} · ⏱ {t.time}</div>
              </div>
              <div style={{ display: 'flex', gap: '0.2rem', flexWrap: 'wrap' }}>
                {t.official && <span className="doc-badge doc-badge-green">✅ Rasmiy</span>}
                <span className="doc-badge doc-badge-indigo">AI</span>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
