import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';

interface Props { onBack: () => void; }

const CATEGORIES = [
  { emoji: '👋', name: "Salomlashish", count: 15, signs: ['Salom', 'Xayr', 'Hayrli tong', 'Hayrli kech', 'Qanday hollar?', 'Yaxshi', 'Rahmat'] },
  { emoji: '🔢', name: "Raqamlar", count: 20, signs: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '20', '50', '100'] },
  { emoji: '🔤', name: "Alifbo", count: 29, signs: ['A', 'B', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N'] },
  { emoji: '👨‍👩‍👧‍👦', name: "Oila", count: 18, signs: ['Ona', 'Ota', 'Aka', 'Opa', 'Bola', 'Oila', 'Er', 'Xotin', 'Buvi', 'Bobo'] },
  { emoji: '🍎', name: "Ovqat va ichimlik", count: 25, signs: ['Ovqat', 'Suv', 'Non', 'Go\'sht', 'Meva', 'Sabzavot', 'Choy', 'Qahva'] },
  { emoji: '🏫', name: "Ta'lim", count: 22, signs: ['Maktab', 'O\'qituvchi', 'Kitob', 'Yozish', 'O\'qish', 'Dars', 'Sinf'] },
  { emoji: '🏥', name: "Salomatlik", count: 20, signs: ['Shifokor', 'Kasalxona', 'Dori', 'Og\'riq', 'Yordam', 'Tez yordam'] },
  { emoji: '🚗', name: "Transport", count: 15, signs: ['Mashina', 'Avtobus', 'Metro', 'Piyoda', 'Yo\'l', 'Bekat'] },
  { emoji: '📅', name: "Vaqt va kun", count: 18, signs: ['Bugun', 'Ertaga', 'Kecha', 'Hozir', 'Soat', 'Hafta', 'Oy', 'Yil'] },
  { emoji: '😊', name: "Hissiyotlar", count: 16, signs: ['Xursand', 'G\'amgin', 'Xafa', 'Hayron', 'Qo\'rqish', 'Sevish', 'Ishonish'] },
  { emoji: '🎨', name: "Ranglar", count: 12, signs: ['Qizil', 'Ko\'k', 'Yashil', 'Sariq', 'Oq', 'Qora', 'Pushti'] },
  { emoji: '⚖️', name: "Huquqiy", count: 14, signs: ['Huquq', 'Qonun', 'Sudya', 'Advokat', 'Jinoyat', 'Jazo'] },
];

export function SignDictionary({ onBack }: Props) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<number | null>(null);

  const filtered = search ? CATEGORIES.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.signs.some(s => s.toLowerCase().includes(search.toLowerCase()))) : CATEGORIES;

  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📖 Ishoralar lug'ati</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>500+ ishora — kategoriyalar bo'yicha</p>

      <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
        <Search size={16} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.25rem', borderRadius: '12px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} placeholder="Ishora qidirish..." value={search} onChange={e => setSearch(e.target.value)} aria-label="Qidirish" />
      </div>

      {selectedCat === null ? (
        <div className="usl-grid">
          {filtered.map((c, i) => (
            <button key={c.name} className="usl-card" onClick={() => setSelectedCat(i)} tabIndex={0} aria-label={c.name}>
              <div className="usl-card-banner" style={{ background: 'var(--usl-gradient)' }}>{c.emoji}</div>
              <div className="usl-card-body">
                <div className="usl-card-title">{c.name}</div>
                <span className="usl-badge usl-badge-green">{c.count} ishora</span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <>
          <button className="usl-back" onClick={() => setSelectedCat(null)}><ArrowLeft size={14} /> {filtered[selectedCat]?.name}</button>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.75rem' }}>
            {filtered[selectedCat]?.signs.map(s => (
              <div key={s} className="usl-sign-card" tabIndex={0}>
                <div className="usl-sign-emoji">🤟</div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{s}</div>
                <span className="usl-badge usl-badge-green" style={{ marginTop: '0.3rem' }}>Ko'rish</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
