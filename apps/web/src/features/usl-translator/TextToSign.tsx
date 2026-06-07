import { useState } from 'react';
import { ArrowLeft, Type, Volume2, Play } from 'lucide-react';

interface Props { onBack: () => void; }

export function TextToSign({ onBack }: Props) {
  const [inputText, setInputText] = useState('');
  const [translated, setTranslated] = useState<string[]>([]);

  const translate = () => {
    if (!inputText.trim()) return;
    const words = inputText.trim().split(/\s+/);
    setTranslated(words);
  };

  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>✍️ Matn → Imo-ishora</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Matn yoki ovozni imo-ishora tiliga aylantiring</p>

      <div className="usl-translate-panel">
        {/* Input */}
        <div className="usl-translate-box">
          <div style={{ fontSize: '0.72rem', color: '#9ca3af', fontWeight: 600, marginBottom: '0.5rem' }}>📝 Matn/Ovoz</div>
          <textarea style={{ flex: 1, border: 'none', outline: 'none', resize: 'none', fontSize: '0.9rem', color: '#111827', fontFamily: 'inherit' }} placeholder="Matn kiriting..." value={inputText} onChange={e => setInputText(e.target.value)} aria-label="Matn kiritish" />
          <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem' }}>
            <button className="usl-btn usl-btn-outline" style={{ flex: 1, fontSize: '0.75rem', padding: '0.4rem' }}><Volume2 size={12} /> Ovozli</button>
          </div>
        </div>

        <div className="usl-translate-arrow">⇄</div>

        {/* Output */}
        <div className="usl-translate-box" style={{ background: '#ecfdf5' }}>
          <div style={{ fontSize: '0.72rem', color: '#065f46', fontWeight: 600, marginBottom: '0.5rem' }}>🤟 Imo-ishora</div>
          {translated.length > 0 ? (
            <div style={{ flex: 1, display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignContent: 'flex-start' }}>
              {translated.map((w, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div style={{ width: 56, height: 56, borderRadius: 14, background: 'var(--usl-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '0.15rem' }}>🤟</div>
                  <div style={{ fontSize: '0.65rem', color: '#047857', fontWeight: 600 }}>{w}</div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: '0.8rem', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Tarjima natijalari</p>
          )}
          {translated.length > 0 && <button className="usl-btn usl-btn-primary" style={{ width: '100%', fontSize: '0.78rem', marginTop: '0.5rem' }}><Play size={12} /> Animatsiyani ko'rish</button>}
        </div>
      </div>

      <button className="usl-btn usl-btn-primary" onClick={translate} disabled={!inputText.trim()} style={{ width: '100%' }}><Type size={14} /> Tarjima qilish</button>

      {/* Examples */}
      <div className="usl-section" style={{ marginTop: '1.5rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>💡 Namuna iboralar</h3>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {["Salom, qanday hollar?", "Menga yordam kerak", "Rahmat sizga", "Kechirasz, tushunmadim", "Ismingiz nima?"].map(e => (
            <button key={e} onClick={() => setInputText(e)} style={{ background: '#f8fafc', border: '1px solid #e5e7eb', borderRadius: '10px', padding: '0.4rem 0.75rem', fontSize: '0.78rem', color: '#374151', cursor: 'pointer' }}>{e}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
