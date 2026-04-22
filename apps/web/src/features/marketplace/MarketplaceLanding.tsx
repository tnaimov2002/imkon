/**
 * MarketplaceLanding — Adaptive equipment marketplace landing
 */
import { ShoppingCart, Store, Package, MessageSquare, ChevronRight, Star, TrendingUp, Shield } from 'lucide-react';

interface Props {
  onGoCatalog: () => void;
  onGoSellers: () => void;
  onGoRequests: () => void;
}

const CATEGORIES = [
  { emoji: '🦽', name: "Aravachalar", count: 45 },
  { emoji: '🦯', name: "Ko'rish yordamchilari", count: 28 },
  { emoji: '🦻', name: "Eshitish jihozlari", count: 32 },
  { emoji: '🦿', name: "Protezlar", count: 18 },
  { emoji: '🏠', name: "Uy jihozlari", count: 56 },
  { emoji: '🚗', name: "Transport moslamalari", count: 15 },
  { emoji: '💻', name: "Texnologiya", count: 42 },
  { emoji: '🎮', name: "O'yin va dam olish", count: 24 },
  { emoji: '🏋️', name: "Sport jihozlari", count: 35 },
  { emoji: '📱', name: "Mobil ilovalar", count: 20 },
];

const FEATURED = [
  { emoji: '🦽', name: "Elektr aravachasi — Freedom X1", price: "12 500 000", rating: 4.9, seller: "MedTech UZ", hot: true, gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '🦻', name: "Bluetooth eshitish apparati", price: "3 200 000", rating: 4.7, seller: "AudioCare", hot: false, gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)' },
  { emoji: '🦯', name: "Aqlli oq tayoq — SmartCane", price: "1 800 000", rating: 4.8, seller: "VisionTech", hot: true, gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { emoji: '💺', name: "Ergonomik o'rindiq — ComfortPro", price: "4 500 000", rating: 4.6, seller: "Comfort Home", hot: false, gradient: 'linear-gradient(135deg, #dc2626, #f43f5e)' },
];

export function MarketplaceLanding({ onGoCatalog, onGoSellers, onGoRequests }: Props) {
  return (
    <div>
      {/* Hero */}
      <div className="mk-hero" role="banner">
        <div className="mk-hero-badge"><ShoppingCart size={14} /> IMKON Savdo Bozori</div>
        <h1 className="mk-hero-title">Moslashtirilgan jihozlar bozori 🛒</h1>
        <p className="mk-hero-sub">
          Nogironlar uchun maxsus jihozlar, texnologiyalar va kundalik hayot yordamchilari — tasdiqlangan sotuvchilardan.
        </p>
        <div className="mk-hero-stats">
          <div className="mk-hero-stat"><Package size={16} /> <div><strong>300+</strong> mahsulot</div></div>
          <div className="mk-hero-stat"><Store size={16} /> <div><strong>25</strong> sotuvchi</div></div>
          <div className="mk-hero-stat"><Shield size={16} /> <div><strong>100%</strong> tasdiqlangan</div></div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mk-section">
        <div className="mk-cat-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
          {[
            { key: 'catalog', emoji: '🛒', label: "Mahsulotlar katalogi", handler: onGoCatalog },
            { key: 'sellers', emoji: '🏪', label: "Sotuvchilar", handler: onGoSellers },
            { key: 'requests', emoji: '📝', label: "Maxsus buyurtma", handler: onGoRequests },
          ].map(a => (
            <button key={a.key} className="mk-cat-card" onClick={a.handler} aria-label={a.label}>
              <div className="mk-cat-emoji">{a.emoji}</div>
              <div className="mk-cat-name">{a.label}</div>
              <ChevronRight size={14} style={{ margin: '0.25rem auto 0', color: '#9ca3af' }} />
            </button>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div className="mk-section">
        <div className="mk-section-header">
          <h2 className="mk-section-title">📂 Kategoriyalar</h2>
          <button className="mk-section-link" onClick={onGoCatalog}>Barchasini ko'rish →</button>
        </div>
        <div className="mk-cat-grid">
          {CATEGORIES.map(c => (
            <button key={c.name} className="mk-cat-card" onClick={onGoCatalog} aria-label={c.name}>
              <div className="mk-cat-emoji">{c.emoji}</div>
              <div className="mk-cat-name">{c.name}</div>
              <div className="mk-cat-count">{c.count} mahsulot</div>
            </button>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div className="mk-section">
        <div className="mk-section-header">
          <h2 className="mk-section-title">
            <TrendingUp size={18} style={{ display: 'inline', verticalAlign: '-3px', color: '#f59e0b', marginRight: '0.4rem' }} />
            Mashhur mahsulotlar
          </h2>
        </div>
        <div className="mk-product-grid">
          {FEATURED.map(p => (
            <div key={p.name} className="mk-product-card" tabIndex={0} role="article" aria-label={p.name}>
              <div className="mk-product-img" style={{ background: p.gradient }}>
                <span>{p.emoji}</span>
                {p.hot && <span className="mk-price-tag">🔥 Mashhur</span>}
              </div>
              <div className="mk-product-body">
                <div className="mk-product-title">{p.name}</div>
                <div className="mk-product-seller">{p.seller}</div>
                <div className="mk-product-meta">
                  <span className="mk-product-price">{p.price} so'm</span>
                  <span className="mk-product-rating"><Star size={13} fill="#f59e0b" /> {p.rating}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Trust Badges */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        {[
          { emoji: '✅', title: 'Tasdiqlangan sotuvchilar', desc: "Barcha sotuvchilar tekshirilgan" },
          { emoji: '🔄', title: "14 kunlik qaytarish", desc: "Moslashmasa qaytarishingiz mumkin" },
          { emoji: '🚚', title: "Bepul yetkazib berish", desc: "500 000 so'mdan ortiq buyurtmalarga" },
          { emoji: '💬', title: "Mutaxassis maslahati", desc: "Tanlashda yordam beramiz" },
        ].map(b => (
          <div key={b.title} style={{ background: 'white', borderRadius: '14px', padding: '1.25rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
            <div style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{b.emoji}</div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.2rem' }}>{b.title}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{b.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
