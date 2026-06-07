/**
 * AccessibleFilms — Films with accessibility features
 */
import { useState } from 'react';
import { ArrowLeft, Star, Clock, Eye, Ear, Volume2 } from 'lucide-react';

interface Props { onBack: () => void; }

const FILMS = [
  {
    emoji: '🎬', title: "Shahar va osmon", year: 2024, genre: 'Drama',
    desc: "Nogironlar aravachasida yashovchi yosh rassomning Toshkent osmonini suratga olish orzusi.",
    a11y: ['subtitles', 'audio_desc', 'sign'], rating: 4.8, dur: '105 daq',
    director: "Bobur Ismoilov",
  },
  {
    emoji: '🎭', title: "Jimjitlik melodiyasi", year: 2023, genre: 'Musiqiy',
    desc: "Kar musiqachi tebranishlar orqali musiqa his qilishni o'rganadi va konsert beradi.",
    a11y: ['subtitles', 'sign', 'no_flickr'], rating: 4.9, dur: '92 daq',
    director: "Nargiza Karimova",
  },
  {
    emoji: '🏔️', title: "Tog'lar ortida", year: 2024, genre: 'Sarguzasht',
    desc: "Ko'zi ojiz alpinist Markaziy Osiyo cho'qqilarini zabt etish haqida hujjatli film.",
    a11y: ['audio_desc', 'subtitles', 'open_captions'], rating: 4.7, dur: '88 daq',
    director: "Sanjar Tursunov",
  },
  {
    emoji: '🎨', title: "Ranglarning tili", year: 2023, genre: 'Hujjatli',
    desc: "Dunyoning turli mamlakatlaridan nogiron rassomlar hayoti haqida hujjatli film.",
    a11y: ['subtitles', 'audio_desc', 'multi_lang'], rating: 4.6, dur: '74 daq',
    director: "Dilnoza Rashidova",
  },
  {
    emoji: '⚽', title: "G'oliblar", year: 2024, genre: 'Sport',
    desc: "O'zbekiston paralimpik jamoasining Tokio O'yinlariga tayyorgarlik haqida.",
    a11y: ['subtitles', 'audio_desc', 'sign'], rating: 4.9, dur: '110 daq',
    director: "Rustam Sadikov",
  },
  {
    emoji: '🌸', title: "Bahor navo", year: 2022, genre: 'Romantika',
    desc: "Eshitish qobiliyati zaif ikki yosh insanning sevgi hikoyasi. Imo-ishora tili orqali.",
    a11y: ['subtitles', 'sign', 'open_captions'], rating: 4.5, dur: '96 daq',
    director: "Sevara Mirzayeva",
  },
  {
    emoji: '🏠', title: "Uyga yo'l", year: 2023, genre: 'Drama',
    desc: "Urush veterani uyga qaytib, yangi hayot boshlash haqida. Moslashtirilgan ko'rish imkoniyatlari.",
    a11y: ['audio_desc', 'subtitles', 'no_flickr', 'content_warning'], rating: 4.8, dur: '118 daq',
    director: "Farhod Abdullayev",
  },
  {
    emoji: '🎹', title: "So'nggi nota", year: 2024, genre: 'Triller',
    desc: "Ko'zi ojiz pianistka yoshirin jinoyatni kashf etadi. Audio tavsif yordamida to'liq tajriba.",
    a11y: ['audio_desc', 'subtitles', 'content_warning'], rating: 4.7, dur: '102 daq',
    director: "Otabek Normatov",
  },
];

const A11Y_LABELS: Record<string, { emoji: string; label: string }> = {
  subtitles: { emoji: '📝', label: 'Subtitr' },
  audio_desc: { emoji: '🔊', label: 'Audio tavsif' },
  sign: { emoji: '🤟', label: 'Imo-ishora' },
  open_captions: { emoji: '💬', label: "Ochiq subtitr" },
  no_flickr: { emoji: '✨', label: "Chaqnashsiz" },
  multi_lang: { emoji: '🌐', label: "Ko'p tilli" },
  content_warning: { emoji: '⚠️', label: 'Ogohlantirish' },
};

const GENRE_FILTERS = ['Barchasi', 'Drama', 'Hujjatli', 'Musiqiy', 'Sport', 'Sarguzasht', 'Romantika', 'Triller'];

export function AccessibleFilms({ onBack }: Props) {
  const [filter, setFilter] = useState('Barchasi');

  const filtered = filter === 'Barchasi' ? FILMS : FILMS.filter(f => f.genre === filter);

  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🎬 Moslashtirilgan filmlar
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Subtitr, audio tavsif va imo-ishora tarjimasi bilan filmlar
      </p>

      <div className="cu-filters" style={{ marginBottom: '1.5rem' }}>
        {GENRE_FILTERS.map(f => (
          <button key={f} className={`cu-filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {filtered.map(f => (
        <div key={f.title} className="cu-film-card" tabIndex={0} role="article" aria-label={f.title}>
          <div className="cu-film-poster">{f.emoji}</div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.15rem' }}>
              <div className="cu-film-title">{f.title}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', fontSize: '0.8rem', color: '#f59e0b', fontWeight: 700 }}>
                <Star size={13} fill="#f59e0b" /> {f.rating}
              </div>
            </div>
            <div className="cu-film-meta">
              {f.year} · {f.genre} · <Clock size={11} style={{ display: 'inline', verticalAlign: '-1px' }} /> {f.dur} · {f.director}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: '0.3rem 0 0.5rem', lineHeight: 1.4 }}>{f.desc}</p>
            <div className="cu-a11y-badges">
              {f.a11y.map(a => (
                <span key={a} className="cu-a11y-badge" title={A11Y_LABELS[a]?.label} aria-label={A11Y_LABELS[a]?.label}>
                  {A11Y_LABELS[a]?.emoji}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
