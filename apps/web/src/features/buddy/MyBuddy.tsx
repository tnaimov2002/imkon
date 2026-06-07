import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }

export function MyBuddy({ onBack }: Props) {
  return (<div><button className="bud-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="bud-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>👤 Mening buddym</h1>
    <div style={{ background: 'white', borderRadius: '18px', padding: '1.25rem', border: '2px solid #ccfbf1', marginBottom: '1rem' }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
        <div className="bud-avatar" style={{ width: 70, height: 70, fontSize: '1.8rem' }}>S</div>
        <div>
          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Sardor Karimov</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>Tajribali buddy · 2 yil tajriba</div>
          <div style={{ display: 'flex', gap: '0.3rem', marginTop: '0.2rem' }}>
            {['Dasturchil', 'Sport', 'Kitob'].map(t => <span key={t} className="bud-tag">{t}</span>)}
          </div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ textAlign: 'center', padding: '0.5rem', background: '#f0fdfa', borderRadius: '10px' }}>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0d9488' }}>3</div>
          <div style={{ fontSize: '0.62rem', color: '#6b7280' }}>Hafta</div></div>
        <div style={{ textAlign: 'center', padding: '0.5rem', background: '#f0fdfa', borderRadius: '10px' }}>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0d9488' }}>5</div>
          <div style={{ fontSize: '0.62rem', color: '#6b7280' }}>Uchrashuvlar</div></div>
        <div style={{ textAlign: 'center', padding: '0.5rem', background: '#f0fdfa', borderRadius: '10px' }}>
          <div style={{ fontSize: '1rem', fontWeight: 800, color: '#0d9488' }}>4.9</div>
          <div style={{ fontSize: '0.62rem', color: '#6b7280' }}>Baho</div></div>
      </div>
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <button className="bud-btn bud-btn-primary" style={{ flex: 1, fontSize: '0.82rem' }}>📹 Video qo'ng'iroq</button>
        <button className="bud-btn bud-btn-outline" style={{ flex: 1, fontSize: '0.82rem' }}>💬 Xabar yozish</button>
      </div>
    </div>

    <div className="bud-section"><h2 className="bud-section-title" style={{ fontSize: '0.95rem' }}>📅 4 haftalik dastur</h2>
      {[{ week: 1, title: 'Tanishuv', status: '✅', desc: "O'zaro tanishdik, qiziqishlar haqida gaplashdik" },
        { week: 2, title: "Platforma ko'rsatma", status: '✅', desc: "IMKON platformasini birga ko'rib chiqdik" },
        { week: 3, title: 'Joriy qiyinchiliklar', status: '🔄', desc: 'Hozirgi muammolar va yechimlar haqida suhbat' },
        { week: 4, title: "Rejalar va maqsadlar", status: '⏳', desc: "Kelajak rejalarini muhokama qilish" },
      ].map(w => (
        <div key={w.week} className="bud-checkin">
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: w.status === '✅' ? '#d1fae5' : w.status === '🔄' ? '#fef3c7' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', flexShrink: 0 }}>{w.status}</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>Hafta {w.week}: {w.title}</div>
            <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>{w.desc}</div></div>
        </div>))}
    </div>

    <div style={{ background: '#f0fdfa', borderRadius: '14px', padding: '0.85rem', border: '1.5px solid #ccfbf1' }}>
      <div style={{ fontWeight: 700, fontSize: '0.88rem', color: '#0f766e', marginBottom: '0.3rem' }}>📞 Keyingi uchrashuv</div>
      <div style={{ fontSize: '0.82rem', color: '#115e59' }}>📅 2026-04-26, 15:00 · 📹 Video qo'ng'iroq</div>
      <div style={{ fontSize: '0.72rem', color: '#6b7280', marginTop: '0.1rem' }}>Mavzu: Joriy qiyinchiliklar va ish qidirish</div>
    </div>
  </div>);
}
