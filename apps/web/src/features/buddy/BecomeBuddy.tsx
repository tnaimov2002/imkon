import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function BecomeBuddy({ onBack }: Props) {
  const [step, setStep] = useState(1);

  return (<div><button className="bud-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.3rem' }}>🌟 Tajribali buddy bo'ling</h1>
    <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Yangi foydalanuvchilarga IMKON platformasida birinchi qadamlarini qo'yishda yordam bering.</p>

    {/* Progress */}
    <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.5rem' }}>
      {['Muvofiqlik', 'Trening', 'Profil', 'Tasdiqlash'].map((s, i) => (
        <div key={s} style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ height: 4, borderRadius: 2, background: i + 1 <= step ? '#14b8a6' : '#e5e7eb', marginBottom: '0.2rem' }} />
          <span style={{ fontSize: '0.6rem', color: i + 1 <= step ? '#0d9488' : '#9ca3af', fontWeight: 600 }}>{s}</span></div>))}
    </div>

    {step === 1 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>📋 Muvofiqlik tekshiruvi</h2>
      <div style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.75rem' }}>Quyidagi talablarga javob berasizmi?</div>
      {['IMKON platformasida 6+ oy faol foydalanuvchi', "Yaxshi obro' va ijobiy tarix", "Haftada kamida 2-3 soat vaqt ajrata olish", "Boshqalarga yordam berishga ishtiyoq", "Sabr-toqatli va hamdard muloqot qilish"].map(r => (
        <div key={r} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
          <input type="checkbox" id={r} style={{ width: 18, height: 18 }} />
          <label htmlFor={r} style={{ fontSize: '0.82rem' }}>{r}</label></div>))}
      <button className="bud-btn bud-btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setStep(2)}>Keyingisi →</button>
    </div>}

    {step === 2 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>📚 Buddy treninging (3 modul)</h2>
      {[{ mod: 1, title: "Faol tinglash va empatiya", dur: '40 min', status: 'Boshlash' },
        { mod: 2, title: "Chegaralar va krizis aniqlanishi", dur: '45 min', status: 'Qulflangan' },
        { mod: 3, title: "Madaniy sezgirlik va umumiy qiyinchiliklar", dur: '35 min', status: 'Qulflangan' },
      ].map(m => (
        <div key={m.mod} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.6rem', background: '#f9fafb', borderRadius: '10px', marginBottom: '0.3rem' }}>
          <div><div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Modul {m.mod}: {m.title}</div>
            <div style={{ fontSize: '0.68rem', color: '#6b7280' }}>⏱ {m.dur}</div></div>
          <span style={{ fontSize: '0.72rem', fontWeight: 600, color: m.status === 'Boshlash' ? '#0d9488' : '#9ca3af' }}>{m.status}</span>
        </div>))}
      <div style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.6rem', marginTop: '0.5rem', fontSize: '0.75rem', color: '#92400e' }}>⚠️ Barcha modullarni tugatib, testdan 80%+ olishingiz kerak</div>
      <button className="bud-btn bud-btn-primary" style={{ width: '100%', marginTop: '0.75rem' }} onClick={() => setStep(3)}>Treningni boshlash →</button>
    </div>}

    {step === 3 && <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
      <h2 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.5rem' }}>✏️ Buddy profilingiz</h2>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Tanishuv xati</label>
        <textarea placeholder="Yangi foydalanuvchilarga o'zingiz haqida aytib bering..." rows={4} style={{ width: '100%', padding: '0.5rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.82rem', resize: 'vertical', boxSizing: 'border-box' }} /></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Yordam bera oladigan sohalar</label>
        <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
          {['Platforma yo\'riqnomasi', 'Ish qidirish', 'Texnologiya', 'Sport', 'Ta\'lim', "Ruhiy qo'llab-quvvatlash", 'San\'at', 'Tadbirkorlik'].map(a => (
            <button key={a} className="bud-tag" style={{ cursor: 'pointer', padding: '0.3rem 0.5rem' }}>{a}</button>))}
        </div></div>
      <div style={{ marginBottom: '0.6rem' }}><label style={{ fontSize: '0.78rem', fontWeight: 600, display: 'block', marginBottom: '0.15rem' }}>Video tanishuv (ixtiyoriy)</label>
        <button className="bud-btn bud-btn-outline" style={{ fontSize: '0.75rem' }}>🎥 Video yuklash</button></div>
      <button className="bud-btn bud-btn-primary" style={{ width: '100%' }} onClick={() => setStep(4)}>Tasdiqlash →</button>
    </div>}

    {step === 4 && <div style={{ textAlign: 'center', padding: '2rem 0' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🎉</div>
      <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.3rem' }}>Arizangiz qabul qilindi!</h2>
      <p style={{ fontSize: '0.85rem', color: '#6b7280', maxWidth: 400, margin: '0 auto 1rem' }}>IMKON jamoasi arizangizni ko'rib chiqadi. 3-5 ish kuni ichida natija bildiladi. Tasdiqlangach — birinchi buddy juftligingiz taklif etiladi!</p>
      <div style={{ background: '#f0fdfa', borderRadius: '14px', padding: '1rem', maxWidth: 350, margin: '0 auto 1rem', border: '1.5px solid #ccfbf1' }}>
        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#0f766e', marginBottom: '0.2rem' }}>🏆 Buddy imtiyozlari</div>
        {['Bepul IMKON Premium', 'Yillik tan olish tadbirlari', 'Volontyor sertifikati', 'Tadbirlarga bepul kirish'].map(b => (
          <div key={b} style={{ fontSize: '0.75rem', color: '#115e59', marginBottom: '0.05rem' }}>✓ {b}</div>))}
      </div>
      <button className="bud-btn bud-btn-outline" onClick={onBack}>🏠 Bosh sahifaga</button>
    </div>}
  </div>);
}
