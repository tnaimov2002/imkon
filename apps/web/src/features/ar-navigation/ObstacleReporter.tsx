import { useState } from 'react';
import { ArrowLeft, AlertTriangle, Camera, MapPin, Send } from 'lucide-react';

interface Props { onBack: () => void; }

const OBSTACLE_TYPES = [
  { emoji: '🚧', label: "Buzilgan pandus", color: '#fee2e2' },
  { emoji: '🕳️', label: "Chuqur/buzilgan yo'l", color: '#fef3c7' },
  { emoji: '🚗', label: "Noto'g'ri to'xtagan mashina", color: '#dbeafe' },
  { emoji: '🏗️', label: "Qurilish ishlari", color: '#ede9fe' },
  { emoji: '🌧️', label: "Suv/muz", color: '#cffafe' },
  { emoji: '🚪', label: "Ishlamayotgan lift", color: '#fce7f3' },
  { emoji: '📋', label: "Boshqa to'siq", color: '#f5f3ff' },
];

const RECENT_REPORTS = [
  { type: '🚧', desc: "Pandus buzilgan — Tashkent City yaqinida", time: "2 soat oldin", status: 'active', location: "Shayxontohur" },
  { type: '🕳️', desc: "Piyodalar yo'lagida chuqurlik", time: "5 soat oldin", status: 'active', location: "Chilonzor" },
  { type: '🚗', desc: "Mashina pandusni to'sib qo'ygan", time: "1 kun oldin", status: 'resolved', location: "Yunusobod" },
  { type: '🏗️', desc: "Qurilish ishlari — yo'l yopiq", time: "2 kun oldin", status: 'active', location: "Mirzo Ulug'bek" },
  { type: '🚪', desc: "Metro lift ishlamayapti", time: "3 soat oldin", status: 'active', location: "Amir Temur bekati" },
];

export function ObstacleReporter({ onBack }: Props) {
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [desc, setDesc] = useState('');

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>⚠️ To'siq xabarlash</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Yo'ldagi to'siqlarni xabar bering — boshqalarga yordam bering</p>

      {/* Report Form */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.75rem' }}>📝 Yangi xabar yuborish</h3>
        <p style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.75rem' }}>To'siq turini tanlang:</p>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          {OBSTACLE_TYPES.map(o => (
            <button key={o.label} onClick={() => setSelectedType(o.label)} style={{ background: selectedType === o.label ? 'var(--ar-gradient)' : o.color, color: selectedType === o.label ? 'white' : '#374151', border: 'none', borderRadius: '10px', padding: '0.5rem 0.75rem', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.3rem', transition: 'all 0.2s' }}>
              {o.emoji} {o.label}
            </button>
          ))}
        </div>

        <input style={{ width: '100%', padding: '0.75rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', marginBottom: '0.75rem', boxSizing: 'border-box' }} placeholder="Batafsil tasvirlang..." value={desc} onChange={e => setDesc(e.target.value)} aria-label="To'siq tavsifi" />

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="ar-btn ar-btn-outline" style={{ flex: 1, fontSize: '0.8rem' }}><Camera size={14} /> Rasm biriktirish</button>
          <button className="ar-btn ar-btn-outline" style={{ flex: 1, fontSize: '0.8rem' }}><MapPin size={14} /> Joylashuvni qo'shish</button>
        </div>

        <button className="ar-btn ar-btn-primary" disabled={!selectedType} style={{ width: '100%', marginTop: '0.75rem' }}><Send size={14} /> Xabar yuborish</button>
      </div>

      {/* Recent reports */}
      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📢 Oxirgi xabarlar</h2>
        {RECENT_REPORTS.map((r, i) => (
          <div key={i} className="ar-topic-row" tabIndex={0}>
            <div style={{ fontSize: '1.5rem' }}>{r.type}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{r.desc}</div>
              <div style={{ fontSize: '0.72rem', color: '#9ca3af' }}><MapPin size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> {r.location} · {r.time}</div>
            </div>
            <span className={`ar-badge ${r.status === 'active' ? 'ar-badge-amber' : 'ar-badge-green'}`}>{r.status === 'active' ? '⚡ Faol' : '✅ Hal qilindi'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
