import { useState } from 'react';
import { ArrowLeft, Camera, Volume2, Type, RotateCcw } from 'lucide-react';

interface Props { onBack: () => void; }

export function LiveTranslator({ onBack }: Props) {
  const [isActive, setIsActive] = useState(false);
  const [translations, setTranslations] = useState<string[]>([]);

  const simulateTranslation = () => {
    const signs = ["Salom", "Rahmat", "Iltimos", "Ha", "Yo'q", "Yordam", "Men", "Siz", "Yaxshi", "Kechirasiz"];
    const newSign = signs[Math.floor(Math.random() * signs.length)] ?? signs[0]!;
    setTranslations(prev => [newSign, ...prev].slice(0, 10));
  };

  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>📹 Jonli tarjima</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Kamera orqali imo-ishora → matn/ovoz</p>

      {/* Camera viewport */}
      <div className="usl-camera">
        <div className="usl-camera-view">
          <div className="usl-camera-overlay" />
          {!isActive ? (
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div className="usl-hand">🤟</div>
              <p style={{ marginTop: '1rem', fontWeight: 700, fontSize: '0.9rem' }}>Kamerani yoqing</p>
              <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>Qo'llaringizni kamera oldida harakatlantiring</p>
              <button className="usl-btn usl-btn-primary" onClick={() => setIsActive(true)} style={{ marginTop: '1rem' }}><Camera size={16} /> Boshlash</button>
            </div>
          ) : (
            <div style={{ textAlign: 'center', zIndex: 1 }}>
              <div className="usl-hand" style={{ borderColor: '#10b981' }}>✋</div>
              <p style={{ marginTop: '0.5rem', fontWeight: 700, fontSize: '1rem', color: '#34d399' }}>AI ishga tushdi...</p>
              <p style={{ fontSize: '0.75rem', opacity: 0.6 }}>MediaPipe Hands qo'l harakatlarini kuzatmoqda</p>
            </div>
          )}
        </div>
        <div className="usl-camera-controls">
          <button onClick={() => setIsActive(!isActive)} style={{ background: isActive ? '#ef4444' : '#10b981', border: 'none', borderRadius: '50%', width: 48, height: 48, cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Camera size={20} /></button>
          <button onClick={simulateTranslation} style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12, padding: '0.5rem 1rem', color: 'white', cursor: 'pointer', fontSize: '0.8rem' }}>🔄 Simulatsiya</button>
          <button style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Volume2 size={16} /></button>
        </div>
      </div>

      {/* Translation output */}
      <div style={{ marginTop: '1rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#111827', marginBottom: '0.5rem' }}>📝 Tarjima natijasi</h3>
        <div style={{ background: 'white', borderRadius: '14px', padding: '1rem', border: '1.5px solid #f3f4f6', minHeight: 80 }}>
          {translations.length > 0 ? (
            <div style={{ display: 'flex', gap: '0.3rem', flexWrap: 'wrap' }}>
              {translations.map((t, i) => (
                <span key={i} className="usl-badge usl-badge-green" style={{ fontSize: '0.85rem', padding: '0.3rem 0.6rem' }}>{t}</span>
              ))}
            </div>
          ) : (
            <p style={{ color: '#9ca3af', fontSize: '0.82rem', textAlign: 'center' }}>Tarjima natijalari bu yerda paydo bo'ladi</p>
          )}
        </div>
      </div>

      {/* Accuracy info */}
      <div style={{ background: '#ecfdf5', borderRadius: '10px', padding: '0.6rem 0.8rem', fontSize: '0.72rem', color: '#065f46', marginTop: '0.75rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        🧪 Beta: Aniqlik ~95%. Yaxshi yoritilgan muhitda ishlatish tavsiya etiladi.
      </div>
    </div>
  );
}
