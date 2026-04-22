import { useState } from 'react';
import { ArrowLeft, MapPin, Star } from 'lucide-react';

interface Props { onBack: () => void; }

const DESTINATIONS = [
  { emoji: '🕌', name: 'Registon maydoni', loc: 'Samarqand', cat: 'Tarixiy', rating: 4.9, desc: "Uchta madrasa — Ulug'bek, Sherdor va Tillakori. Rampa va audio gid mavjud.", a11y: ['♿', '🔊', '🦯', '🤟'], gradient: 'linear-gradient(135deg, #b45309, #f59e0b)' },
  { emoji: '🏰', name: "Ark qal'asi", loc: 'Buxoro', cat: 'Tarixiy', rating: 4.8, desc: "2000 yillik qal'a. Aravachaga mos yo'laklar va lift mavjud.", a11y: ['♿', '🔊'], gradient: 'linear-gradient(135deg, #7c3aed, #a78bfa)' },
  { emoji: '🏛️', name: "Ichan-Qal'a", loc: 'Xiva', cat: 'Tarixiy', rating: 4.9, desc: "UNESCO meros. Moslashtirilgan yo'laklar va braille belgilari.", a11y: ['♿', '🔊', '🤟', '⠿'], gradient: 'linear-gradient(135deg, #0369a1, #0ea5e9)' },
  { emoji: '🌄', name: "Chimgan tog'lari", loc: 'Toshkent vil.', cat: 'Tabiat', rating: 4.7, desc: "Moslashtirilgan yo'laklar va kanatli yo'l. Aravachaga mos dam olish maskani.", a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { emoji: '🏜️', name: 'Qizilqum sahrosi', loc: "Navoiy", cat: 'Tabiat', rating: 4.6, desc: "Moslashtirilgan safari turlari. Maxsus transport va yurtiqa.", a11y: ['♿'], gradient: 'linear-gradient(135deg, #dc2626, #f97316)' },
  { emoji: '💧', name: "Charvak suv ombori", loc: 'Toshkent vil.', cat: 'Tabiat', rating: 4.7, desc: "Moslashtirilgan plyaj va qayiq sayri. Aravachaga mos infrastruktura.", a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #0284c7, #38bdf8)' },
  { emoji: '🕋', name: "Shohizinda necropol'i", loc: 'Samarqand', cat: 'Tarixiy', rating: 4.8, desc: "Temuriylar maqbaralari. Rampa va audio gid bor.", a11y: ['♿', '🔊'], gradient: 'linear-gradient(135deg, #4338ca, #6366f1)' },
  { emoji: '🌳', name: "Botanika bog'i", loc: 'Toshkent', cat: "Bog'lar", rating: 4.5, desc: "5000+ o'simlik turi. Aravachaga to'liq mos yo'laklar.", a11y: ['♿', '🦽', '🦯'], gradient: 'linear-gradient(135deg, #15803d, #22c55e)' },
  { emoji: '🎡', name: "Toshkentland", loc: 'Toshkent', cat: "Ko'ngilochar", rating: 4.4, desc: "Moslashtirilgan attraksionlar va dam olish hududi.", a11y: ['♿', '🦽'], gradient: 'linear-gradient(135deg, #db2777, #f472b6)' },
  { emoji: '🏔️', name: "Zaamin milliy bog'i", loc: 'Jizzax', cat: 'Tabiat', rating: 4.6, desc: "Tog' sanatoriyasi va moslashtirilgan piyoda yo'laklar.", a11y: ['♿', '🔊'], gradient: 'linear-gradient(135deg, #0d9488, #14b8a6)' },
];

const CATS = ['Barchasi', 'Tarixiy', 'Tabiat', "Bog'lar", "Ko'ngilochar"];

export function AccessibleDestinations({ onBack }: Props) {
  const [cat, setCat] = useState('Barchasi');
  const filtered = cat === 'Barchasi' ? DESTINATIONS : DESTINATIONS.filter(d => d.cat === cat);

  return (
    <div>
      <button className="tr-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="tr-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>🗺️ Moslashtirilgan sayohat manzillari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>O'zbekiston bo'ylab barcha uchun ochiq joylar</p>

      <div className="tr-filters" style={{ marginBottom: '1.5rem' }}>
        {CATS.map(c => <button key={c} className={`tr-filter-chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      <div className="tr-grid">
        {filtered.map(d => (
          <div key={d.name} className="tr-loc-card" tabIndex={0} role="article" aria-label={d.name}>
            <div className="tr-loc-banner" style={{ background: d.gradient }}>{d.emoji}</div>
            <div className="tr-loc-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="tr-loc-title">{d.name}</div>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#f59e0b' }}><Star size={13} fill="#f59e0b" /> {d.rating}</span>
              </div>
              <div className="tr-loc-loc"><MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {d.loc} · <span className="tr-badge tr-badge-sky">{d.cat}</span></div>
              <p style={{ fontSize: '0.8rem', color: '#6b7280', lineHeight: 1.4, margin: '0.4rem 0' }}>{d.desc}</p>
              <div className="tr-a11y-badges">{d.a11y.map(a => <span key={a} className="tr-a11y-badge">{a}</span>)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
