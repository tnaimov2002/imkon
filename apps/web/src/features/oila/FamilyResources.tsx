/**
 * FamilyResources — Shared family documents and benefits
 */
import { useState } from 'react';
import { ArrowLeft, FileText, Download, Upload, Search, Filter, ExternalLink, Shield, Star, Clock } from 'lucide-react';

interface FamilyResourcesProps {
  onBack: () => void;
}

interface Resource {
  id: string;
  title: string;
  category: 'document' | 'benefit' | 'guide' | 'contact';
  description: string;
  uploadedBy?: string;
  date: string;
  shared: boolean;
  important: boolean;
}

const CATEGORY_CONFIG = {
  document: { label: 'Hujjat', color: '#3b82f6', icon: '📄' },
  benefit: { label: 'Imtiyoz', color: '#16a34a', icon: '💰' },
  guide: { label: "Qo'llanma", color: '#8b5cf6', icon: '📖' },
  contact: { label: "Aloqa", color: '#d97706', icon: '📞' },
};

const DEMO_RESOURCES: Resource[] = [
  {
    id: '1',
    title: "Nogironlik aniqlash xulosasi",
    category: 'document',
    description: "VKK xulosasi — 2-guruh, 2026-yilgacha amal qiladi",
    uploadedBy: 'Tohir',
    date: '2026-03-15',
    shared: true,
    important: true,
  },
  {
    id: '2',
    title: "Ijtimoiy nafaqa — oylik",
    category: 'benefit',
    description: "Har oyning 15-sanasida 1,200,000 so'm, Kapital bank kartasiga",
    date: '2026-04-15',
    shared: true,
    important: true,
  },
  {
    id: '3',
    title: "Transport imtiyozlari qo'llanmasi",
    category: 'guide',
    description: "Shahar transportida bepul yo'lovchi, viloyatlararo 50% chegirma",
    date: '2026-02-10',
    shared: true,
    important: false,
  },
  {
    id: '4',
    title: "Tuman XTMK aloqasi",
    category: 'contact',
    description: "Ijtimoiy himoya inspektori: Karimova G., tel: +998 71 123 4567",
    date: '2026-01-20',
    shared: false,
    important: false,
  },
  {
    id: '5',
    title: "Dori-darmon yordami",
    category: 'benefit',
    description: "Bepul dorilar ro'yxati — oila shifokoriga murojaat qiling",
    date: '2026-03-01',
    shared: true,
    important: true,
  },
  {
    id: '6',
    title: "Bolalar uchun kursi imtiyozi",
    category: 'benefit',
    description: "Davlat maktablarida qo'shimcha ta'lim — 100% bepul",
    date: '2026-04-01',
    shared: true,
    important: false,
  },
];

export function FamilyResources({ onBack }: FamilyResourcesProps) {
  const [resources] = useState<Resource[]>(DEMO_RESOURCES);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<string | null>(null);

  const filtered = resources
    .filter((r) => !activeFilter || r.category === activeFilter)
    .filter((r) => !searchQuery || r.title.toLowerCase().includes(searchQuery.toLowerCase()) || r.description.toLowerCase().includes(searchQuery.toLowerCase()));

  const importantResources = resources.filter((r) => r.important);

  return (
    <div className="oila-resources">
      {/* Header */}
      <div className="oila-section-header">
        <button className="oila-back-btn" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div>
          <h1 className="oila-section-title">Oila resurslari</h1>
          <p className="oila-section-subtitle">{resources.length} ta resurs</p>
        </div>
        <button className="oila-btn oila-btn--primary">
          <Upload className="h-4 w-4" />
          Hujjat yuklash
        </button>
      </div>

      {/* Bookmarked / Important */}
      {importantResources.length > 0 && (
        <section className="oila-resources__important" aria-label="Muhim resurslar">
          <h2 className="oila-resources__section-title">
            <Star className="h-4 w-4" style={{ color: '#d97706' }} />
            Muhim resurslar
          </h2>
          <div className="oila-resources__important-grid">
            {importantResources.map((res) => (
              <div key={res.id} className="oila-important-card" style={{ borderLeftColor: CATEGORY_CONFIG[res.category].color }}>
                <span className="oila-important-card__icon">{CATEGORY_CONFIG[res.category].icon}</span>
                <div>
                  <h3 className="oila-important-card__title">{res.title}</h3>
                  <p className="oila-important-card__desc">{res.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search & Filter */}
      <div className="oila-resources__toolbar">
        <div className="oila-search">
          <Search className="h-4 w-4 oila-search__icon" />
          <input
            type="text"
            className="oila-search__input"
            placeholder="Resurslarni qidirish..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="oila-filter-chips">
          <button
            className={`oila-filter-chip ${!activeFilter ? 'oila-filter-chip--active' : ''}`}
            onClick={() => setActiveFilter(null)}
          >
            Barchasi
          </button>
          {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
            <button
              key={key}
              className={`oila-filter-chip ${activeFilter === key ? 'oila-filter-chip--active' : ''}`}
              onClick={() => setActiveFilter(activeFilter === key ? null : key)}
              style={activeFilter === key ? { borderColor: config.color, color: config.color } : {}}
            >
              {config.icon} {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resources List */}
      <div className="oila-resources__list">
        {filtered.map((res) => (
          <div key={res.id} className="oila-resource-row">
            <div className="oila-resource-row__icon" style={{ backgroundColor: `${CATEGORY_CONFIG[res.category].color}15`, color: CATEGORY_CONFIG[res.category].color }}>
              {CATEGORY_CONFIG[res.category].icon}
            </div>
            <div className="oila-resource-row__content">
              <h3 className="oila-resource-row__title">{res.title}</h3>
              <p className="oila-resource-row__desc">{res.description}</p>
              <div className="oila-resource-row__meta">
                <span><Clock className="h-3.5 w-3.5" /> {res.date}</span>
                {res.uploadedBy && <span>👤 {res.uploadedBy}</span>}
                {res.shared && <span><Shield className="h-3.5 w-3.5" /> Ulashilgan</span>}
              </div>
            </div>
            <div className="oila-resource-row__actions">
              <button className="oila-btn oila-btn--icon" aria-label="Yuklab olish">
                <Download className="h-4 w-4" />
              </button>
              <button className="oila-btn oila-btn--icon" aria-label="Ochish">
                <ExternalLink className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="oila-calendar__empty">
            <FileText className="h-8 w-8" />
            <p>Hech narsa topilmadi</p>
          </div>
        )}
      </div>
    </div>
  );
}
