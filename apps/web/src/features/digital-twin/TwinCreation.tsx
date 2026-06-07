import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onComplete: () => void; }

const STEPS = ['Tushuntirish', "Ma'lumotlar", 'Shaxsiyat', 'Avatar', 'Tekshirish'];

export function TwinCreation({ onBack, onComplete }: Props) {
  const [step, setStep] = useState(0);

  return (
    <div>
      <button className="twin-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="twin-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>🪞 Dublyor yaratish</h1>
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.25rem' }}>
        {STEPS.map((s, i) => <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--twin-gradient)' : '#e5e7eb' }} />)}
      </div>

      {step === 0 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🪞</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem' }}>Raqamli dublyoringiz</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem', lineHeight: 1.6 }}>Bu AI-ga asoslangan dublyoringiz. U sizning ma'lumotlaringiz va muloqot uslubingizni o'rganadi. Siz muhim suhbatlarga tayyorlanish, ko'nikmalarni mashq qilish uchun foydalanasiz.</p>
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(1)} style={{ width: '100%' }}>Tushundim — davom etish →</button>
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>Qaysi ma'lumotlarni ulashmoqchisiz?</h3>
          {[
            { emoji: '👤', name: 'Profil asoslari', desc: 'Ism, yosh, manzil', enabled: true },
            { emoji: '♿', name: 'Nogironlik profili', desc: 'Tashxis, VITEK', enabled: true },
            { emoji: '🏥', name: 'Tibbiy xulosa', desc: "Tibbiy tarix ko'chirma", enabled: false },
            { emoji: '💼', name: 'Ish tarixi', desc: 'Ishga aloqador ma\'lumotlar', enabled: true },
            { emoji: '🎓', name: "Ta'lim", desc: "O'quv muassasalar va sertifikatlar", enabled: true },
            { emoji: '🎯', name: "Maqsadlar va qiziqishlar", desc: "Shaxsiy maqsadlar", enabled: false },
          ].map(s => (
            <div key={s.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '1.2rem' }}>{s.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{s.name}</div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{s.desc}</div>
              </div>
              <div style={{ width: 36, height: 20, borderRadius: 10, background: s.enabled ? '#14b8a6' : '#d1d5db', cursor: 'pointer', position: 'relative' }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: 'white', position: 'absolute', top: 3, left: s.enabled ? 19 : 3 }} />
              </div>
            </div>
          ))}
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(2)} style={{ width: '100%', marginTop: '0.75rem' }}>Davom →</button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>Muloqot uslubingizni kalibrlash</h3>
          {[
            { q: "Siz odatda qanday gaplashasiz?", opts: ['Rasman', 'Erkin', 'Aralash'] },
            { q: "Muhim qarorlarda nima muhimroq?", opts: ['Mantiq', 'Hissiyot', 'Oila fikri'] },
            { q: "Yangi odamlar bilan qanday muloqot qilasiz?", opts: ['Jiddiy', 'Ochiq', 'Ehtiyotkor'] },
          ].map((item, i) => (
            <div key={i} style={{ background: 'white', borderRadius: '12px', padding: '0.85rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem' }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem', marginBottom: '0.4rem' }}>{item.q}</div>
              <div style={{ display: 'flex', gap: '0.3rem' }}>
                {item.opts.map((o, j) => (
                  <button key={o} className="twin-btn" style={{ background: j === 0 ? 'var(--twin-gradient)' : '#f3f4f6', color: j === 0 ? 'white' : '#374151', flex: 1, fontSize: '0.75rem', padding: '0.3rem' }}>{o}</button>
                ))}
              </div>
            </div>
          ))}
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(3)} style={{ width: '100%', marginTop: '0.75rem' }}>Davom →</button>
        </div>
      )}

      {step === 3 && (
        <div style={{ textAlign: 'center', background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🧑‍💻</div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Avatar tanlash</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
            {['🧑', '👩', '🧔', '👨‍🦽', '👩‍🦯', '🧑‍🦱', '👨‍🦲', '🐧'].map(a => (
              <div key={a} style={{ fontSize: '2rem', background: '#f0fdfa', borderRadius: 12, padding: '0.5rem', cursor: 'pointer', border: a === '🧑' ? '2px solid #14b8a6' : '2px solid transparent' }}>{a}</div>
            ))}
          </div>
          <button className="twin-btn twin-btn-primary" onClick={() => setStep(4)} style={{ width: '100%' }}>Davom →</button>
        </div>
      )}

      {step === 4 && (
        <div style={{ textAlign: 'center', padding: '2rem 0' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.25rem' }}>Dublyoringiz tayyor!</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>AI dublyoringiz yaratildi. Endi mashq qilish va tayyorlanishni boshlashingiz mumkin.</p>
          <button className="twin-btn twin-btn-primary" onClick={onComplete} style={{ width: '100%' }}>📊 Dublyor paneliga o'tish</button>
        </div>
      )}
    </div>
  );
}
