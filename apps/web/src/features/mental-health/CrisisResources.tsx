import { ArrowLeft, Phone, AlertTriangle, Shield, Heart } from 'lucide-react';

interface Props { onBack: () => void; }

export function CrisisResources({ onBack }: Props) {
  return (
    <div>
      <button className="mh-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>

      {/* Immediate help */}
      <div style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)', borderRadius: '20px', padding: '2rem', color: 'white', marginBottom: '1.5rem', textAlign: 'center' }}>
        <h1 style={{ fontWeight: 800, fontSize: '1.5rem', marginBottom: '0.5rem' }}>🆘 Shoshilinch yordam</h1>
        <p style={{ fontSize: '0.9rem', opacity: 0.9, marginBottom: '1.25rem' }}>Agar siz yoki tanishingiz xavf ostida bo'lsa — hoziroq qo'ng'iroq qiling</p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="tel:1187" style={{ background: 'white', color: '#dc2626', padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: 800, fontSize: '1.1rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: 48 }}><Phone size={18} /> 1187</a>
          <a href="tel:103" style={{ background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.8rem 1.5rem', borderRadius: '14px', fontWeight: 700, fontSize: '1rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem', minHeight: 48, border: '1.5px solid rgba(255,255,255,0.3)' }}><Phone size={16} /> 103 Tez yordam</a>
        </div>
      </div>

      {/* All emergency numbers */}
      <div className="mh-section">
        <h2 className="mh-section-title">📞 Shoshilinch raqamlar</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            { num: '1187', label: "Ruhiy salomatlik liniyasi", desc: "24/7 bepul maslahat", color: '#dc2626' },
            { num: '103', label: "Tibbiy shoshilinch yordam", desc: "Tez tibbiy yordam", color: '#ea580c' },
            { num: '102', label: "Politsiya", desc: "Shaxsiy xavfsizlik", color: '#2563eb' },
            { num: '104', label: "Yong'in xizmati", desc: "Yong'in va qutqarish", color: '#d97706' },
          ].map(e => (
            <a key={e.num} href={`tel:${e.num}`} style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', textDecoration: 'none', display: 'block', textAlign: 'center', transition: 'all 0.2s' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: e.color, marginBottom: '0.2rem' }}>{e.num}</div>
              <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{e.label}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{e.desc}</div>
            </a>
          ))}
        </div>
      </div>

      {/* Safety Plan */}
      <div className="mh-section">
        <h2 className="mh-section-title">🛡️ Xavfsizlik rejasi</h2>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6' }}>
          <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Inqiroz paytida nima qilish kerakligini oldindan rejalashtiring:</p>
          {[
            { step: '1', title: "Ogohlantirish belgilari", desc: "Men qanday belgilarni sezaman? (fikrlar, hissiyotlar, jismoniy belgilar)" },
            { step: '2', title: "Mening yengillashtirish usullarim", desc: "Menga nima yordam beradi? (mashqlar, musiqa, yurish)" },
            { step: '3', title: "Yashash sabablari", desc: "Men uchun hayotda nima muhim? (oila, maqsadlar, sevimli ishlar)" },
            { step: '4', title: "Qo'ng'iroq qiladigan odamlar", desc: "Kim menga yordam beradi? (do'st, oila, hamkasb)" },
            { step: '5', title: "Professional kontaktlar", desc: "Terapevtim, shifokorim, ruhiy yordam liniyasi" },
            { step: '6', title: "Muhitni xavfsiz qilish", desc: "Xavfli narsalarni olib tashlash, xavfsiz joyga borish" },
          ].map(s => (
            <div key={s.step} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.75rem 0', borderBottom: '1px solid #f9fafb' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--mh-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{s.step}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827' }}>{s.title}</div>
                <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{s.desc}</div>
              </div>
            </div>
          ))}
          <button className="mh-btn mh-btn-primary" style={{ width: '100%', marginTop: '1rem' }}><Shield size={14} /> Xavfsizlik rejamni yaratish</button>
        </div>
      </div>

      {/* For loved ones */}
      <div className="mh-section">
        <h2 className="mh-section-title">❤️ Yaqinlaringiz uchun</h2>
        <div style={{ background: '#f5f3ff', borderRadius: '14px', padding: '1rem', border: '1px solid #ddd6fe' }}>
          {[
            "Tinglang — hukm qilmang",
            "\"Men siz bilan birga\" deng",
            "Xavfsizligini ta'minlang",
            "Professionalga murojaat qilishga yordam bering",
            "O'zingizga ham g'amxo'rlik qiling",
          ].map((tip, i) => (
            <div key={i} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.4rem 0' }}><Heart size={13} style={{ color: '#8b5cf6', flexShrink: 0 }} /><span style={{ fontSize: '0.82rem', color: '#374151' }}>{tip}</span></div>
          ))}
        </div>
      </div>
    </div>
  );
}
