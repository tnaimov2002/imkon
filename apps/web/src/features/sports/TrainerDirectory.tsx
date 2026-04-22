/**
 * TrainerDirectory — Specialized trainers for PWDs
 */
import { useState } from 'react';
import { ArrowLeft, Star, MapPin, Clock, Shield, Search } from 'lucide-react';

interface Props { onBack: () => void; }

const TRAINERS = [
  {
    name: 'Aziz Karimov', initials: 'AK',
    spec: "Moslashtirilgan suzish, Kuch mashqlari",
    exp: 12, rating: 4.9, reviews: 47,
    location: 'Toshkent', online: true, inPerson: true,
    disabilities: ["Harakat cheklangan", "Amputatsiya"],
    price: "120 000 so'm / seans",
    nextSlot: 'Bugun 15:00',
    certified: true,
  },
  {
    name: 'Dilnoza Rashidova', initials: 'DR',
    spec: "Moslashtirilgan yoga, Meditatsiya",
    exp: 8, rating: 4.8, reviews: 63,
    location: 'Toshkent', online: true, inPerson: true,
    disabilities: ["Barcha turlar"],
    price: "80 000 so'm / seans",
    nextSlot: 'Ertaga 10:00',
    certified: true,
  },
  {
    name: 'Bobur Aliyev', initials: 'BA',
    spec: "Paralimpik basketbol, Atletika",
    exp: 15, rating: 5.0, reviews: 31,
    location: 'Toshkent', online: false, inPerson: true,
    disabilities: ["Aravachada harakatlanuvchi"],
    price: "150 000 so'm / seans",
    nextSlot: 'Dushanba 09:00',
    certified: true,
  },
  {
    name: 'Gulnora Xasanova', initials: 'GX',
    spec: "Bolalar fitnes, Zumba moslashtirilgan",
    exp: 6, rating: 4.7, reviews: 28,
    location: 'Samarqand', online: true, inPerson: true,
    disabilities: ["Bolalar uchun", "Serebral falaj"],
    price: "70 000 so'm / seans",
    nextSlot: 'Bugun 17:00',
    certified: false,
  },
  {
    name: 'Rustam Normatov', initials: 'RN',
    spec: "Kamonchilik, Stol tennisi",
    exp: 10, rating: 4.6, reviews: 19,
    location: 'Buxoro', online: true, inPerson: true,
    disabilities: ["Qo'l harakati cheklangan", "Ko'rish zaif"],
    price: "90 000 so'm / seans",
    nextSlot: 'Seshanba 14:00',
    certified: true,
  },
  {
    name: 'Sevara Mirzayeva', initials: 'SM',
    spec: "Reabilitatsiya fitnes, Suzish",
    exp: 9, rating: 4.9, reviews: 55,
    location: 'Toshkent', online: true, inPerson: true,
    disabilities: ["Orqa miya jarohati", "Amputatsiya"],
    price: "130 000 so'm / seans",
    nextSlot: 'Bugun 11:00',
    certified: true,
  },
];

const SPEC_FILTERS = ['Barchasi', 'Paralimpik', 'Suzish', 'Yoga', 'Kuch', 'Atletika', 'Onlayn'];

export function TrainerDirectory({ onBack }: Props) {
  const [filter, setFilter] = useState('Barchasi');
  const [search, setSearch] = useState('');

  const filtered = TRAINERS.filter(t => {
    if (search && !t.name.toLowerCase().includes(search.toLowerCase()) && !t.spec.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'Barchasi') return true;
    if (filter === 'Onlayn') return t.online;
    if (filter === 'Paralimpik') return t.spec.toLowerCase().includes('paralimpik');
    return t.spec.toLowerCase().includes(filter.toLowerCase());
  });

  return (
    <div>
      <button className="sp-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🏋️ Murabbiylar katalogi
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Nogironlar bilan ishlashga ixtisoslashgan malakali murabbiylar
      </p>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input
          type="search"
          placeholder="Murabbiy qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', borderRadius: '12px',
            border: '1.5px solid #e5e7eb', fontSize: '0.85rem', minHeight: '44px', outline: 'none',
          }}
          aria-label="Murabbiy qidirish"
        />
      </div>

      <div className="sp-filters" style={{ marginBottom: '1.5rem' }}>
        {SPEC_FILTERS.map(f => (
          <button key={f} className={`sp-filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      <div className="sp-trainer-grid">
        {filtered.map(t => (
          <div key={t.name} className="sp-trainer-card" tabIndex={0} role="article" aria-label={t.name}>
            <div className="sp-trainer-avatar">{t.initials}</div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <div className="sp-trainer-name">{t.name}</div>
                {t.certified && <Shield size={14} style={{ color: '#059669' }} aria-label="Tasdiqlangan" />}
              </div>
              <div className="sp-trainer-spec">{t.spec}</div>
              <div className="sp-trainer-meta">
                <span className="sp-trainer-rating"><Star size={13} fill="#f59e0b" /> {t.rating} ({t.reviews})</span>
                <span className="sp-trainer-meta-item"><MapPin size={12} /> {t.location}</span>
                <span className="sp-trainer-meta-item"><Clock size={12} /> {t.exp} yil</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                {t.disabilities.map(d => <span key={d} className="sp-badge">{d}</span>)}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                <span className="sp-trainer-price">{t.price}</span>
                <button className="sp-btn sp-btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }}>
                  Band qilish
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
