/**
 * ActivityDiscovery — 18+ adapted sports/activities grid
 */
import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';

interface Props { onBack: () => void; }

const ACTIVITIES = [
  { emoji: '🏀', name: "Moslashtirilgan basketbol", desc: "Nogironlar aravachasida basketbol", categories: ['jamoaviy', 'raqobatli'], paralympic: true, disabilities: ["Harakat cheklangan"] },
  { emoji: '🏓', name: "Stol tennisi", desc: "Barcha uchun mos stol tennisi", categories: ['yakka', 'raqobatli'], paralympic: true, disabilities: ["Harakat cheklangan", "Ko'rish zaif"] },
  { emoji: '🏊', name: "Suzish", desc: "Moslashtirilgan suzish dasturlari", categories: ['yakka', 'sog\'liq'], paralympic: true, disabilities: ["Barcha turlar"] },
  { emoji: '🏋️', name: "Kuch mashqlari", desc: "Xavfsiz kuch mashqlari dasturi", categories: ['yakka', 'sog\'liq'], paralympic: false, disabilities: ["Harakat cheklangan", "Amputatsiya"] },
  { emoji: '🧘', name: "Moslashtirilgan yoga", desc: "Har qanday daraja uchun yoga", categories: ['yakka', 'sog\'liq'], paralympic: false, disabilities: ["Barcha turlar"] },
  { emoji: '💃', name: "Raqsga solingan fitness", desc: "Quvnoq moslashtirilgan raqslar", categories: ['guruh', 'sog\'liq'], paralympic: false, disabilities: ["Barcha turlar"] },
  { emoji: '🎯', name: "Kurash san'ati", desc: "Moslashtirilgan jang san'atlari", categories: ['yakka', 'raqobatli'], paralympic: false, disabilities: ["Harakat cheklangan"] },
  { emoji: '🚴', name: "Velosiped", desc: "Qo'l velosiped va trike mashqlari", categories: ['yakka', 'sog\'liq'], paralympic: true, disabilities: ["Oyoq harakati cheklangan"] },
  { emoji: '⚽', name: "Futbol", desc: "Ko'rlar futboli, amputantlar futboli", categories: ['jamoaviy', 'raqobatli'], paralympic: true, disabilities: ["Ko'rish zaif", "Amputatsiya"] },
  { emoji: '🏒', name: "Chanada hokkey", desc: "Muzda chanali hokkey o'yini", categories: ['jamoaviy', 'raqobatli'], paralympic: true, disabilities: ["Oyoq harakati cheklangan"] },
  { emoji: '🎳', name: "Bouling", desc: "Rampali bouling imkoniyatlari", categories: ['yakka', 'dam olish'], paralympic: false, disabilities: ["Barcha turlar"] },
  { emoji: '🎾', name: "Tennis", desc: "Aravachada tennis o'yini", categories: ['yakka', 'raqobatli'], paralympic: true, disabilities: ["Oyoq harakati cheklangan"] },
  { emoji: '🏹', name: "Kamondan otish", desc: "Moslashtirilgan kamonchilik", categories: ['yakka', 'raqobatli'], paralympic: true, disabilities: ["Harakat cheklangan"] },
  { emoji: '🏆', name: "Yengil atletika", desc: "Yugurish, otish, sakrash", categories: ['yakka', 'raqobatli'], paralympic: true, disabilities: ["Barcha turlar"] },
  { emoji: '🧗', name: "Alpinizm", desc: "Moslashtirilgan toqqa chiqish", categories: ['yakka', 'dam olish'], paralympic: false, disabilities: ["Turli darajalar"] },
  { emoji: '🎣', name: "Baliq ovi", desc: "Moslashtirilgan baliq tutish", categories: ['yakka', 'dam olish'], paralympic: false, disabilities: ["Barcha turlar"] },
  { emoji: '🧠', name: "Aqliy sport", desc: "Shaxmat, go, Scrabble", categories: ['yakka', 'raqobatli'], paralympic: false, disabilities: ["Barcha turlar"] },
  { emoji: '🌊', name: "Suv polosi", desc: "Moslashtirilgan suv polosi", categories: ['jamoaviy', 'raqobatli'], paralympic: false, disabilities: ["Turli darajalar"] },
];

const FILTERS = ['Barchasi', 'Paralimpik', 'Yakka', 'Jamoaviy', "Sog'liq", 'Dam olish', 'Raqobatli'];

export function ActivityDiscovery({ onBack }: Props) {
  const [filter, setFilter] = useState('Barchasi');
  const [search, setSearch] = useState('');

  const filtered = ACTIVITIES.filter(a => {
    if (search && !a.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter === 'Barchasi') return true;
    if (filter === 'Paralimpik') return a.paralympic;
    return a.categories.some(c => c.toLowerCase() === filter.toLowerCase());
  });

  return (
    <div>
      <button className="sp-back" onClick={onBack}>
        <ArrowLeft size={16} /> Orqaga
      </button>

      <h1 className="sp-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🏀 Sport turlarini kashf qiling
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        18 dan ortiq moslashtirilgan sport va mashq turlari — har bir qobiliyat uchun
      </p>

      {/* Search */}
      <div style={{ position: 'relative', marginBottom: '1rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input
          type="search"
          placeholder="Sport turini qidirish..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '0.7rem 1rem 0.7rem 2.5rem', borderRadius: '12px',
            border: '1.5px solid #e5e7eb', fontSize: '0.85rem', minHeight: '44px',
            outline: 'none',
          }}
          aria-label="Sport turini qidirish"
        />
      </div>

      {/* Filters */}
      <div className="sp-filters" style={{ marginBottom: '1.5rem' }}>
        {FILTERS.map(f => (
          <button
            key={f}
            className={`sp-filter-chip ${filter === f ? 'active' : ''}`}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="sp-activity-grid">
        {filtered.map(a => (
          <div key={a.name} className="sp-activity-card" tabIndex={0} role="button" aria-label={a.name}>
            <div className="sp-activity-emoji">{a.emoji}</div>
            <div className="sp-activity-name">{a.name}</div>
            <div className="sp-activity-desc">{a.desc}</div>
            <div className="sp-activity-badges">
              {a.paralympic && <span className="sp-badge paralympic">🏅 Paralimpik</span>}
              {a.categories.slice(0, 2).map(c => (
                <span key={c} className="sp-badge">{c}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="sp-empty">
          <div className="sp-empty-emoji">🔍</div>
          <div className="sp-empty-title">Hech narsa topilmadi</div>
          <div className="sp-empty-desc">Boshqa filtr yoki qidiruv so'zini sinab ko'ring</div>
        </div>
      )}
    </div>
  );
}
