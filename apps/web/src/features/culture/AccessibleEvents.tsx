/**
 * AccessibleEvents — Cultural events calendar with accessibility info
 */
import { useState } from 'react';
import { ArrowLeft, MapPin, Clock, Accessibility, Eye, Ear, Volume2 } from 'lucide-react';

interface Props { onBack: () => void; }

const EVENTS = [
  {
    day: '25', month: 'Apr', title: "Nogiron rassomlar ko'rgazmasi",
    loc: "Toshkent San'at Markazi", time: '10:00 - 18:00', type: "Ko'rgazma",
    desc: "30+ nogiron rassom asarlari namoyishi. Sensorli materiallar va audio tavsiflari mavjud.",
    a11y: ['wheelchair', 'audio_desc', 'braille', 'sign'],
    free: true,
  },
  {
    day: '1', month: 'May', title: "Moslashtirilgan musiqa festivali",
    loc: 'Alisher Navoiy Teatri', time: '14:00 - 21:00', type: 'Festival',
    desc: "20+ musiqachilar ishtirokida inkluziv musiqa festivali. Imozali tarjima va loop tizimi bor.",
    a11y: ['wheelchair', 'sign', 'loop', 'quiet_room'],
    free: false,
  },
  {
    day: '8', month: 'May', title: "Inkluziv raqslari ko'rgazmasi",
    loc: 'Yoshlar Ijod Saroyi', time: '16:00 - 19:00', type: 'Shou',
    desc: "Moslashtirilgan raqslar guruhlari bilan professional saxna. Barcha imkoniyatlar uchun.",
    a11y: ['wheelchair', 'audio_desc', 'sign'],
    free: true,
  },
  {
    day: '15', month: 'May', title: "Keramika ustaxonasi",
    loc: "Hunarmandchilik Markazi", time: '10:00 - 13:00', type: 'Ustaxona',
    desc: "Maxsus moslashtirilgan keramika darsi. Bir qo'l bilan ishlash mumkin. Murabbiy yordami bor.",
    a11y: ['wheelchair', 'adaptive_tools'],
    free: true,
  },
  {
    day: '20', month: 'May', title: "''Yorug'lik va soya'' — foto ko'rgazma",
    loc: "Foto Galeriya Toshkent", time: '11:00 - 17:00', type: "Ko'rgazma",
    desc: "Ko'zi ojiz fotosuratchilar tomonidan yaratilgan asarlar. Sensorli materiallar bilan boyitilgan.",
    a11y: ['wheelchair', 'braille', 'audio_desc', 'tactile'],
    free: true,
  },
  {
    day: '25', month: 'May', title: "O'zbek klassik musiqasi kechasi",
    loc: "Konservatoriya", time: '18:00 - 20:00', type: 'Konsert',
    desc: "Milliy cholg'u asboblarida jonli ijro. Tebranish o'rindiqlari va imozali tarjima mavjud.",
    a11y: ['wheelchair', 'sign', 'vibro_seats', 'loop'],
    free: false,
  },
  {
    day: '2', month: 'Iyun', title: "Bolalar uchun san'at festivali",
    loc: "Bolalar Ijod Saroyi", time: '09:00 - 15:00', type: 'Festival',
    desc: "Maxsus ehtiyojli bolalar va ota-onalar uchun ijodiy kun. Sensorli o'yinlar, rasm, musiqa.",
    a11y: ['wheelchair', 'quiet_room', 'sensory', 'adaptive_tools'],
    free: true,
  },
  {
    day: '10', month: 'Iyun', title: "She'riyat kechasi — Navoiy asarlari",
    loc: "Navoiy kutubxonasi", time: '17:00 - 19:00', type: "She'riyat",
    desc: "Braille va audio formatda she'rlar o'qish. Ko'zi ojiz va eshitish qiyin fuqarolar uchun.",
    a11y: ['wheelchair', 'braille', 'audio_desc', 'sign'],
    free: true,
  },
];

const A11Y_ICONS: Record<string, { emoji: string; label: string }> = {
  wheelchair: { emoji: '♿', label: 'Aravachaga mos' },
  audio_desc: { emoji: '🔊', label: 'Audio tavsif' },
  braille: { emoji: '⠿', label: 'Braille' },
  sign: { emoji: '🤟', label: 'Imo-ishora tarjima' },
  loop: { emoji: '🔁', label: 'Audio loop' },
  quiet_room: { emoji: '🤫', label: 'Tinch xona' },
  vibro_seats: { emoji: '📳', label: "Tebranish o'rindiqlari" },
  tactile: { emoji: '🤲', label: 'Sensorli materiallar' },
  sensory: { emoji: '🌈', label: 'Sensorli tajriba' },
  adaptive_tools: { emoji: '🛠️', label: 'Moslashtirilgan asboblar' },
};

const FILTERS = ['Barchasi', "Ko'rgazma", 'Festival', 'Konsert', 'Ustaxona', 'Shou', "She'riyat"];

export function AccessibleEvents({ onBack }: Props) {
  const [filter, setFilter] = useState('Barchasi');

  const filtered = filter === 'Barchasi' ? EVENTS : EVENTS.filter(e => e.type === filter);

  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🎭 Moslashtirilgan madaniy tadbirlar
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Barcha tadbirlar maxsus imkoniyatlar to'g'risidagi ma'lumot bilan ta'minlangan
      </p>

      <div className="cu-filters" style={{ marginBottom: '1.5rem' }}>
        {FILTERS.map(f => (
          <button key={f} className={`cu-filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>

      {filtered.map((e, i) => (
        <div key={i} className="cu-event-card" tabIndex={0} role="article" aria-label={e.title}>
          <div className="cu-event-date">
            <span className="day">{e.day}</span>
            <span className="month">{e.month}</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.25rem' }}>
              <div className="cu-event-title">{e.title}</div>
              <span className="cu-badge cu-badge-violet">{e.type}</span>
              {e.free && <span className="cu-badge cu-badge-emerald">Bepul</span>}
            </div>
            <div className="cu-event-loc">
              <MapPin size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {e.loc} · <Clock size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {e.time}
            </div>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', margin: '0.35rem 0', lineHeight: 1.4 }}>{e.desc}</p>
            <div className="cu-a11y-badges">
              {e.a11y.map(a => (
                <span key={a} className="cu-a11y-badge" title={A11Y_ICONS[a]?.label} aria-label={A11Y_ICONS[a]?.label}>
                  {A11Y_ICONS[a]?.emoji}
                </span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
