/**
 * SellerDirectory — Verified adaptive equipment sellers
 */
import { ArrowLeft, Star, MapPin, Phone, Globe, ShieldCheck, Package } from 'lucide-react';

interface Props { onBack: () => void; }

const SELLERS = [
  {
    initials: 'MT', name: "MedTech UZ", type: "Tibbiy jihozlar",
    desc: "O'zbekistonda eng katta moslashtirilgan tibbiy jihozlar yetkazib beruvchisi. 15 yillik tajriba.",
    products: 85, rating: 4.9, reviews: 234, loc: 'Toshkent',
    verified: true, delivery: true, warranty: '2 yil',
    specialties: ['Aravachalar', 'Tibbiy karavotlar', 'Hammom jihozlari'],
  },
  {
    initials: 'VT', name: "VisionTech", type: "Ko'rish texnologiyalari",
    desc: "Ko'zi ojiz fuqarolar uchun zamonaviy texnologik yechimlar. Braille qurilmalar va aqlli tayoqlar.",
    products: 42, rating: 4.8, reviews: 156, loc: 'Toshkent',
    verified: true, delivery: true, warranty: '1 yil',
    specialties: ['Oq tayoqlar', 'Ekran o\'quvchilar', 'Braille'],
  },
  {
    initials: 'AC', name: "AudioCare", type: "Eshitish jihozlari",
    desc: "Eshitish apparatlari va aksessuarlarining rasmiy distribyutori. Bepul diagnostika.",
    products: 38, rating: 4.7, reviews: 189, loc: 'Toshkent, Samarqand',
    verified: true, delivery: true, warranty: '3 yil',
    specialties: ['Eshitish apparatlari', 'FM tizimlar', 'Koxlear implant'],
  },
  {
    initials: 'PF', name: "ProFit UZ", type: "Protez va ortopedik",
    desc: "Individual protez tayyorlash. 3D skanerlash va maxsus materiallar. Sport va kundalik protezlar.",
    products: 24, rating: 4.9, reviews: 87, loc: 'Toshkent',
    verified: true, delivery: false, warranty: '5 yil',
    specialties: ['Oyoq protezlari', 'Qo\'l protezlari', 'Sport protezlari'],
  },
  {
    initials: 'CH', name: "Comfort Home", type: "Uy moslashmasi",
    desc: "Uyni nogironlar uchun moslashtirilgan jihozlar bilan ta'minlash. O'rnatish xizmati bor.",
    products: 65, rating: 4.6, reviews: 142, loc: 'Toshkent, Buxoro',
    verified: true, delivery: true, warranty: '2 yil',
    specialties: ['Ergonomik mebel', 'Xavfsizlik dastaklar', 'Lift tizimlar'],
  },
  {
    initials: 'AA', name: "AutoAdapt", type: "Transport moslamalari",
    desc: "Avtomobillarni nogironlar uchun moslashtirilgan boshqaruv tizimlari bilan jihozlash.",
    products: 18, rating: 4.5, reviews: 43, loc: 'Toshkent',
    verified: true, delivery: false, warranty: '3 yil',
    specialties: ['Qo\'l boshqaruv', 'Aravachasi lifti', 'Signal tizimlari'],
  },
  {
    initials: 'SH', name: "SafeHome UZ", type: "Xavfsizlik jihozlari",
    desc: "Hammom, oshxona va yashash xonalari uchun xavfsizlik jihozlari va moslashtirilgan aksessuarlar.",
    products: 48, rating: 4.8, reviews: 98, loc: 'Butun O\'zbekiston',
    verified: true, delivery: true, warranty: '1 yil',
    specialties: ['Dastaklar', 'Kayfiyatsiz pol', 'Signalizatsiya'],
  },
  {
    initials: 'GA', name: "GameAccess", type: "O'yin texnologiyalari",
    desc: "Moslashtirilgan o'yin kontrollerlari, joystiklar va kompyuter aksessuarlari.",
    products: 30, rating: 4.7, reviews: 76, loc: 'Onlayn',
    verified: true, delivery: true, warranty: '1 yil',
    specialties: ['Joystiklar', 'Bir tugmali boshqaruv', 'Ko\'z bilan boshqaruv'],
  },
];

export function SellerDirectory({ onBack }: Props) {
  return (
    <div>
      <button className="mk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🏪 Tasdiqlangan sotuvchilar</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Barcha sotuvchilar tekshirilgan va sertifikatlangan</p>

      <div className="mk-seller-grid">
        {SELLERS.map(s => (
          <div key={s.name} className="mk-seller-card" tabIndex={0} role="article" aria-label={s.name}>
            <div className="mk-seller-avatar">{s.initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.15rem' }}>
                <div className="mk-seller-name">{s.name}</div>
                {s.verified && <ShieldCheck size={14} style={{ color: '#059669' }} />}
              </div>
              <div className="mk-seller-type">{s.type}</div>
              <p style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.4, marginBottom: '0.5rem' }}>{s.desc}</p>

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                {s.specialties.map(sp => <span key={sp} className="mk-badge mk-badge-amber">{sp}</span>)}
              </div>

              <div style={{ display: 'flex', gap: '1rem', fontSize: '0.75rem', color: '#6b7280' }}>
                <span><Package size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {s.products} mahsulot</span>
                <span style={{ color: '#f59e0b', fontWeight: 700 }}><Star size={11} fill="#f59e0b" style={{ verticalAlign: '-2px' }} /> {s.rating} ({s.reviews})</span>
                <span><MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {s.loc}</span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                {s.delivery && <span className="mk-badge mk-badge-green">🚚 Yetkazib berish</span>}
                <span className="mk-badge mk-badge-blue">🛡️ Kafolat: {s.warranty}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
