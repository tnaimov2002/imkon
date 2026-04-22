import { ArrowLeft, TrendingUp, Lock, AlertTriangle } from 'lucide-react';

interface Props { onBack: () => void; }

const JOURNEY_SECTIONS = [
  { emoji: '📊', title: "Kayfiyat tendensiyalari", desc: "Oxirgi 30 kunlik kayfiyat grafigi", type: 'graph' },
  { emoji: '📋', title: "Skrining tarixi", desc: "PHQ-9, GAD-7 natijalari vaqt o'tishi bilan", type: 'history' },
  { emoji: '👩‍⚕️', title: "Terapiya sessiyalari jurnali", desc: "Terapevt bilan uchrashuvlar yozuvi", type: 'log' },
  { emoji: '💊', title: "Dori kuzatuvi", desc: "Dori qabul qilish tartibini kuzatish (foydalanuvchi kiritadi)", type: 'tracker' },
  { emoji: '💡', title: "Menga yordam bergan narsalar", desc: "Ishlagan strategiyalar va vositalar ro'yxati", type: 'list' },
  { emoji: '⚠️', title: "Ogohlantirish belgilarim", desc: "Shaxsiy ogohlantirish belgilari", type: 'personal' },
  { emoji: '🏆', title: "Tiklanish bosqichlari", desc: "Katta va kichik yutuqlar", type: 'milestones' },
  { emoji: '🙏', title: "Minnatdorlik jurnali", desc: "Har kuni uchta yaxshi narsa", type: 'gratitude' },
];

// Simulated mood data for last 7 days
const MOOD_DATA = [
  { day: 'Du', score: 4, emoji: '😐' },
  { day: 'Se', score: 3, emoji: '😟' },
  { day: 'Ch', score: 5, emoji: '🙂' },
  { day: 'Pa', score: 6, emoji: '😊' },
  { day: 'Ju', score: 4, emoji: '😐' },
  { day: 'Sh', score: 7, emoji: '😄' },
  { day: 'Ya', score: 5, emoji: '🙂' },
];

export function MentalHealthJourney({ onBack }: Props) {
  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📊 Shaxsiy ruhiy salomatlik safrim</h1>
      <p style={{ color: '#6b7280', fontSize: '0.85rem', marginBottom: '0.5rem' }}>Sizning maxfiy ruhiy salomatlik maydoningiz</p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginBottom: '1.5rem' }}>
        <Lock size={13} style={{ color: '#6b7280' }} />
        <span style={{ fontSize: '0.72rem', color: '#6b7280' }}>Barcha ma'lumotlar maxfiy. Faqat siz ko'rasiz.</span>
      </div>

      {/* Mood mini-chart */}
      <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>📊 Haftalik kayfiyat</h3>
          <span className="mh-badge mh-badge-green"><TrendingUp size={11} /> Yaxshilanmoqda</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 }}>
          {MOOD_DATA.map(d => (
            <div key={d.day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', flex: 1 }}>
              <span style={{ fontSize: '1rem' }}>{d.emoji}</span>
              <div style={{ width: 28, height: `${(d.score / 7) * 80}px`, background: 'var(--mh-gradient)', borderRadius: 6, transition: 'height 0.3s' }} />
              <span style={{ fontSize: '0.65rem', color: '#9ca3af', fontWeight: 600 }}>{d.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Journey sections */}
      <div className="mh-grid">
        {JOURNEY_SECTIONS.map(s => (
          <div key={s.title} className="mh-card" tabIndex={0} role="article" aria-label={s.title}>
            <div className="mh-card-banner" style={{ background: 'var(--mh-gradient)', height: 80 }}>{s.emoji}</div>
            <div className="mh-card-body">
              <div className="mh-card-title">{s.title}</div>
              <div className="mh-card-desc">{s.desc}</div>
              <span className="mh-badge mh-badge-violet"><Lock size={10} /> Maxfiy</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.72rem', color: '#92400e', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        <AlertTriangle size={13} /> Dori kuzatuvi — faqat eslatma uchun. Dorini shifokor buyrug'isiz o'zgartirmang.
      </div>
    </div>
  );
}
