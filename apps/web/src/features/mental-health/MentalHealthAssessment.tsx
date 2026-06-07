import { useState } from 'react';
import { ArrowLeft, AlertTriangle, Phone } from 'lucide-react';

interface Props { onBack: () => void; onGoCrisis: () => void; }

const PHQ9 = [
  "Biror narsa qilishga qiziqish yoki zavq kamaydi",
  "O'zingizni tushkun, g'amgin yoki umidsiz his qildingiz",
  "Uxlash yoki haddan tashqari uxlash qiyinlashdi",
  "Charchash yoki energiya kamayishi sezdingiz",
  "Ishtaha kamaydi yoki haddan tashqari ko'p yedingiz",
  "O'zingizni yomon, muvaffaqiyatsiz yoki oilaga yuk deb his qildingiz",
  "Gazetani o'qish yoki televizor ko'rish kabi ishlanarga e'tibor qaratish qiyinlashdi",
  "Boshqalar payqaydigan darajada sekin harakat qildingiz yoki teskari — juda bezovta bo'ldingiz",
  "O'lim yoki o'z-o'zingizga zarar yetkazish haqida fikrlar keldi",
];

const OPTIONS = [
  { label: "Umuman yo'q", score: 0 },
  { label: "Bir necha kun", score: 1 },
  { label: "Yarmidan ko'p kunlari", score: 2 },
  { label: "Deyarli har kuni", score: 3 },
];

function getSeverity(score: number): { level: string; color: string; text: string; action: string } {
  if (score <= 4) return { level: 'Minimal', color: '#10b981', text: "Javoblaringiz hozirgi vaqtda minimal darajada depressiv belgilar ko'rsatmoqda.", action: "O'z holatni kuzatishda davom eting." };
  if (score <= 9) return { level: 'Yengil', color: '#f59e0b', text: "Ba'zi depressiv belgilar mavjud. Bu vaqtinchalik bo'lishi mumkin.", action: "O'z-o'ziga yordam vositalari va monitoringni tavsiya qilamiz." };
  if (score <= 14) return { level: "O'rtacha", color: '#f97316', text: "Depressiv belgilar o'rtacha darajada. Professional yordam foydali bo'lishi mumkin.", action: "Terapevt bilan bog'lanishni ko'rib chiqing." };
  if (score <= 19) return { level: "O'rtacha-og'ir", color: '#ef4444', text: "Sezilarli depressiv belgilar mavjud.", action: "Terapevt bilan bog'lanishni KUCHLI tavsiya qilamiz." };
  return { level: "Og'ir", color: '#dc2626', text: "Jiddiy depressiv belgilar aniqlandi.", action: "Iltimos, tez orada mutaxassis bilan bog'laning. 1187 ga qo'ng'iroq qiling." };
}

export function MentalHealthAssessment({ onBack, onGoCrisis }: Props) {
  const [answers, setAnswers] = useState<(number | null)[]>(Array(9).fill(null));
  const [showResults, setShowResults] = useState(false);
  const total = answers.reduce<number>((s, a) => s + (a ?? 0), 0);
  const allAnswered = answers.every(a => a !== null);
  const severity = getSeverity(total);
  const progress = (answers.filter(a => a !== null).length / 9) * 100;

  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      <div className="mh-crisis-bar" role="alert">
        <span>🆘 Shoshilinch yordam kerakmi?</span>
        <a href="tel:1187" className="mh-crisis-btn"><Phone size={14} /> 1187</a>
      </div>

      <h1 className="mh-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📋 PHQ-9 — Depressiya skriningi</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', lineHeight: 1.5, marginBottom: '0.5rem' }}>So'nggi <strong>2 hafta</strong> davomida quyidagi holatlar sizni qanchalik tez-tez bezovta qildi?</p>

      <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.72rem', color: '#92400e', marginBottom: '1rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        <AlertTriangle size={13} /> Bu test tashxis qo'ymaydi — faqat skrining vositasidir.
      </div>

      <div className="mh-progress-bar"><div className="mh-progress-fill" style={{ width: `${progress}%` }} /></div>

      {!showResults ? (
        <>
          {PHQ9.map((q, i) => (
            <div key={i} className={`mh-assessment-q ${answers[i] !== null ? '' : 'active'}`}>
              <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#111827', marginBottom: '0.25rem' }}>
                <span style={{ color: '#9ca3af', marginRight: '0.5rem' }}>{i + 1}.</span>{q}
                {i === 8 && <span className="mh-badge mh-badge-red" style={{ marginLeft: '0.5rem' }}>⚠️ Muhim</span>}
              </div>
              <div className="mh-likert">
                {OPTIONS.map(o => (
                  <button key={o.label} className={`mh-likert-btn ${answers[i] === o.score ? 'selected' : ''}`} onClick={() => {
                    const next = [...answers]; next[i] = o.score; setAnswers(next);
                    if (i === 8 && o.score >= 1) { /* Flag suicidal ideation */ }
                  }}>{o.label}</button>
                ))}
              </div>
            </div>
          ))}
          <button className="mh-btn mh-btn-primary" disabled={!allAnswered} onClick={() => setShowResults(true)} style={{ width: '100%', marginTop: '1rem' }}>Natijalarni ko'rish</button>
        </>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center', marginBottom: '1.25rem' }}>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: severity.color, marginBottom: '0.25rem' }}>{total}/27</div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: severity.color, marginBottom: '0.5rem' }}>{severity.level}</div>
            <p style={{ fontSize: '0.85rem', color: '#374151', lineHeight: 1.5, marginBottom: '0.5rem' }}>{severity.text}</p>
            <p style={{ fontSize: '0.82rem', color: '#6b7280', lineHeight: 1.5 }}>📌 {severity.action}</p>
          </div>

          {(answers[8] ?? null) !== null && (answers[8] ?? 0) >= 1 && (
            <div style={{ background: '#fee2e2', borderRadius: '14px', padding: '1rem', border: '1.5px solid #fecaca', marginBottom: '1rem' }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#991b1b', marginBottom: '0.35rem' }}>⚠️ Muhim xabar</div>
              <p style={{ fontSize: '0.8rem', color: '#991b1b', lineHeight: 1.5 }}>Siz o'z-o'zingizga zarar yetkazish haqidagi fikrlar borligini bildirdingiz. Iltimos, yordam oling:</p>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                <a href="tel:1187" className="mh-btn mh-btn-danger" style={{ textDecoration: 'none' }}><Phone size={14} /> 1187 ga qo'ng'iroq qiling</a>
                <button className="mh-btn mh-btn-outline" onClick={onGoCrisis}>Inqiroz resurslari</button>
              </div>
            </div>
          )}

          <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.75rem', fontSize: '0.72rem', color: '#92400e', lineHeight: 1.5 }}>
            <AlertTriangle size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Bu natija tashxis emas. Aniq baholash uchun mutaxassis bilan uchrashing. Natijalarni terapevtingiz bilan baham ko'rishingiz mumkin.
          </div>

          <button className="mh-btn mh-btn-outline" onClick={() => { setAnswers(Array(9).fill(null)); setShowResults(false); }} style={{ width: '100%', marginTop: '0.75rem' }}>Qayta topshirish</button>
        </div>
      )}
    </div>
  );
}
