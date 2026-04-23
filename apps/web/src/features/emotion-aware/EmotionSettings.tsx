import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function EmotionSettings({ onBack }: Props) {
  const [enabled, setEnabled] = useState(true);

  return (
    <div>
      <button className="emo-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="emo-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>⚙️ Emotion-Aware sozlamalari</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Aniqlash manbalari va maxfiylik boshqaruvi</p>

      {/* Master toggle */}
      <div style={{ background: enabled ? '#f0fdf4' : '#fee2e2', borderRadius: '16px', padding: '1rem', border: `1.5px solid ${enabled ? '#a7f3d0' : '#fecaca'}`, marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ fontSize: '1.5rem' }}>{enabled ? '🟢' : '🔴'}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>Emotion-Aware interfeys</div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>{enabled ? 'Faol — interfeys holatgizga moslashmoqda' : "O'chirilgan"}</div>
        </div>
        <button onClick={() => setEnabled(!enabled)} className="emo-btn" style={{ background: enabled ? '#dc2626' : '#10b981', color: 'white', fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}>{enabled ? "O'chirish" : 'Yoqish'}</button>
      </div>

      {/* Detection sources */}
      <div className="emo-section">
        <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>📡 Aniqlash manbalari</h2>
        {[
          { emoji: '⌨️', name: "Xatti-harakat signallari", desc: "Yozish tezligi, sichqoncha harakati, xato ko'rsatkichlari", enabled: true, safe: true },
          { emoji: '📝', name: 'Matn tuyg\'usi', desc: 'Xabarlar va yozuvlardagi kayfiyat tahlili', enabled: true, safe: false },
          { emoji: '📷', name: 'Veb-kamera tahlili', desc: "Yuz ifodalari va ko'z charchoq signallari", enabled: false, safe: false },
          { emoji: '🎵', name: 'Ovoz tahlili', desc: "Ovoz toni va gapirish tezligi", enabled: false, safe: false },
          { emoji: '🕐', name: 'Vaqt naqshlari', desc: "Foydalanish vaqti va energiya egri chizig'i", enabled: true, safe: true },
        ].map(s => (
          <div key={s.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <div style={{ fontSize: '1.3rem' }}>{s.emoji}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#111827' }}>{s.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{s.desc}</div>
              <div style={{ display: 'flex', gap: '0.2rem', marginTop: '0.15rem' }}>
                {s.safe && <span className="emo-badge emo-badge-green">🔓 Xavfsiz</span>}
                {!s.safe && <span className="emo-badge emo-badge-violet">🔐 Ruxsat kerak</span>}
              </div>
            </div>
            <div style={{ width: 44, height: 24, borderRadius: 12, background: s.enabled ? '#10b981' : '#d1d5db', cursor: 'pointer', position: 'relative' }}>
              <div style={{ width: 18, height: 18, borderRadius: 9, background: 'white', position: 'absolute', top: 3, left: s.enabled ? 23 : 3, transition: 'left 0.2s' }} />
            </div>
          </div>
        ))}
      </div>

      {/* Data retention */}
      <div className="emo-section">
        <h2 className="emo-section-title" style={{ fontSize: '0.95rem' }}>🗄️ Ma'lumot saqlash</h2>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
          {[
            { label: "Saqlash muddati", value: "30 kun" },
            { label: "Saqlangan ma'lumot turi", value: "Faqat xulosalar (video/ovoz yo'q)" },
            { label: "Oxirgi tozalash", value: "2026-04-01" },
          ].map(d => (
            <div key={d.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.82rem' }}>
              <span style={{ color: '#6b7280' }}>{d.label}</span>
              <span style={{ fontWeight: 600, color: '#111827' }}>{d.value}</span>
            </div>
          ))}
          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
            <button className="emo-btn emo-btn-outline" style={{ fontSize: '0.75rem', padding: '0.3rem 0.6rem', flex: 1 }}>📥 Ma'lumotni eksport</button>
            <button className="emo-btn" style={{ background: '#dc2626', color: 'white', fontSize: '0.75rem', padding: '0.3rem 0.6rem', flex: 1 }}>🗑️ Hammasini o'chirish</button>
          </div>
        </div>
      </div>
    </div>
  );
}
