import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
interface Props { onBack: () => void; }
export function CertificationVerify({ onBack }: Props) {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<null|'valid'|'invalid'>(null);
  const verify = () => { setResult(code.toUpperCase().startsWith('IMKON') ? 'valid' : 'invalid'); };
  return (<div><button className="cert-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
    <h1 className="cert-section-title" style={{ fontSize: '1.3rem', marginBottom: '1rem' }}>📱 Sertifikatni tekshirish</h1>
    <div style={{ background: 'white', borderRadius: '16px', padding: '1.5rem', border: '1.5px solid #f3f4f6', textAlign: 'center', maxWidth: 400, margin: '0 auto' }}>
      <div style={{ fontSize: '3rem', marginBottom: '0.75rem' }}>🔍</div>
      <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '1rem' }}>Sertifikat raqamini yoki QR kodni skanerlang</p>
      <input value={code} onChange={e => setCode(e.target.value)} placeholder="IMKON-CERT-2026-XXXX" style={{ width: '100%', padding: '0.65rem', borderRadius: '12px', border: '2px solid #e9d5ff', fontSize: '0.95rem', textAlign: 'center', fontWeight: 600, marginBottom: '0.5rem', boxSizing: 'border-box' }} />
      <button onClick={verify} className="cert-btn cert-btn-primary" style={{ width: '100%', marginBottom: '0.75rem' }}>✓ Tekshirish</button>
      <button className="cert-btn cert-btn-outline" style={{ width: '100%' }}>📷 QR kodni skanerlash</button>
      {result === 'valid' && (<div style={{ marginTop: '1rem', padding: '1rem', background: '#ecfdf5', borderRadius: '14px', border: '2px solid #10b981' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>✅</div>
        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#065f46' }}>Sertifikat haqiqiy!</div>
        <div style={{ fontSize: '0.78rem', color: '#047857', marginTop: '0.2rem' }}>Egasi: Xurshidov Aziz</div>
        <div style={{ fontSize: '0.75rem', color: '#059669' }}>Self-Advocacy Certified · 2026-04-01</div>
      </div>)}
      {result === 'invalid' && (<div style={{ marginTop: '1rem', padding: '1rem', background: '#fef2f2', borderRadius: '14px', border: '2px solid #ef4444' }}>
        <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>❌</div>
        <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#991b1b' }}>Sertifikat topilmadi</div>
        <div style={{ fontSize: '0.78rem', color: '#dc2626' }}>Iltimos, raqamni qayta tekshiring</div>
      </div>)}
    </div>
  </div>);
}
