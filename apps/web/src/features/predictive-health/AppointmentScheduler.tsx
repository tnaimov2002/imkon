import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
interface Props { onBack: () => void; }

const UPCOMING = [
  { emoji: '🩺', doctor: "Dr. Karimov A.R.", specialty: "Terapevt", date: "27-aprel, 10:00", location: "Shahar poliklinikasi", status: 'confirmed' },
  { emoji: '👁️', doctor: "Dr. Saidova M.", specialty: "Oftalmolog", date: "3-may, 14:30", location: "Ko'z markazi", status: 'pending' },
];

const DOCTORS = [
  { emoji: '🩺', name: "Dr. Karimov A.R.", specialty: "Terapevt", rating: 4.8, available: "Du-Ju 09:00-17:00", a11y: ['♿ Qulay', '🤟 Imo-ishora'] },
  { emoji: '🧠', name: "Dr. Xolmatova S.", specialty: "Nevrolog", rating: 4.6, available: "Se-Pa 10:00-16:00", a11y: ['♿ Qulay'] },
  { emoji: '❤️', name: "Dr. Rustamov B.", specialty: "Kardiolog", rating: 4.9, available: "Du-Ju 08:00-15:00", a11y: ['♿ Qulay', '🤟 Imo-ishora', '📋 Oddiy til'] },
  { emoji: '🦴', name: "Dr. Nurmatov K.", specialty: "Ortoped", rating: 4.5, available: "Ch-Sh 09:00-14:00", a11y: ['♿ Qulay'] },
  { emoji: '🧬', name: "Dr. Azimova N.", specialty: "Endokrinolog", rating: 4.7, available: "Du-Pa 10:00-17:00", a11y: ['♿ Qulay', '📋 Oddiy til'] },
];

export function AppointmentScheduler({ onBack }: Props) {
  return (
    <div>
      <button className="ph-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ph-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📅 Shifokor uchrashuvi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Online yozilish va tibbiy tarix</p>

      {/* Upcoming */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>📌 Kelgusi uchrashuvlar</h2>
        {UPCOMING.map((a, i) => (
          <div key={i} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: `1.5px solid ${a.status === 'confirmed' ? '#a7f3d0' : '#fde68a'}`, marginBottom: '0.6rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--ph-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{a.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{a.doctor}</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{a.specialty}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280', display: 'flex', gap: '0.5rem', marginTop: '0.2rem' }}>
                <span><Calendar size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> {a.date}</span>
                <span><MapPin size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> {a.location}</span>
              </div>
            </div>
            <span className={`ph-badge ${a.status === 'confirmed' ? 'ph-badge-green' : 'ph-badge-amber'}`}>{a.status === 'confirmed' ? '✅ Tasdiqlangan' : '⏳ Kutilmoqda'}</span>
          </div>
        ))}
      </div>

      {/* Available doctors */}
      <div className="ph-section">
        <h2 className="ph-section-title" style={{ fontSize: '0.95rem' }}>👨‍⚕️ Mavjud shifokorlar</h2>
        {DOCTORS.map(d => (
          <div key={d.name} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.6rem' }}>
            <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: '#ffe4e6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{d.emoji}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>{d.name}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{d.specialty} · ⭐ {d.rating}</div>
                <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}><Clock size={10} style={{ display: 'inline', verticalAlign: '-1px' }} /> {d.available}</div>
                <div style={{ display: 'flex', gap: '0.2rem', marginTop: '0.2rem', flexWrap: 'wrap' }}>
                  {d.a11y.map(a => <span key={a} className="ph-badge ph-badge-green">{a}</span>)}
                </div>
              </div>
              <button className="ph-btn ph-btn-primary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}>Yozilish</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
