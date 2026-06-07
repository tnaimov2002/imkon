/**
 * ProductCatalog — Full adaptive equipment catalog
 */
import { useState } from 'react';
import { ArrowLeft, Search, Star, ShoppingCart, Heart } from 'lucide-react';

interface Props { onBack: () => void; }

const PRODUCTS = [
  { emoji: '🦽', name: "Elektr aravachasi Freedom X1", cat: 'Aravachalar', price: "12 500 000", rating: 4.9, reviews: 47, seller: "MedTech UZ", gradient: 'linear-gradient(135deg, #b45309, #f59e0b)', inStock: true, featured: true },
  { emoji: '🦽', name: "Yengil aravachasi SportLite", cat: 'Aravachalar', price: "7 800 000", rating: 4.7, reviews: 32, seller: "MobilityUZ", gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)', inStock: true, featured: false },
  { emoji: '🦽', name: "Bolalar aravachasi KidGo", cat: 'Aravachalar', price: "5 200 000", rating: 4.8, reviews: 28, seller: "MedTech UZ", gradient: 'linear-gradient(135deg, #ec4899, #f472b6)', inStock: true, featured: false },
  { emoji: '🦯', name: "Aqlli oq tayoq SmartCane", cat: "Ko'rish", price: "1 800 000", rating: 4.8, reviews: 63, seller: "VisionTech", gradient: 'linear-gradient(135deg, #059669, #10b981)', inStock: true, featured: true },
  { emoji: '🔊', name: "Ekran o'quvchi qurilma", cat: "Ko'rish", price: "2 400 000", rating: 4.6, reviews: 19, seller: "VisionTech", gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)', inStock: true, featured: false },
  { emoji: '⌨️', name: "Braille klaviaturasi", cat: "Ko'rish", price: "3 100 000", rating: 4.5, reviews: 14, seller: "TechAccess", gradient: 'linear-gradient(135deg, #4338ca, #6366f1)', inStock: false, featured: false },
  { emoji: '🦻', name: "Bluetooth eshitish apparati", cat: 'Eshitish', price: "3 200 000", rating: 4.7, reviews: 51, seller: "AudioCare", gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)', inStock: true, featured: true },
  { emoji: '📱', name: "Eshitish uchun FM tizimi", cat: 'Eshitish', price: "1 500 000", rating: 4.4, reviews: 22, seller: "AudioCare", gradient: 'linear-gradient(135deg, #2563eb, #3b82f6)', inStock: true, featured: false },
  { emoji: '🦿', name: "Sport protezi — RunPro", cat: 'Protezlar', price: "18 000 000", rating: 5.0, reviews: 8, seller: "ProFit UZ", gradient: 'linear-gradient(135deg, #dc2626, #ef4444)', inStock: true, featured: true },
  { emoji: '🤖', name: "Bionik qo'l protezi", cat: 'Protezlar', price: "35 000 000", rating: 4.9, reviews: 5, seller: "ProFit UZ", gradient: 'linear-gradient(135deg, #78350f, #b45309)', inStock: false, featured: false },
  { emoji: '💺', name: "Ergonomik o'rindiq ComfortPro", cat: 'Uy jihozlari', price: "4 500 000", rating: 4.6, reviews: 38, seller: "Comfort Home", gradient: 'linear-gradient(135deg, #b45309, #d97706)', inStock: true, featured: false },
  { emoji: '🚿', name: "Hammom xavfsizlik dastak", cat: 'Uy jihozlari', price: "450 000", rating: 4.8, reviews: 89, seller: "SafeHome UZ", gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)', inStock: true, featured: false },
  { emoji: '🛏️', name: "Tibbiy ko'tarma karavot", cat: 'Uy jihozlari', price: "8 900 000", rating: 4.7, reviews: 17, seller: "Comfort Home", gradient: 'linear-gradient(135deg, #4f46e5, #818cf8)', inStock: true, featured: false },
  { emoji: '🚗', name: "Qo'l bilan boshqarish tizimi", cat: 'Transport', price: "6 200 000", rating: 4.5, reviews: 11, seller: "AutoAdapt", gradient: 'linear-gradient(135deg, #1e40af, #3b82f6)', inStock: true, featured: false },
  { emoji: '🏋️', name: "Moslashtirilgan sport dastgoh", cat: 'Sport', price: "9 500 000", rating: 4.6, reviews: 15, seller: "FitAccess", gradient: 'linear-gradient(135deg, #059669, #22c55e)', inStock: true, featured: false },
  { emoji: '🎮', name: "Moslashtirilgan o'yin joystik", cat: "O'yin", price: "1 200 000", rating: 4.7, reviews: 34, seller: "GameAccess", gradient: 'linear-gradient(135deg, #7c3aed, #d946ef)', inStock: true, featured: false },
];

const CATS = ['Barchasi', 'Aravachalar', "Ko'rish", 'Eshitish', 'Protezlar', 'Uy jihozlari', 'Transport', 'Sport', "O'yin"];

export function ProductCatalog({ onBack }: Props) {
  const [cat, setCat] = useState('Barchasi');
  const [search, setSearch] = useState('');

  const filtered = PRODUCTS.filter(p => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (cat === 'Barchasi') return true;
    return p.cat === cat;
  });

  return (
    <div>
      <button className="mk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🛒 Mahsulotlar katalogi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{PRODUCTS.length} ta moslashtirilgan jihoz va texnologiya</p>

      <div className="mk-search">
        <Search size={16} className="mk-search-icon" />
        <input type="search" placeholder="Mahsulot qidirish..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Mahsulot qidirish" />
      </div>

      <div className="mk-filters" style={{ marginBottom: '1.5rem' }}>
        {CATS.map(c => (
          <button key={c} className={`mk-filter-chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="mk-product-grid">
        {filtered.map(p => (
          <div key={p.name} className="mk-product-card" tabIndex={0} role="article" aria-label={p.name}>
            <div className="mk-product-img" style={{ background: p.gradient }}>
              <span>{p.emoji}</span>
              {!p.inStock && <span className="mk-price-tag">Mavjud emas</span>}
              {p.featured && p.inStock && <span className="mk-price-tag">⭐ Tavsiya</span>}
            </div>
            <div className="mk-product-body">
              <div className="mk-product-title">{p.name}</div>
              <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.35rem' }}>
                <span className="mk-badge mk-badge-amber">{p.cat}</span>
                {p.inStock ? <span className="mk-badge mk-badge-green">✓ Mavjud</span> : <span className="mk-badge mk-badge-rose">✗ Tugagan</span>}
              </div>
              <div className="mk-product-seller">{p.seller} · {p.reviews} sharh</div>
              <div className="mk-product-meta">
                <span className="mk-product-price">{p.price} so'm</span>
                <span className="mk-product-rating"><Star size={13} fill="#f59e0b" /> {p.rating}</span>
              </div>
              {p.inStock && (
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                  <button className="mk-btn mk-btn-primary" style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem' }}><ShoppingCart size={14} /> Savatga</button>
                  <button className="mk-btn mk-btn-outline" style={{ padding: '0.4rem 0.6rem' }}><Heart size={14} /></button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
