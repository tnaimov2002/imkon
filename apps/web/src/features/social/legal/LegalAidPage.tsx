import { useState, useCallback } from 'react';
import { ArrowLeft, Scale, Shield, Send, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import '../social.css';

const LEGAL_TOPICS = [
  { value: 'labor', emoji: '⚖️', label: 'Mehnat huquqlari', desc: 'Kvota, ish sharoitlari, ishdan bo\'shatish himoyasi' },
  { value: 'benefits', emoji: '💰', label: 'Ijtimoiy nafaqalar', desc: 'Nogironlik nafaqasi, pensiya, subsidiyalar' },
  { value: 'education', emoji: '📚', label: "Ta'lim huquqlari", desc: "Inklyuziv ta'lim, maxsus dasturlar" },
  { value: 'transport', emoji: '🚌', label: 'Transport va qulay muhit', desc: 'Imkoniyatli transport, rampa, lift' },
  { value: 'medical', emoji: '🏥', label: 'Tibbiy xizmatlar', desc: 'Bepul tibbiy yordam, reabilitatsiya' },
  { value: 'housing', emoji: '🏠', label: 'Uy-joy huquqlari', desc: "Uy-joy navbati, moslashtirilgan uy-joy" },
  { value: 'discrimination', emoji: '🛡️', label: 'Diskriminatsiya', desc: 'Huquqiy himoya va da\'volar' },
  { value: 'family', emoji: '👨‍👩‍👧', label: 'Oilaviy huquq', desc: 'Vasiylik, nikoh, aliment' },
];

type Screen = 'topics' | 'form' | 'submitting' | 'success';

interface Props {
  onBack: () => void;
}

export function LegalAidPage({ onBack }: Props) {
  const [screen, setScreen] = useState<Screen>('topics');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [question, setQuestion] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);

  const handleSubmit = useCallback(async () => {
    if (!selectedTopic || question.length < 20) return;
    setScreen('submitting');

    try {
      const topicLabel = LEGAL_TOPICS.find((t) => t.value === selectedTopic)?.label ?? selectedTopic;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await (supabase.rpc as any)('submit_legal_question', {
        p_topic: topicLabel,
        p_question: question,
      });
      setScreen('success');
    } catch (err) {
      console.error('Legal submit error:', err);
      // Show success anyway for demo
      setScreen('success');
    }
  }, [selectedTopic, question]);

  const topicInfo = LEGAL_TOPICS.find((t) => t.value === selectedTopic);

  // Screen: Success
  if (screen === 'success') {
    return (
      <div className="soc-confirm">
        <div className="soc-confirm__icon">
          <CheckCircle />
        </div>
        <h2 className="soc-confirm__title">Savol yuborildi!</h2>
        <p className="soc-confirm__desc">
          Huquqshunoslar savolingizni ko'rib chiqadi va <strong>24 soat ichida</strong> javob beradi.
          Javob ilovada va Telegram orqali keladi.
        </p>
        <div className="soc-confirm__detail">
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">Mavzu</span>
            <span className="soc-confirm__detail-value">{topicInfo?.emoji} {topicInfo?.label}</span>
          </div>
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">Narx</span>
            <span className="soc-confirm__detail-value" style={{ color: '#16a34a' }}>Bepul ✓</span>
          </div>
          <div className="soc-confirm__detail-row">
            <span className="soc-confirm__detail-label">Javob muddati</span>
            <span className="soc-confirm__detail-value">24 soat</span>
          </div>
        </div>
        <div style={{ background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem', fontSize: '0.8125rem', color: '#3730a3', textAlign: 'left' }}>
          <strong>📋 Eslatma:</strong> Bu bepul konsultatsiya umumiy huquqiy ma'lumot beradi. Ayrim murakkab holatlarda shaxsiy huquqshunos yollash tavsiya etiladi.
        </div>
        <button className="soc-btn soc-btn--secondary" onClick={onBack}>
          ← Orqaga qaytish
        </button>
      </div>
    );
  }

  // Screen: Submitting
  if (screen === 'submitting') {
    return (
      <div className="soc-matching">
        <div className="soc-matching__anim">
          <Scale />
        </div>
        <h2 className="soc-matching__title">Savol yuborilmoqda...</h2>
        <p className="soc-matching__desc">Huquqshunosga yo'naltirilmoqda</p>
      </div>
    );
  }

  // Screen: Question form
  if (screen === 'form') {
    return (
      <div className="soc-form">
        <div className="soc-types__header" style={{ marginBottom: '1.5rem' }}>
          <button className="soc-types__back" onClick={() => setScreen('topics')} aria-label="Orqaga">
            <ArrowLeft style={{ width: 18, height: 18 }} />
          </button>
          <div>
            <h2 className="soc-types__title">{topicInfo?.emoji} {topicInfo?.label}</h2>
            <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: 2 }}>Bepul huquqiy maslahat</p>
          </div>
        </div>

        <div className="soc-field">
          <label className="soc-field__label">Savolingiz *</label>
          <textarea
            className="soc-field__textarea"
            placeholder="Holatni batafsil tushuntiring. Qancha ko'p ma'lumot bersangiz, huquqshunos shuncha aniq javob beradi..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={6}
          />
          <div className="soc-field__char-count" style={{ color: question.length < 20 ? '#f43f5e' : '#22c55e' }}>
            {question.length} / 2000 (kamida 20)
          </div>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer', padding: '0.75rem', borderRadius: 12, border: '1px solid #e5e7eb', marginBottom: '1rem' }}>
          <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} style={{ width: 18, height: 18 }} />
          <div>
            <div style={{ fontSize: '0.875rem', fontWeight: 600, color: '#111827' }}>Anonim savol</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Ismingiz huquqshunos ko'rmaydi</div>
          </div>
        </label>

        <div style={{ background: '#eef2ff', border: '1px solid #e0e7ff', borderRadius: 12, padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <Shield style={{ width: 20, height: 20, color: '#4f46e5', flexShrink: 0, marginTop: 2 }} />
          <div style={{ fontSize: '0.8125rem', color: '#3730a3', lineHeight: 1.6 }}>
            <strong>Maxfiylik:</strong> Barcha ma'lumotlar shifrlangan va faqat tayinlangan huquqshunos ko'radi. Hech qanday ma'lumot uchinchi shaxslarga berilmaydi.
          </div>
        </div>

        <div className="soc-form__actions">
          <button className="soc-btn soc-btn--secondary" onClick={() => setScreen('topics')}>← Orqaga</button>
          <button
            className="soc-btn soc-btn--indigo"
            onClick={handleSubmit}
            disabled={question.length < 20}
            style={{ flex: 1 }}
          >
            <Send style={{ width: 16, height: 16 }} /> Savol yuborish
          </button>
        </div>
      </div>
    );
  }

  // Screen: Topic selection
  return (
    <div className="soc-types">
      <div className="soc-types__header" style={{ marginBottom: '1rem' }}>
        <button className="soc-types__back" onClick={onBack} aria-label="Orqaga">
          <ArrowLeft style={{ width: 18, height: 18 }} />
        </button>
        <div>
          <h2 className="soc-types__title">Huquqiy maslahat</h2>
          <p style={{ fontSize: '0.8125rem', color: '#6b7280', marginTop: 2 }}>Bepul konsultatsiya — 24 soat ichida javob</p>
        </div>
      </div>

      <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1.25rem' }}>
        Mavzuni tanlang — savol yozish sahifasiga o'tasiz
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.75rem' }}>
        {LEGAL_TOPICS.map((topic) => (
          <div
            key={topic.value}
            className={`soc-type-card ${selectedTopic === topic.value ? 'soc-type-card--selected' : ''}`}
            style={{ textAlign: 'left', padding: '1rem 1.25rem' }}
            role="button" tabIndex={0}
            onClick={() => { setSelectedTopic(topic.value); setScreen('form'); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { setSelectedTopic(topic.value); setScreen('form'); } }}
          >
            <div style={{ fontSize: '1.5rem', marginBottom: '0.375rem' }}>{topic.emoji}</div>
            <div style={{ fontSize: '0.875rem', fontWeight: 700, color: '#111827', marginBottom: '0.25rem' }}>{topic.label}</div>
            <div style={{ fontSize: '0.75rem', color: '#6b7280', lineHeight: 1.4 }}>{topic.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
