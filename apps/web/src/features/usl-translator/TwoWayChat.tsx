import { useState } from 'react';
import { ArrowLeft, Camera, Type, Send, Volume2 } from 'lucide-react';

interface Props { onBack: () => void; }

type Message = { from: 'hearing' | 'deaf'; text: string; sign?: string; time: string };

export function TwoWayChat({ onBack }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    { from: 'deaf', text: 'Salom!', sign: '🤟', time: '14:30' },
    { from: 'hearing', text: 'Salom! Qanday hollar?', time: '14:31' },
    { from: 'deaf', text: 'Yaxshi, rahmat', sign: '👍', time: '14:31' },
    { from: 'hearing', text: 'Menga yordam kerak', time: '14:32' },
  ]);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'hearing' | 'deaf'>('hearing');

  const send = () => {
    if (!input.trim()) return;
    setMessages(prev => [...prev, { from: mode, text: input, ...(mode === 'deaf' ? { sign: '🤟' } : {}), time: new Date().toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' }) }]);
    setInput('');
  };

  return (
    <div>
      <button className="usl-back" onClick={onBack}><ArrowLeft size={16} /> Orqaga</button>
      <h1 className="usl-section-title" style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}>💬 Ikki tomonlama suhbat</h1>
      <p style={{ color: '#6b7280', fontSize: '0.82rem', marginBottom: '1rem' }}>Kar va eshituvchi shaxslar o'rtasida bridge</p>

      {/* Mode selector */}
      <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1rem' }}>
        <button className={`usl-btn ${mode === 'hearing' ? 'usl-btn-primary' : 'usl-btn-outline'}`} onClick={() => setMode('hearing')} style={{ flex: 1 }}>👂 Eshituvchi</button>
        <button className={`usl-btn ${mode === 'deaf' ? 'usl-btn-primary' : 'usl-btn-outline'}`} onClick={() => setMode('deaf')} style={{ flex: 1 }}>🤟 Kar</button>
      </div>

      {/* Chat */}
      <div style={{ background: '#f8fafc', borderRadius: '16px', padding: '1rem', minHeight: 300, maxHeight: 400, overflowY: 'auto', marginBottom: '0.75rem' }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: m.from === mode ? 'flex-end' : 'flex-start', marginBottom: '0.5rem' }}>
            <div style={{ maxWidth: '75%', background: m.from === mode ? 'var(--usl-gradient)' : 'white', color: m.from === mode ? 'white' : '#111827', borderRadius: '14px', padding: '0.6rem 0.85rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
              {m.sign && <span style={{ fontSize: '1.2rem', marginRight: '0.3rem' }}>{m.sign}</span>}
              <span style={{ fontSize: '0.85rem' }}>{m.text}</span>
              <div style={{ fontSize: '0.6rem', opacity: 0.5, textAlign: 'right', marginTop: '0.15rem' }}>{m.time}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        {mode === 'deaf' ? (
          <>
            <button className="usl-btn usl-btn-outline" style={{ fontSize: '0.78rem' }}><Camera size={14} /> Kamera</button>
            <input style={{ flex: 1, padding: '0.6rem 0.75rem', borderRadius: '12px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem' }} placeholder="Matn yozing..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
          </>
        ) : (
          <>
            <input style={{ flex: 1, padding: '0.6rem 0.75rem', borderRadius: '12px', border: '1.5px solid #e5e7eb', fontSize: '0.85rem' }} placeholder="Matn yozing..." value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && send()} />
            <button className="usl-btn usl-btn-outline" style={{ fontSize: '0.78rem' }}><Volume2 size={14} /></button>
          </>
        )}
        <button className="usl-btn usl-btn-primary" onClick={send}><Send size={14} /></button>
      </div>
    </div>
  );
}
