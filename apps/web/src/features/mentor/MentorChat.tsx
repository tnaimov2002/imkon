/**
 * MentorChat — Real conversational coaching backed by the deployed `ai-chat`
 * edge function, with turns persisted to public.mentor_conversations.
 *
 * Honest by design:
 *  - No fabricated replies. If the AI service is unreachable (or returns the
 *    fallback provider) we surface an explicit "temporarily unavailable" state
 *    and let the user retry — we never invent advice.
 *  - The user turn is shown optimistically; on failure it is rolled back.
 *  - A standing disclaimer makes clear this is not medical/psychological care.
 *  - The message list is an aria-live log so screen-reader users hear replies.
 */
import { useState, useEffect, useCallback, useRef, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Send, Loader2, Brain, AlertTriangle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/features/auth/AuthProvider';
import { useReducedMotion } from './useReducedMotion';
import {
  callMentor, loadMentorConversation, saveMentorConversation,
  AiUnavailableError, type ChatTurn, type MentorConversationRow,
} from './mentorApi';

interface MentorChatProps {
  onBack: () => void;
}

const SUGGESTION_KEYS = ['suggestion1', 'suggestion2', 'suggestion3'] as const;

export function MentorChat({ onBack }: MentorChatProps) {
  const { t } = useTranslation('mentor');
  const { user } = useAuth();
  const reducedMotion = useReducedMotion();

  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [conversation, setConversation] = useState<MentorConversationRow | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  const scrollRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(true);

  // Load any saved thread for this user.
  useEffect(() => {
    activeRef.current = true;
    if (!user?.id) {
      setHistoryLoading(false);
      return () => { activeRef.current = false; };
    }
    setHistoryLoading(true);
    void (async () => {
      const { data } = await loadMentorConversation(user.id);
      if (!activeRef.current) return;
      setConversation(data);
      setTurns(data?.messages ?? []);
      setHistoryLoading(false);
    })();
    return () => { activeRef.current = false; };
  }, [user?.id]);

  // Auto-scroll to newest message.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [turns, sending, reducedMotion]);

  const sendMessage = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || sending) return;
      if (!user?.id) {
        toast.error(t('common.loginRequired'));
        return;
      }

      setUnavailable(false);
      setSending(true);
      const history = turns;
      const withUser: ChatTurn[] = [...history, { role: 'user', content: message }];
      setTurns(withUser);
      setInput('');

      try {
        const { content, provider, tokensUsed } = await callMentor(message, history);
        const withReply: ChatTurn[] = [...withUser, { role: 'assistant', content }];
        setTurns(withReply);

        // Persist the full thread; a save failure must not hide the real reply.
        const { data, error } = await saveMentorConversation(
          user.id, conversation, withReply, provider, tokensUsed,
        );
        if (data) setConversation(data);
        else if (error) toast.error(t('chat.saveFailed'));
      } catch (err) {
        // Roll back the optimistic user turn and show honest unavailable state.
        setTurns(history);
        setInput(message);
        if (err instanceof AiUnavailableError) {
          setUnavailable(true);
        } else {
          toast.error(t('chat.unavailableBody'));
        }
      } finally {
        if (activeRef.current) setSending(false);
      }
    },
    [sending, user?.id, turns, conversation, t],
  );

  const onSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      void sendMessage(input);
    },
    [input, sendMessage],
  );

  const showGreeting = !historyLoading && turns.length === 0;

  return (
    <div className="mentor-chat">
      <div className="mentor-section-header">
        <button className="mentor-back-btn" onClick={onBack} aria-label={t('common.back')}>
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="mentor-section-header__text">
          <h1 className="mentor-section-title">{t('chat.title')}</h1>
          <p className="mentor-section-subtitle">{t('chat.subtitle')}</p>
        </div>
      </div>

      {/* Standing disclaimer — honest about scope */}
      <p className="mentor-chat__notice" role="note">
        <AlertTriangle className="h-4 w-4" aria-hidden="true" />
        <span>{t('chat.systemNotice')}</span>
      </p>

      {/* Message log */}
      <div
        className="mentor-chat__log"
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label={t('chat.messageLog')}
      >
        {historyLoading ? (
          <p className="mentor-state mentor-state--empty">{t('common.loading')}</p>
        ) : (
          <>
            {showGreeting && (
              <div className="mentor-chat__bubble mentor-chat__bubble--assistant">
                <span className="mentor-chat__avatar" aria-hidden="true"><Brain className="h-4 w-4" /></span>
                <p>{t('chat.greeting')}</p>
              </div>
            )}
            {turns.map((turn, i) => (
              <div
                key={`${turn.role}-${i}`}
                className={`mentor-chat__bubble mentor-chat__bubble--${turn.role}`}
              >
                {turn.role === 'assistant' && (
                  <span className="mentor-chat__avatar" aria-hidden="true"><Brain className="h-4 w-4" /></span>
                )}
                <p>{turn.content}</p>
              </div>
            ))}
            {sending && (
              <div className="mentor-chat__bubble mentor-chat__bubble--assistant mentor-chat__bubble--typing">
                <span className="mentor-chat__avatar" aria-hidden="true"><Brain className="h-4 w-4" /></span>
                <p><Loader2 className="h-4 w-4 mentor-spin" aria-hidden="true" /> {t('chat.thinking')}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Honest unavailable banner */}
      {unavailable && (
        <div className="mentor-chat__unavailable" role="alert">
          <div className="mentor-chat__unavailable-head">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            <strong>{t('chat.unavailableTitle')}</strong>
          </div>
          <p>{t('chat.unavailableBody')}</p>
          <button
            className="mentor-btn mentor-btn--outline"
            onClick={() => void sendMessage(input)}
            disabled={!input.trim() || sending}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" /> {t('chat.unavailableRetry')}
          </button>
        </div>
      )}

      {/* Suggestion chips (only before the first message) */}
      {showGreeting && (
        <div className="mentor-chat__suggestions" aria-label={t('chat.title')}>
          {SUGGESTION_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              className="mentor-chat__suggestion"
              onClick={() => void sendMessage(t(`chat.${key}`))}
              disabled={sending}
            >
              {t(`chat.${key}`)}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form className="mentor-chat__composer" onSubmit={onSubmit}>
        <label className="mentor-sr-only" htmlFor="mentor-chat-input">{t('chat.inputLabel')}</label>
        <input
          id="mentor-chat-input"
          type="text"
          className="mentor-input mentor-chat__input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t('chat.inputPlaceholder')}
          disabled={sending}
          autoComplete="off"
        />
        <button
          type="submit"
          className="mentor-btn mentor-btn--primary mentor-chat__send"
          disabled={!input.trim() || sending}
          aria-label={t('chat.send')}
        >
          {sending ? <Loader2 className="h-4 w-4 mentor-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
        </button>
      </form>

      <p className="mentor-chat__disclaimer">{t('chat.disclaimer')}</p>
    </div>
  );
}
