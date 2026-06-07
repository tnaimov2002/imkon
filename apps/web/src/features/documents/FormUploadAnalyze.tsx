import { useState } from 'react';
import { ArrowLeft, Upload, FileText, Sparkles } from 'lucide-react';
interface Props { onBack: () => void; }

export function FormUploadAnalyze({ onBack }: Props) {
  const [uploaded, setUploaded] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  return (
    <div>
      <button className="doc-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="doc-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📤 Ariza yuklash va tahlil</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>O'z arizangizni yuklang — AI tahlil qiladi va to'ldirishga yordam beradi</p>

      {!uploaded ? (
        <div style={{ background: '#f8fafc', borderRadius: '20px', border: '2px dashed #c7d2fe', padding: '3rem 2rem', textAlign: 'center', cursor: 'pointer' }} onClick={() => setUploaded(true)} tabIndex={0} role="button" aria-label="Fayl yuklash">
          <Upload size={40} style={{ color: '#818cf8', margin: '0 auto 1rem' }} />
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111827', marginBottom: '0.25rem' }}>Faylni bu yerga tashlang yoki bosing</div>
          <div style={{ fontSize: '0.78rem', color: '#6b7280' }}>PDF, Word, JPEG, PNG · Max 10MB</div>
          <div style={{ display: 'flex', gap: '0.3rem', justifyContent: 'center', marginTop: '0.75rem' }}>
            <span className="doc-badge doc-badge-indigo">PDF</span>
            <span className="doc-badge doc-badge-indigo">DOCX</span>
            <span className="doc-badge doc-badge-indigo">JPG</span>
            <span className="doc-badge doc-badge-indigo">PNG</span>
          </div>
        </div>
      ) : !analyzed ? (
        <div>
          <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #c7d2fe', marginBottom: '1rem', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <FileText size={24} style={{ color: '#4338ca' }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827' }}>ariza_vitek_2026.pdf</div>
              <div style={{ fontSize: '0.72rem', color: '#6b7280' }}>245 KB · PDF · Yuklandi ✅</div>
            </div>
          </div>
          <button className="doc-btn doc-btn-primary" onClick={() => setAnalyzed(true)} style={{ width: '100%' }}><Sparkles size={14} /> AI tahlilni boshlash</button>
        </div>
      ) : (
        <div>
          <div style={{ background: '#d1fae5', borderRadius: '12px', padding: '0.75rem 1rem', marginBottom: '1rem', fontSize: '0.82rem', color: '#065f46' }}>
            ✅ AI tahlil tugallandi! Hujjat muvaffaqiyatli aniqlandi.
          </div>
          <div style={{ background: 'white', borderRadius: '16px', padding: '1.25rem', border: '1.5px solid #f3f4f6', marginBottom: '1rem' }}>
            <h3 style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.75rem' }}>🧠 AI tahlil natijalari</h3>
            {[
              { label: 'Hujjat turi', value: 'VITEK qayta ko\'rik arizasi' },
              { label: 'Manbaa', value: 'Mehnat va aholini ijtimoiy himoya vazirligi' },
              { label: 'Maydonlar soni', value: '12 ta to\'ldirish kerak' },
              { label: 'AI to\'ldirishi', value: '10/12 maydon (83%)' },
              { label: 'Murakkablik', value: "O'rta" },
              { label: 'Kerakli hujjatlar', value: 'Passport, VITEK xulosasi, tibbiy karta' },
            ].map(r => (
              <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.4rem 0', borderBottom: '1px solid #f3f4f6', fontSize: '0.82rem' }}>
                <span style={{ color: '#6b7280' }}>{r.label}</span>
                <span style={{ fontWeight: 600, color: '#111827' }}>{r.value}</span>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gap: '0.5rem' }}>
            <button className="doc-btn doc-btn-primary" style={{ width: '100%' }}>🧠 AI bilan to'ldirish</button>
            <button className="doc-btn doc-btn-outline" style={{ width: '100%' }}>📋 Shablonga qo'shish</button>
          </div>
        </div>
      )}

      {/* Supported formats */}
      <div style={{ marginTop: '2rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>ℹ️ Qo'llab-quvvatlanadigan formatlar</h3>
        {['PDF hujjatlar (skanerdan yoki elektron)', 'Word hujjatlar (.doc, .docx)', "Rasmlar (JPEG, PNG) — OCR bilan tanib olinadi", 'Maksimal hajm: 10 MB'].map(f => (
          <div key={f} style={{ fontSize: '0.78rem', color: '#6b7280', marginBottom: '0.2rem' }}>• {f}</div>
        ))}
      </div>
    </div>
  );
}
