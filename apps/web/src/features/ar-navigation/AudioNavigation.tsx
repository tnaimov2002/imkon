import { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Play, Pause, SkipForward, Settings } from 'lucide-react';

interface Props { onBack: () => void; }

const DEMO_STEPS = [
  { emoji: '📍', text: "Hozirgi joylashuvingiz: Amir Temur metro bekati, tashqari chiqish", distance: '' },
  { emoji: '⬆️', text: "To'g'riga yuring. 50 metr davomida yo'lak bo'ylab boring", distance: '50m' },
  { emoji: '🚦', text: "Svetofor joylashgan chorraha. Yashil chiroqni kuting", distance: '80m' },
  { emoji: '↗️', text: "O'ngga buriling. Taktil yo'lak paydo bo'ladi", distance: '120m' },
  { emoji: '⬆️', text: "Taktil yo'lak bo'ylab to'g'riga davom eting", distance: '200m' },
  { emoji: '🏥', text: "Chapingizda bino kirishi. Pandus mavjud", distance: '320m' },
  { emoji: '🚪', text: "Avtomatik eshikdan kiring. Qabul bo'limi to'g'ridan-to'g'ri oldingizda", distance: '350m' },
  { emoji: '✅', text: "Manzilga yetib keldingiz: Toshkent shahar poliklinikasi, qabul bo'limi", distance: '350m' },
];

export function AudioNavigation({ onBack }: Props) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [speed, setSpeed] = useState<'normal' | 'slow' | 'fast'>('normal');

  return (
    <div>
      <button className="ar-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="ar-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>🔊 Ovozli navigatsiya</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Ko'rish qobiliyati cheklangan shaxslar uchun maxsus ovozli yo'naltirish</p>

      {/* Audio Controls */}
      <div style={{ background: 'var(--ar-gradient-dark)', borderRadius: '20px', padding: '1.5rem', color: 'white', marginBottom: '1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '1rem' }}>
          <Volume2 size={32} style={{ color: '#00f5d4', marginBottom: '0.5rem' }} />
          <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Ovozli navigatsiya</div>
          <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>Amir Temur metro → Shahar poliklinikasi</div>
        </div>

        {/* Current step */}
        {(() => { const step = DEMO_STEPS[currentStep]; return step ? (
        <div style={{ background: 'rgba(0,245,212,0.1)', borderRadius: '14px', padding: '1rem', border: '1px solid rgba(0,245,212,0.2)', marginBottom: '1rem', textAlign: 'center' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '0.3rem' }}>{step.emoji}</div>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.2rem' }}>{step.text}</div>
          {step.distance && <span className="ar-badge ar-badge-neon">{step.distance}</span>}
        </div>
        ) : null; })()}

        {/* Playback controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', alignItems: 'center', marginBottom: '1rem' }}>
          <button onClick={() => setCurrentStep(Math.max(0, currentStep - 1))} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><SkipForward size={18} style={{ transform: 'rotate(180deg)' }} /></button>
          <button onClick={() => setIsPlaying(!isPlaying)} style={{ background: 'var(--ar-neon)', border: 'none', borderRadius: '50%', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#0c4a6e' }}>{isPlaying ? <Pause size={24} /> : <Play size={24} />}</button>
          <button onClick={() => setCurrentStep(Math.min(DEMO_STEPS.length - 1, currentStep + 1))} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}><SkipForward size={18} /></button>
        </div>

        {/* Progress */}
        <div style={{ height: 4, background: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${((currentStep + 1) / DEMO_STEPS.length) * 100}%`, background: 'var(--ar-neon)', borderRadius: 2, transition: 'width 0.3s' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', opacity: 0.5, marginTop: '0.2rem' }}>
          <span>Qadam {currentStep + 1}/{DEMO_STEPS.length}</span>
          <span>350m</span>
        </div>
      </div>

      {/* Speed selector */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem' }}>
        {([['slow', '🐢 Sekin'], ['normal', '🚶 Normal'], ['fast', '🏃 Tez']] as const).map(([val, label]) => (
          <button key={val} className={`ar-btn ${speed === val ? 'ar-btn-primary' : 'ar-btn-outline'}`} onClick={() => setSpeed(val)} style={{ flex: 1, fontSize: '0.78rem', padding: '0.5rem' }}>{label}</button>
        ))}
      </div>

      {/* All steps */}
      <div className="ar-section">
        <h2 className="ar-section-title" style={{ fontSize: '0.95rem' }}>📋 Barcha qadamlar</h2>
        {DEMO_STEPS.map((s, i) => (
          <div key={i} className="ar-topic-row" onClick={() => setCurrentStep(i)} style={{ ...(i === currentStep ? { borderColor: '#22d3ee', background: '#ecfeff' } : {}), ...(i < currentStep ? { opacity: 0.5 } : {}) }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: i === currentStep ? 'var(--ar-gradient)' : i < currentStep ? '#d1fae5' : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', color: i === currentStep ? 'white' : '#6b7280', fontWeight: 700, flexShrink: 0 }}>
              {i < currentStep ? '✓' : s.emoji}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.82rem', color: '#111827' }}>{s.text}</div>
            </div>
            {s.distance && <span className="ar-badge ar-badge-cyan">{s.distance}</span>}
          </div>
        ))}
      </div>

      {/* Settings */}
      <div style={{ background: '#f8fafc', borderRadius: '14px', padding: '1rem' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.85rem', color: '#111827', marginBottom: '0.5rem' }}><Settings size={14} style={{ display: 'inline', verticalAlign: '-2px' }} /> Sozlamalar</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.78rem' }}>
          {[
            { label: "Tebranish", desc: "Burilish nuqtalarida" },
            { label: "Takrorlash", desc: "Har 30 soniyada" },
            { label: "Masofa birliklar", desc: "Metr/qadam" },
            { label: "Til", desc: "O'zbek tili" },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', borderRadius: '10px', padding: '0.5rem 0.75rem', border: '1px solid #e5e7eb' }}>
              <div style={{ fontWeight: 600, color: '#374151' }}>{s.label}</div>
              <div style={{ fontSize: '0.7rem', color: '#9ca3af' }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
