/**
 * ArtGallery — Showcasing art by PWD artists
 */
import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';

interface Props { onBack: () => void; }

const ARTWORKS = [
  { emoji: '🎨', title: "Ranglar va his-tuyg'ular", artist: "Nilufar Karimova", medium: "Moy bo'yoq", category: "Rasm", price: "2 500 000", year: 2024 },
  { emoji: '🏺', title: "Qadimiy shahar", artist: "Sardor Aliyev", medium: "Skulptura · Loydan", category: "Skulptura", price: "4 200 000", year: 2023 },
  { emoji: '📷', title: "Har bir kun — yangi imkoniyat", artist: "Dilnoza Rashidova", medium: "Raqamli fotosurat", category: "Foto", price: "800 000", year: 2024 },
  { emoji: '🧶', title: "Ipak yo'llari", artist: "Gulbahor Xolmatova", medium: "Kashtachilik · Ipak", category: "Hunarmandchilik", price: "3 100 000", year: 2023 },
  { emoji: '🖌️', title: "Erkin parvoz", artist: "Aziz Nurmatov", medium: "Akril bo'yoq", category: "Rasm", price: "1 800 000", year: 2024 },
  { emoji: '🎭', title: "Niqoblar galeriyasi", artist: "Malika Saidova", medium: "Qog'oz va gips", category: "Skulptura", price: "1 200 000", year: 2022 },
  { emoji: '🌅', title: "Oqshom Samarqandda", artist: "Jamshid Xolbekov", medium: "Akvarel", category: "Rasm", price: "1 500 000", year: 2024 },
  { emoji: '🪡', title: "Suzani naqshlari", artist: "Zulfiya Ergasheva", medium: "An'anaviy kashta", category: "Hunarmandchilik", price: "5 500 000", year: 2023 },
  { emoji: '🖼️', title: "Toshkent tunlari", artist: "Bobur Kalandarov", medium: "Raqamli san'at", category: "Raqamli", price: "600 000", year: 2024 },
  { emoji: '📸', title: "Tabiat va inson", artist: "Shaxlo Umarova", medium: "Fotosurat seriyasi", category: "Foto", price: "1 000 000", year: 2023 },
  { emoji: '🎻', title: "Musiqa asboblari", artist: "Rustam Abdullayev", medium: "Yog'ochdan yasalgan", category: "Hunarmandchilik", price: "7 000 000", year: 2022 },
  { emoji: '🌺', title: "Bahor bog'i", artist: "Nargiza Toshpulatova", medium: "Pastel", category: "Rasm", price: "900 000", year: 2024 },
];

const CATS = ['Barchasi', 'Rasm', 'Skulptura', 'Foto', 'Hunarmandchilik', 'Raqamli'];

export function ArtGallery({ onBack }: Props) {
  const [cat, setCat] = useState('Barchasi');

  const filtered = cat === 'Barchasi' ? ARTWORKS : ARTWORKS.filter(a => a.category === cat);

  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🖼️ Nogiron rassomlar galeriyasi
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        O'zbekistonlik nogiron rassom va hunarmandlarning noyob asarlari
      </p>

      <div className="cu-filters" style={{ marginBottom: '1.5rem' }}>
        {CATS.map(c => (
          <button key={c} className={`cu-filter-chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="cu-gallery-grid">
        {filtered.map(a => (
          <div key={a.title} className="cu-gallery-item" tabIndex={0} role="article" aria-label={a.title}>
            <div className="cu-gallery-img">{a.emoji}</div>
            <div className="cu-gallery-info">
              <div className="cu-gallery-title">{a.title}</div>
              <div className="cu-gallery-artist">{a.artist}</div>
              <div className="cu-gallery-medium">{a.medium} · {a.year}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#4f46e5' }}>{a.price} so'm</span>
                <span className="cu-badge cu-badge-violet">{a.category}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
