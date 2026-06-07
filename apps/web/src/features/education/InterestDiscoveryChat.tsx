/**
 * InterestDiscoveryChat — AI-powered open-ended interest discovery conversation.
 * Routes every turn through the real ai-chat edge function. When the AI is
 * unreachable it shows an honest "AI unavailable" state instead of pretending.
 */
import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Send, ArrowLeft, Sparkles, Loader2, LogOut, AlertCircle, ArrowRight } from 'lucide-react';
import * as api from './educationApi';
import { AiUnavailableError } from './educationApi';
import { AssessmentExitModal } from './AssessmentExitModal';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface InterestDiscoveryChatProps {
  onComplete: (discoveryData: Record<string, unknown>, assessmentId: string) => void;
  onBack: () => void;
  onSkipToCatalog: () => void;
}

const DISCOVERY_SYSTEM_PROMPT = `Sen IMKON AI yordamchisisan. Foydalanuvchining qiziqishlarini aniqlash uchun iliq va samimiy suhbat olib borasan.

MAQSAD: Foydalanuvchining qiziqishlari, kuchli tomonlari, afzalliklari va maqsadlarini aniqlash.

QOIDALAR:
- Har bir savol 1-2 jumladan iborat bo'lsin
- Hukm qilma, ijobiy bo'l
- Kuchli tomonlarga e'tibor ber
- Javoblariga qarab adaptiv savol ber
- O'zbek madaniyatiga hurmatli bo'l
- 8-12 ta savoldan so'ng suhbatni yakunla

BOSQICHLAR:
1. Ism va salomlashish (1 xabar)
2. Qiziqishlar: bolalilik, maktab, hobbilar (3-4 savol)
3. Ishlash uslubi: yolg'iz/jamoa, uy/ofis (2-3 savol)
4. Maqsadlar va orzu-umidlar (2-3 savol)
5. Yakunlash va xulosa (1 xabar)

Yakunlashda "DISCOVERY_COMPLETE" so'zini yoz va quyidagi JSON ni qaytaring:
{"interests":["..."],"strengths":["..."],"constraints":["..."],"goals":["..."],"preferred_pace":"gradual"}`;

export function InterestDiscoveryChat({ onComplete, onBack, onSkipToCatalog }: InterestDiscoveryChatProps) {
  const { t } = useTranslation('education');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messageCount, setMessageCount] = useState(0);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [showExitModal, setShowExitModal] = useState(false);
  const [aiUnavailable, setAiUnavailable] = useState(false);
  /** Set once the conversation completes; advancing to the quiz is user-driven. */
  const [completion, setCompletion] = useState<{ data: Record<string, unknown>; id: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initChat = useCallback(async () => {
    setIsLoading(true);
    setAiUnavailable(false);
    try {
      // Ensure an assessment row exists (non-fatal if it fails).
      if (!assessmentId) {
        try {
          const result = await api.saveAssessment({ status: 'discovery_in_progress' });
          setAssessmentId(result.id);
        } catch {
          /* persistence will be retried on completion; do not block the chat */
        }
      }

      const greeting = await api.callDiscoveryChat([
        { role: 'system', content: DISCOVERY_SYSTEM_PROMPT },
        { role: 'user', content: 'Salom! Men o\'z qiziqishlarimni aniqlashni xohlayman.' },
      ]);
      setMessages([{ role: 'assistant', content: greeting.content }]);
    } catch (err) {
      if (err instanceof AiUnavailableError) {
        setAiUnavailable(true);
      } else {
        setMessages([{ role: 'assistant', content: t('discovery.greeting') }]);
      }
    } finally {
      setIsLoading(false);
    }
  }, [assessmentId, t]);

  // Send initial greeting once on mount.
  useEffect(() => {
    initChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    setInput('');
    const userMsg: ChatMessage = { role: 'user', content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setMessageCount(prev => prev + 1);
    setIsLoading(true);

    try {
      const allMsgs = [
        { role: 'system', content: DISCOVERY_SYSTEM_PROMPT },
        ...newMessages.map(m => ({ role: m.role, content: m.content })),
      ];

      const aiResponse = await api.callDiscoveryChat(allMsgs);
      const aiContent = aiResponse.content;

      if (aiContent.includes('DISCOVERY_COMPLETE')) {
        const cleanContent = aiContent.replace('DISCOVERY_COMPLETE', '').trim();

        let discoveryData: Record<string, unknown> = {};
        const jsonMatch = cleanContent.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          try {
            discoveryData = JSON.parse(jsonMatch[0]);
          } catch {
            discoveryData = { raw_conversation: newMessages.map(m => m.content) };
          }
        } else {
          discoveryData = { raw_conversation: newMessages.map(m => m.content) };
        }

        const displayContent = cleanContent.replace(/\{[\s\S]*\}/, '').trim() || t('discovery.complete_message');
        setMessages(prev => [...prev, { role: 'assistant', content: displayContent }]);

        let aId = assessmentId ?? '';
        try {
          const saveParams: Parameters<typeof api.saveAssessment>[0] = {
            discoveryData,
            status: 'discovery_completed',
          };
          if (aId) saveParams.assessmentId = aId;
          const saved = await api.saveAssessment(saveParams);
          aId = saved.id ?? aId;
          setAssessmentId(aId);
        } catch {
          toast.error(t('quiz.save_error'));
        }

        // Explicit, user-driven advance (no fixed-delay auto-navigation).
        setCompletion({ data: discoveryData, id: aId });
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: aiContent }]);
      }
    } catch (err) {
      if (err instanceof AiUnavailableError) {
        setMessages(prev => [...prev, { role: 'assistant', content: t('discovery.ai_unavailable') }]);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: t('discovery.error_message') }]);
      }
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [input, messages, isLoading, assessmentId, t]);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Exit handlers ──────────────────────────

  const handleExitContinue = () => setShowExitModal(false);

  const handleExitSaveResume = async () => {
    if (assessmentId) {
      try {
        await api.saveAssessment({
          assessmentId,
          discoveryData: { partial_conversation: messages.map(m => ({ role: m.role, content: m.content })) },
          status: 'abandoned',
        });
      } catch {
        toast.error(t('quiz.save_error'));
      }
    }
    setShowExitModal(false);
    onBack();
  };

  const handleExitSkipToCatalog = async () => {
    if (assessmentId) {
      try {
        await api.saveAssessment({ assessmentId, status: 'skipped' });
      } catch {
        /* skip is best-effort; navigation should still proceed */
      }
    }
    setShowExitModal(false);
    onSkipToCatalog();
  };

  // ── AI unavailable state ──────────────────────────
  if (aiUnavailable) {
    return (
      <div className="edu-chat" role="alert">
        <div className="edu-chat__header">
          <div className="edu-chat__header-left">
            <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '6px 8px' }} aria-label={t('discovery.back')}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <div className="edu-chat__avatar"><Sparkles size={20} aria-hidden="true" /></div>
            <h2 className="edu-chat__title">IMKON AI</h2>
          </div>
        </div>
        <div className="edu-catalog__empty" style={{ minHeight: 320 }}>
          <AlertCircle size={48} style={{ color: '#d97706' }} aria-hidden="true" />
          <p>{t('discovery.ai_unavailable')}</p>
          <div style={{ display: 'flex', gap: 12, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="edu-btn edu-btn--primary" onClick={initChat}>
              {t('discovery.retry')}
            </button>
            <button className="edu-btn edu-btn--outline" onClick={onSkipToCatalog}>
              {t('exit_modal.skip_to_catalog')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="edu-chat" role="log" aria-label={t('discovery.title')}>
        {/* Header */}
        <div className="edu-chat__header">
          <div className="edu-chat__header-left">
            <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '6px 8px' }} aria-label={t('discovery.back')}>
              <ArrowLeft size={18} aria-hidden="true" />
            </button>
            <div className="edu-chat__avatar">
              <Sparkles size={20} aria-hidden="true" />
            </div>
            <div>
              <h2 className="edu-chat__title">IMKON AI</h2>
              <span className="edu-chat__progress">
                {t('discovery.progress', { current: Math.min(messageCount, 12), total: 12 })}
              </span>
            </div>
          </div>

          {/* Exit button — persistent, visible */}
          <button
            className="edu-chat__exit"
            onClick={() => setShowExitModal(true)}
            data-testid="exit-assessment"
            title={t('exit_modal.skip_to_catalog')}
            aria-label={t('exit_modal.skip_to_catalog')}
          >
            <LogOut size={16} aria-hidden="true" />
            <span className="edu-chat__exit-text">{t('exit_modal.skip_to_catalog')}</span>
          </button>
        </div>

        {/* Messages */}
        <div className="edu-chat__messages" aria-live="polite">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`edu-chat__message edu-chat__message--${msg.role === 'user' ? 'user' : 'ai'}`}
              data-testid="chat-message"
            >
              {msg.content}
            </div>
          ))}
          {isLoading && (
            <div className="edu-chat__typing" role="status">
              <span className="sr-only">{t('discovery.typing')}</span>
              <div className="edu-chat__typing-dot" aria-hidden="true" />
              <div className="edu-chat__typing-dot" aria-hidden="true" />
              <div className="edu-chat__typing-dot" aria-hidden="true" />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Continue-to-quiz control (shown after completion; user-driven) */}
        {completion ? (
          <div className="edu-chat__input-bar">
            <button
              className="edu-btn edu-btn--primary"
              style={{ width: '100%' }}
              onClick={() => onComplete(completion.data, completion.id)}
              data-testid="continue-to-quiz"
            >
              {t('discovery.continue_to_quiz')}
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="edu-chat__input-bar">
            <input
              ref={inputRef}
              className="edu-chat__input"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('discovery.placeholder')}
              aria-label={t('discovery.placeholder')}
              disabled={isLoading}
              data-testid="chat-input"
            />
            <button
              className="edu-chat__send"
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              data-testid="chat-send"
              title={t('discovery.send')}
              aria-label={isLoading ? t('discovery.sending') : t('discovery.send')}
            >
              {isLoading ? <Loader2 size={18} className="edu-loading__spinner" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
            </button>
          </div>
        )}
      </div>

      <AssessmentExitModal
        open={showExitModal}
        onClose={() => setShowExitModal(false)}
        onContinue={handleExitContinue}
        onSaveResume={handleExitSaveResume}
        onSkipToCatalog={handleExitSkipToCatalog}
        variant="chat"
      />
    </>
  );
}
