import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
interface Props { onBack: () => void; }
export function CertificationRegistry({ onBack }: Props) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('Barchasi');
  const entries = [
    { name: 'Abdullayev Bobur', type: 'Mutaxassis', cert: 'Disability Rights Specialist', date: '2026-01-15', status: 'active', emoji: '👨‍⚖️' },
    { name: 'Karimova Dilnoza', type: 'Mutaxassis', cert: 'Inclusive Educator', date: '2025-11-20', status: 'active', emoji: '👩‍🏫' },
    { name: 'Toshkent shahri 5-maktab', type: 'Tashkilot', cert: 'Inclusive Educational Institution', date: '2025-09-10', status: 'active', emoji: '🏫' },
    { name: 'Raxmanova Sevara', type: 'Mutaxassis', cert: 'Disability-Competent Therapist', date: '2026-03-05', status: 'active', emoji: '👩‍⚕️' },
    { name: 'TechPro LLC', type: 'Tashkilot', cert: 'Inclusive Employer (Gold)', date: '2025-08-22', status: 'active', emoji: '🏢' },
    { name: 'Xurshidov Aziz', type: 'PWD', cert: 'Self-Advocacy Certified', date: '2026-04-01', status: 'active', emoji: '♿' },
    { name: 'Hilton Tashkent', type: 'Tashkilot', cert: 'Disability-Friendly Business', date: '2026-02-14', status: 'active', emoji: '🏨' },
    { name: 'Yusupova Madina', type: 'Mutaxassis', cert: 'PWD Career Counselor', date: '2025-12-01', status: 'active', emoji: '👩‍🎓' },
  ];
  const filtered = entries.filter(e => {
    if (cat !== 'Barchasi' && e.type !== cat) return false;
    if (search && !e.name.toLowerCase().includes(search.toLowerCase()) && !e.cert.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  return (<div><button className="cert-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>🔍 Sertifikatsiya ro'yxati</h1>
    <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Sertifikatlangan shaxs yoki tashkilotni qidiring</p>
    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Ism yoki sertifikat nomi..." style={{ width: '100%', padding: '0.5rem 0.5rem 0.5rem 2rem', borderRadius: '10px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem', boxSizing: 'border-box' }} />
      </div>
      {['Barchasi', 'PWD', 'Mutaxassis', 'Tashkilot'].map(c => (
        <button key={c} onClick={() => setCat(c)} style={{ padding: '0.4rem 0.7rem', fontSize: '0.75rem', borderRadius: '8px', border: cat === c ? '1.5px solid #a855f7' : '1.5px solid #e5e7eb', background: cat === c ? '#faf5ff' : 'white', fontWeight: 600, cursor: 'pointer', color: cat === c ? '#7e22ce' : '#6b7280' }}>{c}</button>))}
    </div>
    <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.75rem' }}>{filtered.length} natija</div>
    {filtered.map(e => (
      <div key={e.name+e.cert} style={{ background: 'white', borderRadius: '14px', padding: '0.85rem 1rem', border: '1.5px solid #f3f4f6', marginBottom: '0.5rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--cert-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>{e.emoji}</div>
        <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{e.name}</div>
          <div style={{ fontSize: '0.78rem', color: '#7e22ce', fontWeight: 600 }}>{e.cert}</div>
          <div style={{ fontSize: '0.68rem', color: '#9ca3af' }}>{e.type} · Berilgan: {e.date}</div></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} /><span style={{ fontSize: '0.68rem', color: '#059669', fontWeight: 600 }}>Faol</span></div>
      </div>))}
  </div>);
}
