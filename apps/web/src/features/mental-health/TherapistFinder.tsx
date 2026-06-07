import { useState } from 'react';
import { ArrowLeft, Star, MapPin, Globe, Phone, Video } from 'lucide-react';

interface Props { onBack: () => void; }

const THERAPISTS = [
  { name: "Nodira Karimova", title: "Psixolog, PhD", spec: ['Depressiya', 'Anxiyete', 'Travma'], approaches: ['KPT', 'EMDR'], exp: 12, lang: ["O'zbek", "Rus"], disability_exp: "Ko'rish cheklanganligi", online: true, inPerson: true, loc: "Toshkent, Chilonzor", price: "150 000", rating: 4.9, verified: true, a11y: ['♿', '🦻'] },
  { name: "Davron Aliyev", title: "Psixiatr", spec: ['Bipolyar', 'Shizofreniya', 'Depressiya'], approaches: ['Farmakoterapi', 'Psixter.'], exp: 18, lang: ["O'zbek", "Rus", "English"], disability_exp: "Ruhiy salomatlik + nogironlik", online: true, inPerson: true, loc: "Toshkent, Yunusobod", price: "250 000", rating: 4.8, verified: true, a11y: ['♿', '🛗'] },
  { name: "Malika Usmanova", title: "Psixoterapevt", spec: ['Anxiyete', 'OKB', 'Fobiyalar'], approaches: ['KPT', 'Exposure terapiya'], exp: 8, lang: ["O'zbek", "Rus"], disability_exp: "Anxiyete + jismoniy nogironlik", online: true, inPerson: false, loc: "Online", price: "120 000", rating: 4.7, verified: true, a11y: [] },
  { name: "Rustam Xolmatov", title: "Klinik psixolog", spec: ['PTSD', 'Travma', 'Qayg\'u'], approaches: ['EMDR', 'Narrotiv terapiya'], exp: 15, lang: ["O'zbek", "Rus"], disability_exp: "Urush veteranlari", online: true, inPerson: true, loc: "Toshkent, Mirzo Ulug'bek", price: "180 000", rating: 4.9, verified: true, a11y: ['♿'] },
  { name: "Shoira Rahimova", title: "Bolalar psixologi", spec: ['Bolalar ruhiy salomatligi', 'ADHD', 'Autizm'], approaches: ['O\'yin terapiyasi', 'KPT bolalar'], exp: 10, lang: ["O'zbek", "Rus"], disability_exp: "Neyrodivergent bolalar", online: true, inPerson: true, loc: "Toshkent, Sergeli", price: "130 000", rating: 4.8, verified: true, a11y: ['♿', '🧸'] },
  { name: "Botir Nazarov", title: "Psixolog", spec: ['Giyohvandlik', 'Depressiya', 'Oila'], approaches: ['Motivatsion suhbat', 'KPT'], exp: 7, lang: ["O'zbek", "Rus"], disability_exp: "Surunkali kasallik", online: true, inPerson: true, loc: "Samarqand", price: "100 000", rating: 4.6, verified: false, a11y: [] },
  { name: "Dilnoza Tursunova", title: "Oilaviy terapevt", spec: ['Oila munosabatlari', 'Nikoh', 'Ota-onalik'], approaches: ['Sistemik terapiya', 'EFT'], exp: 11, lang: ["O'zbek", "Rus", "English"], disability_exp: "Nogironligi bor ota-onalar", online: true, inPerson: true, loc: "Toshkent, Yakkasaroy", price: "200 000", rating: 4.9, verified: true, a11y: ['♿', '🦻', '🛗'] },
  { name: "Jasur Mirzayev", title: "Psixolog, imo-ishora", spec: ['Depressiya', 'Anxiyete', 'Yakkalanish'], approaches: ['KPT', 'Humanistik'], exp: 6, lang: ["Imo-ishora tili", "O'zbek"], disability_exp: "Kar/zaif eshituvchi", online: true, inPerson: true, loc: "Toshkent, Olmazor", price: "110 000", rating: 5.0, verified: true, a11y: ['🤟', '♿'] },
];

const FILTERS = ['Barchasi', 'Online', 'Yuzma-yuz', '♿ Qulay', 'Imo-ishora'];

export function TherapistFinder({ onBack }: Props) {
  const [filter, setFilter] = useState('Barchasi');

  const filtered = filter === 'Barchasi' ? THERAPISTS :
    filter === 'Online' ? THERAPISTS.filter(t => t.online) :
    filter === 'Yuzma-yuz' ? THERAPISTS.filter(t => t.inPerson) :
    filter === '♿ Qulay' ? THERAPISTS.filter(t => t.a11y.length > 0) :
    THERAPISTS.filter(t => t.lang.includes("Imo-ishora tili"));

  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>👩‍⚕️ Terapevt topish</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '1rem' }}>{THERAPISTS.length} ta mutaxassis mavjud</p>

      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        {FILTERS.map(f => <button key={f} className={`mh-likert-btn ${filter === f ? 'selected' : ''}`} style={{ fontSize: '0.78rem' }} onClick={() => setFilter(f)}>{f}</button>)}
      </div>

      <div className="mh-grid-2">
        {filtered.map(t => (
          <div key={t.name} className="mh-therapist-card" tabIndex={0} role="article" aria-label={t.name}>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '0.75rem' }}>
              <div style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', color: 'white', fontWeight: 800, flexShrink: 0 }}>{t.name[0]}</div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{t.name}</span>
                  {t.verified && <span className="mh-badge mh-badge-green">✓ Tasdiqlangan</span>}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{t.title} · {t.exp} yil tajriba</div>
                <div style={{ fontSize: '0.75rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '0.2rem' }}><Star size={12} fill="#f59e0b" /> {t.rating}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
              {t.spec.map(s => <span key={s} className="mh-badge mh-badge-violet">{s}</span>)}
            </div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
              <MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.loc} · <Globe size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {t.lang.join(', ')}
            </div>
            {t.a11y.length > 0 && <div style={{ display: 'flex', gap: '0.3rem', marginBottom: '0.5rem' }}>{t.a11y.map(a => <span key={a} className="mh-badge mh-badge-green">{a}</span>)}</div>}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem', borderTop: '1px solid #f3f4f6' }}>
              <span style={{ fontWeight: 700, color: '#5b21b6' }}>{t.price} <span style={{ fontWeight: 400, fontSize: '0.7rem', color: '#9ca3af' }}>so'm/seans</span></span>
              <div style={{ display: 'flex', gap: '0.3rem' }}>
                {t.online && <button className="mh-btn mh-btn-primary" style={{ padding: '0.35rem 0.7rem', fontSize: '0.72rem' }}><Video size={12} /> Online</button>}
                <a href={`tel:+998`} className="mh-btn mh-btn-outline" style={{ padding: '0.35rem 0.7rem', fontSize: '0.72rem', textDecoration: 'none' }}><Phone size={12} /></a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
