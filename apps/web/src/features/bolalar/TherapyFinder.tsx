/**
 * TherapyFinder — Find therapists and rehabilitation specialists
 */
import { useState } from 'react';
import { ArrowLeft, Search, MapPin, Star, Phone, Clock, Filter, Heart } from 'lucide-react';

interface TherapyFinderProps {
  onBack: () => void;
}

type SpecialistType = 'logoped' | 'psychologist' | 'physiotherapist' | 'defectologist' | 'occupational';

interface Specialist {
  id: string;
  name: string;
  type: SpecialistType;
  rating: number;
  reviews: number;
  experience: string;
  location: string;
  phone: string;
  available: boolean;
  price: string;
  specializations: string[];
  photo?: string;
}

const TYPE_CONFIG: Record<SpecialistType, { label: string; color: string; emoji: string }> = {
  logoped: { label: 'Logoped', color: '#3b82f6', emoji: '🗣️' },
  psychologist: { label: 'Psixolog', color: '#8b5cf6', emoji: '🧠' },
  physiotherapist: { label: 'Fizioterapevt', color: '#16a34a', emoji: '💪' },
  defectologist: { label: 'Defektolog', color: '#d97706', emoji: '📖' },
  occupational: { label: 'Ergoterapeut', color: '#ef4444', emoji: '🎨' },
};

const DEMO_SPECIALISTS: Specialist[] = [
  {
    id: '1',
    name: 'Karimova Dilnoza',
    type: 'logoped',
    rating: 4.8,
    reviews: 47,
    experience: '12 yil',
    location: 'Toshkent, Yunusobod tumani',
    phone: '+998 90 123 4567',
    available: true,
    price: '80,000 so\'m/seans',
    specializations: ['Nutq buzilishi', 'Duduqlanish', 'Autizm spektri'],
  },
  {
    id: '2',
    name: 'Rahimov Jasur',
    type: 'psychologist',
    rating: 4.9,
    reviews: 63,
    experience: '15 yil',
    location: 'Toshkent, Chilonzor tumani',
    phone: '+998 91 234 5678',
    available: true,
    price: '100,000 so\'m/seans',
    specializations: ['Bolalar psixologiyasi', 'ABA terapiya', 'Oilaviy maslahat'],
  },
  {
    id: '3',
    name: 'Abdullayeva Nargiza',
    type: 'physiotherapist',
    rating: 4.7,
    reviews: 31,
    experience: '8 yil',
    location: 'Toshkent, Mirzo Ulug\'bek tumani',
    phone: '+998 93 345 6789',
    available: false,
    price: '70,000 so\'m/seans',
    specializations: ['Tserebral falaj', 'Motorika rivojlantirish', 'Massaj'],
  },
  {
    id: '4',
    name: 'Tursunov Sherzod',
    type: 'defectologist',
    rating: 4.6,
    reviews: 22,
    experience: '10 yil',
    location: 'Toshkent, Sergeli tumani',
    phone: '+998 94 456 7890',
    available: true,
    price: '60,000 so\'m/seans',
    specializations: ['Eshitish buzilishi', 'Maxsus ta\'lim', 'Braille'],
  },
  {
    id: '5',
    name: 'Mirzayeva Gulnora',
    type: 'occupational',
    rating: 4.5,
    reviews: 18,
    experience: '6 yil',
    location: 'Toshkent, Shayxontohur tumani',
    phone: '+998 95 567 8901',
    available: true,
    price: '75,000 so\'m/seans',
    specializations: ['Sensori integratsiya', 'Kundalik ko\'nikmalar', 'O\'yin terapiyasi'],
  },
];

export function TherapyFinder({ onBack }: TherapyFinderProps) {
  const [specialists] = useState<Specialist[]>(DEMO_SPECIALISTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeType, setActiveType] = useState<SpecialistType | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const filtered = specialists
    .filter((s) => !activeType || s.type === activeType)
    .filter((s) => !searchQuery || s.name.toLowerCase().includes(searchQuery.toLowerCase()) || s.specializations.some((sp) => sp.toLowerCase().includes(searchQuery.toLowerCase())));

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="bolalar-therapy">
      {/* Header */}
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="bolalar-section-title">Terapiya va mutaxassislar</h1>
          <p className="bolalar-section-subtitle">{filtered.length} ta mutaxassis topildi</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bolalar-toolbar">
        <div className="bolalar-search">
          <Search className="h-4 w-4 bolalar-search__icon" />
          <input
            type="text"
            className="bolalar-search__input"
            placeholder="Ism yoki mutaxassislik bo'yicha qidirish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="bolalar-filter-chips">
          <button
            className={`bolalar-filter-chip ${!activeType ? 'bolalar-filter-chip--active' : ''}`}
            onClick={() => setActiveType(null)}
          >
            Barchasi
          </button>
          {(Object.entries(TYPE_CONFIG) as [SpecialistType, typeof TYPE_CONFIG[SpecialistType]][]).map(([key, config]) => (
            <button
              key={key}
              className={`bolalar-filter-chip ${activeType === key ? 'bolalar-filter-chip--active' : ''}`}
              onClick={() => setActiveType(activeType === key ? null : key)}
              style={activeType === key ? { borderColor: config.color, color: config.color } : {}}
            >
              {config.emoji} {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* Specialists Grid */}
      <div className="bolalar-specialists">
        {filtered.map((spec) => {
          const config = TYPE_CONFIG[spec.type];
          const isFav = favorites.has(spec.id);
          return (
            <div key={spec.id} className="bolalar-specialist-card">
              <div className="bolalar-specialist-card__header">
                <div className="bolalar-specialist-card__avatar" style={{ backgroundColor: `${config.color}15`, color: config.color }}>
                  {spec.name.charAt(0)}
                </div>
                <div className="bolalar-specialist-card__info">
                  <h3 className="bolalar-specialist-card__name">{spec.name}</h3>
                  <span className="bolalar-specialist-card__type" style={{ color: config.color }}>
                    {config.emoji} {config.label}
                  </span>
                </div>
                <button
                  className={`bolalar-fav-btn ${isFav ? 'bolalar-fav-btn--active' : ''}`}
                  onClick={() => toggleFavorite(spec.id)}
                  aria-label={isFav ? 'Sevimlilardan olib tashlash' : 'Sevimlilar'}
                >
                  <Heart className="h-4 w-4" />
                </button>
              </div>

              <div className="bolalar-specialist-card__rating">
                <Star className="h-4 w-4" style={{ color: '#f59e0b', fill: '#f59e0b' }} />
                <span className="bolalar-specialist-card__rating-value">{spec.rating}</span>
                <span className="bolalar-specialist-card__reviews">({spec.reviews} sharh)</span>
                <span className="bolalar-specialist-card__exp">{spec.experience} tajriba</span>
              </div>

              <div className="bolalar-specialist-card__specs">
                {spec.specializations.map((s) => (
                  <span key={s} className="bolalar-spec-tag">{s}</span>
                ))}
              </div>

              <div className="bolalar-specialist-card__footer">
                <div className="bolalar-specialist-card__meta">
                  <span><MapPin className="h-3.5 w-3.5" /> {spec.location}</span>
                  <span><Clock className="h-3.5 w-3.5" /> {spec.price}</span>
                </div>
                <div className="bolalar-specialist-card__actions">
                  <span className={`bolalar-availability ${spec.available ? 'bolalar-availability--yes' : 'bolalar-availability--no'}`}>
                    {spec.available ? '● Bo\'sh vaqt bor' : '● Band'}
                  </span>
                  {spec.available && (
                    <a href={`tel:${spec.phone}`} className="bolalar-btn bolalar-btn--primary bolalar-btn--sm">
                      <Phone className="h-3.5 w-3.5" />
                      Qo'ng'iroq
                    </a>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
