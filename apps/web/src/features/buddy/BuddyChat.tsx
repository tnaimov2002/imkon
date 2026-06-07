/**
 * BuddyChat — real-time buddy conversation backed by useRealtimeChat
 * (public.chat_conversations kind='buddy' + chat_messages). No fabricated
 * messages: an empty conversation renders an honest empty state.
 */
import { useState, useEffect, useRef, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useRealtimeChat } from '@/hooks/useRealtimeChat';

interface Props {
  conversationId: string;
  partnerName: string;
}

export function BuddyChat({ conversationId, partnerName }: Props) {
  const { t } = useTranslation('buddy');
  const { user } = useAuth();
  const { messages, loading, sendMessage, setTyping } = useRealtimeChat({ conversationId });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    setTyping(false);
    await sendMessage(text);
    setDraft('');
    setSending(false);
  };

  return (
    <div style={{ background: 'white', borderRadius: '16px', border: '1.5px solid #f3f4f6', overflow: 'hidden' }}>
      <div style={{ padding: '0.75rem 1rem', borderBottom: '1.5px solid #f3f4f6', fontWeight: 700, fontSize: '0.9rem' }}>
        💬 {t('chat.headerWith', { name: partnerName })}
      </div>

      <div
        role="log"
        aria-live="polite"
        aria-label={t('chat.logLabel')}
        style={{ maxHeight: 320, overflowY: 'auto', padding: '0.85rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}
      >
        {loading ? (
          <>
            {[0, 1, 2].map((i) => <div key={i} className="bud-skel" style={{ height: 36 }} aria-hidden="true" />)}
            <span className="bud-sr-only" role="status">{t('common.loading')}</span>
          </>
        ) : messages.length === 0 ? (
          <div className="bud-empty" style={{ padding: '1.5rem 0.5rem' }}>
            <div className="bud-empty-emoji" aria-hidden="true">👋</div>
            <p style={{ fontSize: '0.85rem' }}>{t('chat.empty')}</p>
          </div>
        ) : (
          messages.map((m) => {
            const mine = m.sender_id === user?.id;
            return (
              <div
                key={m.id}
                style={{
                  alignSelf: mine ? 'flex-end' : 'flex-start',
                  maxWidth: '80%',
                  background: mine ? 'var(--bud-600)' : '#f3f4f6',
                  color: mine ? 'white' : '#111827',
                  borderRadius: '12px',
                  padding: '0.5rem 0.75rem',
                  fontSize: '0.85rem',
                  lineHeight: 1.4,
                }}
              >
                <span className="bud-sr-only">{mine ? t('chat.you') : partnerName}: </span>
                {m.content}
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', borderTop: '1.5px solid #f3f4f6' }}>
        <label htmlFor="bud-chat-input" className="bud-sr-only">{t('chat.inputLabel')}</label>
        <input
          id="bud-chat-input"
          className="bud-input"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setTyping(e.target.value.length > 0);
          }}
          placeholder={t('chat.placeholder')}
          autoComplete="off"
        />
        <button type="submit" className="bud-btn bud-btn-primary" disabled={!draft.trim() || sending} aria-busy={sending} style={{ padding: '0 1rem' }}>
          <Send size={16} aria-hidden="true" />
          <span className="bud-sr-only">{t('chat.send')}</span>
        </button>
      </form>
    </div>
  );
}
