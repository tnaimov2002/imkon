import { ArrowLeft, Sparkles } from 'lucide-react';
interface Props { onBack: () => void; }
export function VacancyPosting({ onBack }: Props) {
  return (<div><button className="biz-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="biz-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📋 Inklyuziv vakansiya yaratish</h1>
    <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>AI yordamida inklyuziv til bilan vakansiya yozing</p>
    <div style={{ background: '#fffbeb', borderRadius: '12px', padding: '0.6rem 1rem', marginBottom: '1rem', fontSize: '0.78rem', color: '#92400e', display: 'flex', gap: '0.3rem', alignItems: 'center' }}><Sparkles size={14} /> AI avtomatik inklyuziv tilni tekshiradi va tavsiyalar beradi</div>
    {[{ label: 'Lavozim nomi', placeholder: 'Masalan: Frontend dasturchi' },{ label: 'Kompaniya', placeholder: 'IMKON LLC' },{ label: 'Maosh (UZS)', placeholder: '5,000,000 - 8,000,000' },{ label: 'Tavsif', placeholder: 'Vazifalar, talablar...' }].map(f => (
      <div key={f.label} style={{ marginBottom: '0.6rem' }}>
        <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '0.2rem' }}>{f.label}</label>
        <input style={{ width: '100%', padding: '0.6rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} placeholder={f.placeholder} />
      </div>))}
    <div className="biz-section" style={{ marginTop: '1rem' }}>
      <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.5rem' }}>♿ Qulaylik sozlamalari</h3>
      {['Masofaviy ish', 'Moslashuvchan soatlar', 'Qulay kirish', 'Eshitish qurilmalari', 'Ekran o\'quvchi muvofiq'].map(a => (
        <div key={a} style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', padding: '0.3rem 0', fontSize: '0.82rem' }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, border: '1.5px solid #d97706', background: '#fef3c7' }} /> {a}</div>))}
    </div>
    <button className="biz-btn biz-btn-primary" style={{ width: '100%' }}>📤 Vakansiya joylash</button>
  </div>);
}
