import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; onComplete: () => void; }

const SETUP_STEPS = ['Tanishtirish', 'Manbalar', 'Ruxsatlar', 'Kalibrlash', 'Tayyor'];

export function EmotionSetup({ onBack, onComplete }: Props) {
  const [step, setStep] = useState(0);

  return (
    <div>
      <button className="emo-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="emo-section-title" style={{ fontSize: '1.2rem', marginBottom: '0.25rem' }}>🧪 Birinchi sozlash</h1>
      <p style={{ color: '#6b7280', fontSize: '0.78rem', marginBottom: '1rem' }}>Emotion-Aware interfeysni sozlash — 5 qadam</p>

      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
        {SETUP_STEPS.map((s, i) => (
          <div key={s} style={{ flex: 1, height: 4, borderRadius: 2, background: i <= step ? 'var(--emo-gradient)' : '#e5e7eb' }} />
        ))}
      </div>

      {step === 0 && (
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>💜</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', marginBottom: '0.5rem' }}>Sizni biroz yaxshiroq tushunishimga yordam bering</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem', lineHeight: 1.6 }}>Bu xizmat interfeysingizni hissiy holatingizga moslaydi. Charchagan bo'lsangiz — soddaroq, frustratsiya bo'lsa — muqobil yo'llar taklif qiladi.</p>
          <div style={{ background: '#f5f3ff', borderRadius: '12px', padding: '0.75rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#7c3aed' }}>
            🔒 Hech qanday video yoki ovoz saqlanmaydi. Faqat xulosalar, 30 kun ichida o'chiriladi. Istalgan vaqtda to'xtatishingiz mumkin.
          </div>
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(1)} style={{ width: '100%' }}>Davom etish →</button>
        </div>
      )}

      {step === 1 && (
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>Qaysi manbalardan foydalanilsin?</h3>
          {[
            { emoji: '⌨️', name: 'Xatti-harakat', desc: 'Yozish, harakat, xatolar', recommended: true },
            { emoji: '🕐', name: 'Vaqt naqshlari', desc: 'Foydalanish vaqti', recommended: true },
            { emoji: '📝', name: 'Matn tuyg\'usi', desc: 'Xabarlardagi kayfiyat', recommended: false },
          ].map(s => (
            <div key={s.name} style={{ background: 'white', borderRadius: '12px', padding: '0.75rem', border: '1.5px solid #f3f4f6', marginBottom: '0.4rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <span style={{ fontSize: '1.2rem' }}>{s.emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{s.name}</div>
                <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{s.desc}</div>
              </div>
              {s.recommended && <span className="emo-badge emo-badge-green">Tavsiya</span>}
              <div style={{ width: 36, height: 20, borderRadius: 10, background: s.recommended ? '#10b981' : '#d1d5db', cursor: 'pointer', position: 'relative' }}>
                <div style={{ width: 14, height: 14, borderRadius: 7, background: 'white', position: 'absolute', top: 3, left: s.recommended ? 19 : 3 }} />
              </div>
            </div>
          ))}
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(2)} style={{ width: '100%', marginTop: '0.75rem' }}>Davom etish →</button>
        </div>
      )}

      {step === 2 && (
        <div style={{ textAlign: 'center', background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🔐</div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Ruxsatlar</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Tanlangan manbalar uchun qo'shimcha ruxsat kerak emas — faqat xatti-harakat va vaqt.</p>
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(3)} style={{ width: '100%' }}>Kalibrlashga o'tish →</button>
        </div>
      )}

      {step === 3 && (
        <div style={{ textAlign: 'center', background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>📐</div>
          <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>Kalibrlash</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.5rem' }}>5-10 daqiqa oddiy foydalaning — tizim sizning asosiy holatizni o'rganadi.</p>
          <div style={{ background: '#f5f3ff', borderRadius: '12px', padding: '0.75rem', marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.82rem', color: '#7c3aed', fontWeight: 600 }}>🔄 Kalibrlash jarayonida...</div>
            <div style={{ height: 4, background: '#e5e7eb', borderRadius: 2, marginTop: '0.5rem', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: '65%', background: 'var(--emo-gradient)', borderRadius: 2 }} />
            </div>
          </div>
          <button className="emo-btn emo-btn-primary" onClick={() => setStep(4)} style={{ width: '100%' }}>Tugatish →</button>
        </div>
      )}

      {step === 4 && (
        <div style={{ textAlign: 'center', background: 'white', borderRadius: '16px', padding: '2rem', border: '1.5px solid #ddd6fe' }}>
          <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🎉</div>
          <h3 style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827', marginBottom: '0.25rem' }}>Tayyor!</h3>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Emotion-Aware interfeys sozlandi. Endi platformadan foydalanganingizda, interfeys holatligizga moslashib boradi.</p>
          <button className="emo-btn emo-btn-primary" onClick={onComplete} style={{ width: '100%' }}>📊 Holat paneliga o'tish</button>
        </div>
      )}
    </div>
  );
}
