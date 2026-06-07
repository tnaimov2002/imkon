/**
 * CustomRequests — Request custom adaptive equipment
 */
import { ArrowLeft, Send, FileText, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Props { onBack: () => void; }

const SAMPLE_REQUESTS = [
  { id: 'REQ-001', title: "Maxsus o'lchamli aravachasi", cat: 'Aravachalar', status: 'approved', date: '15.04.2026', seller: 'MedTech UZ', statusLabel: "Tasdiqlangan", statusColor: '#059669' },
  { id: 'REQ-002', title: "Bolalar uchun eshitish apparati", cat: 'Eshitish', status: 'pending', date: '18.04.2026', seller: 'AudioCare', statusLabel: "Ko'rib chiqilmoqda", statusColor: '#f59e0b' },
  { id: 'REQ-003', title: "Qo'l protezi — 3D skanerdan", cat: 'Protezlar', status: 'in_progress', date: '10.04.2026', seller: 'ProFit UZ', statusLabel: "Tayyorlanmoqda", statusColor: '#3b82f6' },
  { id: 'REQ-004', title: "Hammom uchun maxsus stul", cat: 'Uy jihozlari', status: 'delivered', date: '01.04.2026', seller: 'SafeHome UZ', statusLabel: "Yetkazib berildi", statusColor: '#059669' },
];

const STATUS_ICONS: Record<string, React.ReactNode> = {
  approved: <CheckCircle size={14} style={{ color: '#059669' }} />,
  pending: <Clock size={14} style={{ color: '#f59e0b' }} />,
  in_progress: <AlertCircle size={14} style={{ color: '#3b82f6' }} />,
  delivered: <CheckCircle size={14} style={{ color: '#059669' }} />,
};

export function CustomRequests({ onBack }: Props) {
  return (
    <div>
      <button className="mk-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="mk-section-title" style={{ fontSize: '1.4rem', marginBottom: '0.5rem' }}>📝 Maxsus buyurtmalar</h1>
      <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Standart mahsulotlar sizga mos kelmasa, individual buyurtma bering
      </p>

      {/* New Request Form */}
      <div className="mk-request-card" style={{ background: 'var(--mk-50)', border: '1.5px solid var(--mk-200)', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#111827', marginBottom: '1rem' }}>
          📋 Yangi buyurtma berish
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '0.3rem' }}>Mahsulot nomi *</label>
            <input
              type="text"
              placeholder="Masalan: Maxsus o'lchamli aravachasi"
              style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', minHeight: '44px' }}
              aria-label="Mahsulot nomi"
            />
          </div>
          <div>
            <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '0.3rem' }}>Kategoriya *</label>
            <select
              style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', minHeight: '44px', background: 'white' }}
              aria-label="Kategoriya tanlang"
            >
              <option>Kategoriya tanlang</option>
              <option>Aravachalar</option>
              <option>Ko'rish yordamchilari</option>
              <option>Eshitish jihozlari</option>
              <option>Protezlar</option>
              <option>Uy jihozlari</option>
              <option>Transport</option>
              <option>Boshqa</option>
            </select>
          </div>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: '#6b7280', display: 'block', marginBottom: '0.3rem' }}>Maxsus talablar va o'lchamlar</label>
          <textarea
            rows={3}
            placeholder="Sizning maxsus talablaringizni batafsil yozing: o'lchamlar, materiallar, rangi va boshqa..."
            style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', resize: 'vertical' }}
            aria-label="Maxsus talablar"
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="mk-btn mk-btn-primary"><Send size={14} /> Buyurtma yuborish</button>
          <button className="mk-btn mk-btn-outline"><FileText size={14} /> Fayl biriktirish</button>
        </div>
      </div>

      {/* Existing Requests */}
      <div className="mk-section">
        <h2 className="mk-section-title" style={{ marginBottom: '1rem' }}>📦 Mening buyurtmalarim</h2>
        {SAMPLE_REQUESTS.map(r => (
          <div key={r.id} className="mk-request-card" tabIndex={0} role="article" aria-label={r.title}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 600, color: '#9ca3af', marginBottom: '0.15rem' }}>{r.id} · {r.date}</div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111827' }}>{r.title}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.6rem', borderRadius: '8px', background: `${r.statusColor}15`, fontSize: '0.75rem', fontWeight: 600, color: r.statusColor }}>
                {STATUS_ICONS[r.status]}
                {r.statusLabel}
              </div>
            </div>
            <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
              <span className="mk-badge mk-badge-amber" style={{ marginRight: '0.5rem' }}>{r.cat}</span>
              Sotuvchi: <strong>{r.seller}</strong>
            </div>
          </div>
        ))}
      </div>

      {/* Help Info */}
      <div style={{
        background: 'linear-gradient(135deg, #fffbeb, #fef3c7)', borderRadius: '16px', padding: '1.5rem',
        border: '1.5px solid #fde68a', marginBottom: '2rem'
      }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#92400e', marginBottom: '0.5rem' }}>💡 Buyurtma jarayoni</h3>
        <ol style={{ fontSize: '0.8rem', color: '#78350f', lineHeight: 1.8, paddingLeft: '1.25rem' }}>
          <li>Buyurtma formasi to'ldiriladi va yuboriladi</li>
          <li>Mutaxassis 24 soat ichida bog'lanadi</li>
          <li>O'lchamlar va talablar kelishiladi</li>
          <li>Narx va muddat tasdiqlanadi</li>
          <li>Mahsulot tayyorlanadi va yetkazib beriladi</li>
        </ol>
      </div>
    </div>
  );
}
