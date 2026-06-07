import { useState, useRef, useEffect, useCallback } from 'react';
import { ArrowLeft, Send, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/AuthProvider';
import {
  callParentingCoach,
  saveCoachingTurn,
  loadCoachingHistory,
  AiUnavailableError,
} from './parentingApi';

interface Props { onBack: () => void; }

interface Message {
  role: 'user' | 'ai';
  text: string;
}

const MAX_HISTORY_TURNS = 8;

export function AIParentingCoach({ onBack }: Props) {
  const { t } = useTranslation('parenting');
  const { user } = useAuth();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);

  const suggestions = [
    t('coachScreen.suggestion1'),
    t('coachScreen.suggestion2'),
    t('coachScreen.suggestion3'),
  ];

  // Focus the heading on mount for screen-reader/keyboard orientation.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  // Load prior coaching turns (honest history, not fabricated).
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    void (async () => {
      const { data } = await loadCoachingHistory(user.id);
      if (!active || data.length === 0) return;
      const restored: Message[] = [];
      for (const turn of data) {
        if (turn.question) restored.push({ role: 'user', text: turn.question });
        if (turn.ai_response) restored.push({ role: 'ai', text: turn.ai_response });
      }
      setMessages(restored);
    })();
    return () => { active = false; };
  }, [user?.id]);

  // Respect reduced-motion when scrolling to the latest message.
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    endRef.current?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  }, [messages, sending]);

  const ask = useCallback(async (question: string) => {
    const q = question.trim();
    if (!q || sending) return;

    setUnavailable(false);
    setLastQuestion(q);
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setSending(true);

    // Build prior-turn history for continuity.
    const history = messages
      .slice(-MAX_HISTORY_TURNS * 2)
      .map((m) => ({ role: m.role === 'user' ? ('user' as const) : ('assistant' as const), content: m.text }));

    try {
      const { content } = await callParentingCoach(q, history);
      setMessages((prev) => [...prev, { role: 'ai', text: content }]);
      if (user?.id) {
        const { ok } = await saveCoachingTurn(user.id, q, content);
        if (!ok) toast.error(t('coachScreen.saveFailed'));
      }
    } catch (err) {
      if (err instanceof AiUnavailableError) {
        setUnavailable(true);
      } else {
        setUnavailable(true);
      }
    } finally {
      setSending(false);
    }
  }, [messages, sending, user?.id, t]);

  const handleSend = () => { void ask(input); };
  const handleRetry = () => { if (lastQuestion) void ask(lastQuestion); };

  return (
    <div>
      <button type="button" className="pr-back" onClick={onBack}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('common.back')}
      </button>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="pr-section-title pr-screen-heading"
        style={{ fontSize: '1.3rem', marginBottom: '0.25rem' }}
      >
        {t('coachScreen.title')}
      </h1>
      <p style={{ color: '#6b7280', fontSize: '0.8rem', marginBottom: '1rem' }}>{t('coachScreen.subtitle')}</p>

      <div
        role="note"
        style={{ background: '#fef3c7', borderRadius: '10px', padding: '0.5rem 0.8rem', fontSize: '0.75rem', color: '#92400e', border: '1px solid #fde68a', marginBottom: '0.75rem', display: 'flex', gap: '0.4rem', alignItems: 'flex-start' }}
      >
        <AlertTriangle size={14} style={{ marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
        <span>{t('coachScreen.systemNotice')}</span>
      </div>

      <div className="pr-chat-container">
        <div className="pr-chat-messages" role="log" aria-live="polite" aria-label={t('coachScreen.messageLog')}>
          {messages.length === 0 && !sending && (
            <div className="pr-msg pr-msg-ai" style={{ whiteSpace: 'pre-line' }}>{t('coachScreen.greeting')}</div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`pr-msg pr-msg-${m.role}`} style={{ whiteSpace: 'pre-line' }}>{m.text}</div>
          ))}
          {sending && (
            <div className="pr-msg pr-msg-ai" style={{ opacity: 0.7, display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
              <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" />
              {t('coachScreen.thinking')}
            </div>
          )}
          {unavailable && (
            <div role="alert" className="pr-msg pr-msg-ai" style={{ background: '#fee2e2', border: '1px solid #fecaca', color: '#991b1b' }}>
              <strong style={{ display: 'block', marginBottom: '0.25rem' }}>{t('coachScreen.unavailableTitle')}</strong>
              <span style={{ fontSize: '0.8rem' }}>{t('coachScreen.unavailableBody')}</span>
              {lastQuestion && (
                <button
                  type="button"
                  className="pr-btn pr-btn-outline"
                  style={{ marginTop: '0.5rem', fontSize: '0.75rem' }}
                  onClick={handleRetry}
                  disabled={sending}
                >
                  <RefreshCw size={13} aria-hidden="true" /> {t('coachScreen.unavailableRetry')}
                </button>
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {messages.length === 0 && !sending && (
          <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.4rem', flexWrap: 'wrap', borderTop: '1px solid #f3f4f6' }}>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="pr-suggestion"
                aria-label={s}
                onClick={() => void ask(s)}
                disabled={sending}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="pr-chat-input-area">
          <input
            ref={inputRef}
            className="pr-chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
            placeholder={t('coachScreen.inputPlaceholder')}
            aria-label={t('coachScreen.inputLabel')}
            disabled={sending}
          />
          <button
            type="button"
            className="pr-btn pr-btn-primary"
            onClick={handleSend}
            disabled={sending || !input.trim()}
            aria-label={t('coachScreen.send')}
            style={{ padding: '0.5rem 1rem' }}
          >
            {sending ? <Loader2 size={16} className="motion-safe:animate-spin" aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div style={{ marginTop: '1rem', background: '#fef3c7', borderRadius: '12px', padding: '0.75rem 1rem', display: 'flex', gap: '0.5rem', alignItems: 'flex-start', border: '1px solid #fde68a' }}>
        <AlertTriangle size={16} style={{ color: '#92400e', marginTop: '2px', flexShrink: 0 }} aria-hidden="true" />
        <p style={{ fontSize: '0.75rem', color: '#92400e', lineHeight: 1.5 }}>{t('coachScreen.disclaimer')}</p>
      </div>
    </div>
  );
}
