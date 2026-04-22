/**
 * InclusiveEducation — Education resources for children with disabilities
 */
import { useState } from 'react';
import { ArrowLeft, BookOpen, Home, Monitor, Building, Star, MapPin, ExternalLink, ChevronRight } from 'lucide-react';

interface InclusiveEducationProps {
  onBack: () => void;
}

type EduType = 'special_school' | 'inclusive' | 'home' | 'online';

interface EducationResource {
  id: string;
  title: string;
  type: EduType;
  description: string;
  location?: string;
  rating?: number;
  ageRange: string;
  features: string[];
  url?: string;
}

const TYPE_CONFIG: Record<EduType, { label: string; color: string; icon: typeof Building; emoji: string }> = {
  special_school: { label: 'Maxsus maktab', color: '#3b82f6', icon: Building, emoji: '🏫' },
  inclusive: { label: 'Inklyuziv maktab', color: '#16a34a', icon: BookOpen, emoji: '📚' },
  home: { label: 'Uy ta\'limi', color: '#8b5cf6', icon: Home, emoji: '🏠' },
  online: { label: 'Onlayn kurs', color: '#d97706', icon: Monitor, emoji: '💻' },
};

const DEMO_RESOURCES: EducationResource[] = [
  {
    id: '1', title: 'Toshkent maxsus maktab-internati #37', type: 'special_school',
    description: "Eshitish va ko'rish buzilishi bor bolalar uchun. Individual o'quv dasturlari.",
    location: 'Toshkent, Yakkasaroy tumani', rating: 4.5, ageRange: '7-18 yosh',
    features: ['Braille o\'qitish', 'Imo-ishora tili', 'Professional ta\'lim'],
  },
  {
    id: '2', title: "1-son inklyuziv maktab", type: 'inclusive',
    description: "Barcha bolalar uchun ochiq. Maxsus pedagoglar va yordamchi vositalar bilan jihozlangan.",
    location: 'Toshkent, Mirzo Ulug\'bek tumani', rating: 4.3, ageRange: '6-16 yosh',
    features: ['Rampa va lift', 'Maxsus pedagog', 'Kichik sinflar'],
  },
  {
    id: '3', title: "Uy ta'limi dasturi", type: 'home',
    description: "Uyda individual o'qitish. Davlat tomonidan ta'minlanadi. Haftasiga 3-5 soat.",
    ageRange: '6-18 yosh',
    features: ['Individual dars', 'Davlat kafolati', 'Attestatsiya imkoni'],
  },
  {
    id: '4', title: 'Autism Speaks Uzbekistan', type: 'online',
    description: "Autizm spektri buzilishi bor bolalar va ota-onalari uchun onlayn kurslar.",
    ageRange: '2-12 yosh', url: 'https://example.com',
    features: ['Video darslar', 'ABA mashqlar', 'Ota-onalar seminari'],
  },
  {
    id: '5', title: "Logoped.uz — Nutq mashqlari", type: 'online',
    description: "Nutq rivojlantirish bo'yicha interaktiv mashqlar va o'yinlar.",
    ageRange: '3-10 yosh', url: 'https://example.com',
    features: ['O\'yin formatida', 'Har kunlik mashq', 'Progress kuzatuvi'],
  },
];

export function InclusiveEducation({ onBack }: InclusiveEducationProps) {
  const [resources] = useState(DEMO_RESOURCES);
  const [activeType, setActiveType] = useState<EduType | null>(null);

  const filtered = activeType ? resources.filter((r) => r.type === activeType) : resources;

  return (
    <div className="bolalar-education">
      {/* Header */}
      <div className="bolalar-section-header">
        <button className="bolalar-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="bolalar-section-title">Inklyuziv ta'lim</h1>
          <p className="bolalar-section-subtitle">Bolangiz uchun eng yaxshi ta'lim</p>
        </div>
      </div>

      {/* Type Filter */}
      <div className="bolalar-edu-types">
        {(Object.entries(TYPE_CONFIG) as [EduType, typeof TYPE_CONFIG[EduType]][]).map(([key, config]) => {
          const Icon = config.icon;
          const isActive = activeType === key;
          return (
            <button
              key={key}
              className={`bolalar-edu-type ${isActive ? 'bolalar-edu-type--active' : ''}`}
              onClick={() => setActiveType(isActive ? null : key)}
              style={isActive ? { borderColor: config.color, color: config.color } : {}}
            >
              <div className="bolalar-edu-type__icon" style={isActive ? { backgroundColor: config.color } : {}}>
                <Icon className="h-5 w-5" />
              </div>
              <span>{config.label}</span>
            </button>
          );
        })}
      </div>

      {/* Resources List */}
      <div className="bolalar-edu-list">
        {filtered.map((res) => {
          const config = TYPE_CONFIG[res.type];
          return (
            <div key={res.id} className="bolalar-edu-card">
              <div className="bolalar-edu-card__badge" style={{ backgroundColor: `${config.color}15`, color: config.color }}>
                {config.emoji} {config.label}
              </div>
              <h3 className="bolalar-edu-card__title">{res.title}</h3>
              <p className="bolalar-edu-card__desc">{res.description}</p>
              <div className="bolalar-edu-card__features">
                {res.features.map((f) => (
                  <span key={f} className="bolalar-edu-feature">{f}</span>
                ))}
              </div>
              <div className="bolalar-edu-card__meta">
                <span className="bolalar-edu-card__age">👶 {res.ageRange}</span>
                {res.location && <span><MapPin className="h-3.5 w-3.5" /> {res.location}</span>}
                {res.rating && (
                  <span><Star className="h-3.5 w-3.5" style={{ color: '#f59e0b' }} /> {res.rating}</span>
                )}
              </div>
              <div className="bolalar-edu-card__action">
                {res.url ? (
                  <a href={res.url} target="_blank" rel="noopener noreferrer" className="bolalar-btn bolalar-btn--outline bolalar-btn--sm">
                    <ExternalLink className="h-3.5 w-3.5" />
                    Saytga o'tish
                  </a>
                ) : (
                  <button className="bolalar-btn bolalar-btn--outline bolalar-btn--sm">
                    <ChevronRight className="h-3.5 w-3.5" />
                    Batafsil
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
