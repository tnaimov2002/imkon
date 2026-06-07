/**
 * CreativeWorkshops — Accessible art/music/craft workshops
 */
import { ArrowLeft, Calendar, MapPin, Users, Clock } from 'lucide-react';

interface Props { onBack: () => void; }

const WORKSHOPS = [
  {
    emoji: '🎨', title: "Og'iz bilan rasm chizish", trainer: "Nilufar Karimova",
    desc: "Qo'l harakatsiz rassom bo'lish mumkinligini o'rganing. Barcha materiallar taqdim etiladi.",
    loc: 'Toshkent', date: "Har hafta Shanba", time: "10:00-13:00",
    enrolled: 8, max: 12, free: true, online: true,
    disabilities: ["Qo'l harakati cheklangan", "Serebral falaj"],
  },
  {
    emoji: '🎹', title: "Moslashtirilgan pianino darsi", trainer: "Kamola Usmanova",
    desc: "Maxsus asboblar bilan pianino chalishni o'rganing. Bir qo'l bilan chalish texnikasi.",
    loc: 'Toshkent', date: "Dush, Chor", time: "15:00-16:30",
    enrolled: 5, max: 8, free: false, online: true,
    disabilities: ["Amputatsiya", "Qo'l harakati cheklangan"],
  },
  {
    emoji: '🏺', title: "Moslashtirilgan kulolchilik", trainer: "Sardor Aliyev",
    desc: "Bir qo'l bilan loy tashlash va buyumlar yasash. Terapevtik ta'sir bilan.",
    loc: "Hunarmandchilik Markazi", date: "Sesh, Pay", time: "11:00-13:00",
    enrolled: 6, max: 10, free: true, online: false,
    disabilities: ["Amputatsiya", "Barcha turlar"],
  },
  {
    emoji: '📷', title: "Moslashtirilgan fotosurat darsi", trainer: "Dilnoza Rashidova",
    desc: "Ko'rish zaif va aravachada harakatlanuvchilar uchun fotosurat texnikasi.",
    loc: 'Onlayn', date: "Har hafta Juma", time: "16:00-18:00",
    enrolled: 15, max: 20, free: true, online: true,
    disabilities: ["Ko'rish zaif", "Aravachada harakatlanuvchi"],
  },
  {
    emoji: '🎭', title: "Inkluziv drama to'garagi", trainer: "Malika Saidova",
    desc: "Imo-ishora tili va jismoniy ifoda orqali sahna san'atini o'rganing.",
    loc: "Yoshlar Ijod Saroyi", date: "Chor, Sha", time: "14:00-16:00",
    enrolled: 10, max: 15, free: true, online: false,
    disabilities: ["Eshitish zaif", "Barcha turlar"],
  },
  {
    emoji: '🧶', title: "An'anaviy kashta to'garagi", trainer: "Gulbahor Xolmatova",
    desc: "O'zbek an'anaviy kashtachiligi — maxsus ramkalar va moslashtirilgan ignalar bilan.",
    loc: "Buxoro", date: "Dush, Jum", time: "10:00-12:00",
    enrolled: 7, max: 10, free: true, online: true,
    disabilities: ["Oyoq falaji", "Aravachada harakatlanuvchi"],
  },
  {
    emoji: '🎵', title: "Musiqa terapiyasi", trainer: "Odil Rahimov",
    desc: "Musiqa orqali ruhiy salomatlikni yaxshilash. Maxsus cholg'u asboblari taqdim etiladi.",
    loc: "Toshkent", date: "Sesh, Pay", time: "16:00-17:30",
    enrolled: 12, max: 15, free: true, online: true,
    disabilities: ["Barcha turlar"],
  },
  {
    emoji: '✍️', title: "Ijodiy yozuv ustaxonasi", trainer: "Nodira Xoliqova",
    desc: "She'riyat va hikoya yozish bo'yicha. Ovozli kiritish va Braille bilan.",
    loc: "Onlayn", date: "Shanba", time: "11:00-13:00",
    enrolled: 18, max: 25, free: true, online: true,
    disabilities: ["Ko'rish zaif", "Barcha turlar"],
  },
];

export function CreativeWorkshops({ onBack }: Props) {
  return (
    <div>
      <button className="cu-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <h1 className="cu-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>
        🎶 Ijodiy ustaxonalar
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Professional murabbiylar boshchiligida moslashtirilgan ijodiy darslar
      </p>

      <div className="cu-grid">
        {WORKSHOPS.map(w => (
          <div key={w.title} className="cu-card" tabIndex={0} role="article" aria-label={w.title}>
            <div className="cu-card-banner" style={{ background: 'linear-gradient(135deg, #4f46e5, #8b5cf6, #d946ef)', height: '80px' }}>
              <span>{w.emoji}</span>
            </div>
            <div className="cu-card-body">
              <div className="cu-card-title">{w.title}</div>
              <div style={{ fontSize: '0.8rem', color: '#6d28d9', fontWeight: 600, marginBottom: '0.35rem' }}>👤 {w.trainer}</div>
              <div className="cu-card-desc">{w.desc}</div>

              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                <MapPin size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {w.loc} · <Calendar size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {w.date} · <Clock size={11} style={{ display: 'inline', verticalAlign: '-2px' }} /> {w.time}
              </div>

              <div className="cu-card-meta" style={{ marginBottom: '0.5rem' }}>
                {w.disabilities.map(d => <span key={d} className="cu-badge cu-badge-fuchsia">{d}</span>)}
                {w.online && <span className="cu-badge cu-badge-indigo">🌐 Onlayn</span>}
                {w.free ? <span className="cu-badge cu-badge-emerald">✓ Bepul</span> : <span className="cu-badge cu-badge-amber">💎 Pullik</span>}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                  <Users size={12} style={{ display: 'inline', verticalAlign: '-2px' }} /> {w.enrolled}/{w.max}
                </span>
                <button className="cu-btn cu-btn-primary" style={{ padding: '0.35rem 0.8rem', fontSize: '0.75rem' }}>
                  Yozilish
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
