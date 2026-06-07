import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function FamilyTwin({ onBack }: Props) {
  return (
    <div>
      <button className="twin-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="twin-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>👨‍👩‍👧 Oilaviy tushunish</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Oilangiz sizni yaxshiroq tushunishi uchun dublyordan foydalaning</p>

      {/* Access grants */}
      <div className="twin-section">
        <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>🔐 Kirish ruxsatlari</h2>
        {[
          { emoji: '👩', name: 'Onam — Dilnoza', access: 'Umumiy ma\'lumot', granted: true },
          { emoji: '👨', name: 'Akam — Sardor', access: "Ish va ta'lim", granted: true },
          { emoji: '👩‍⚕️', name: 'Shifokor — Dr. Karimova', access: 'Tibbiy ma\'lumot', granted: false },
        ].map(m => (
          <div key={m.name} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: `1.5px solid ${m.granted ? '#a7f3d0' : '#fde68a'}`, marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <span style={{ fontSize: '1.3rem' }}>{m.emoji}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{m.name}</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>Kirish: {m.access}</div>
            </div>
            <span className={`twin-badge ${m.granted ? 'twin-badge-green' : 'twin-badge-teal'}`}>{m.granted ? '✅ Ruxsat' : '⏳ Kutilmoqda'}</span>
          </div>
        ))}
        <button className="twin-btn twin-btn-outline" style={{ width: '100%', marginTop: '0.5rem' }}>➕ Yangi oila a'zosini qo'shish</button>
      </div>

      {/* Sample interaction */}
      <div className="twin-section">
        <h2 className="twin-section-title" style={{ fontSize: '0.95rem' }}>💬 Namuna suhbat</h2>
        <div style={{ background: 'white', borderRadius: '16px', padding: '1rem', border: '1.5px solid #f3f4f6' }}>
          <div style={{ background: '#f0fdfa', borderRadius: '12px', padding: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '0.72rem', color: '#0f766e', fontWeight: 600, marginBottom: '0.15rem' }}>👩 Onam:</div>
            <div style={{ fontSize: '0.82rem' }}>Farzandimning bugungi kuni qanday o'tdi?</div>
          </div>
          <div style={{ background: '#ccfbf1', borderRadius: '12px', padding: '0.75rem', marginBottom: '0.5rem' }}>
            <div style={{ fontSize: '0.72rem', color: '#115e59', fontWeight: 600, marginBottom: '0.15rem' }}>🪞 Dublyor:</div>
            <div style={{ fontSize: '0.82rem' }}>Bugun u yangi dasturlash kursini tugatdi va sertifikat oldi! U hozir dam olmoqda, lekin ruhiy ahvoli yaxshi. Oxirgi kunlarda uyqu jadvalidagi barqarorlik seziladi.</div>
          </div>
          <div style={{ background: '#f0fdfa', borderRadius: '12px', padding: '0.75rem' }}>
            <div style={{ fontSize: '0.72rem', color: '#0f766e', fontWeight: 600, marginBottom: '0.15rem' }}>👩 Onam:</div>
            <div style={{ fontSize: '0.82rem' }}>Dori-darmonlarini ichyaptimi?</div>
          </div>
        </div>
      </div>

      {/* Privacy notice */}
      <div style={{ background: '#fef3c7', borderRadius: '12px', padding: '0.75rem 1rem', fontSize: '0.75rem', color: '#92400e', display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
        <span>⚠️</span>
        <span>Dublyor faqat siz ruxsat bergan ma'lumotlarni ulashadi. Maxfiy yoki sezgir ma'lumotlar hech qachon avtomatik ulashilmaydi.</span>
      </div>
    </div>
  );
}
