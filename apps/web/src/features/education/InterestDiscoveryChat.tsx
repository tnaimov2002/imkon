/**
 * InterestDiscoveryChat — AI-powered open-ended interest discovery conversation.
 * Now includes persistent exit button and confirmation modal.
 */
import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Send, ArrowLeft, Sparkles, Loader2, LogOut } from 'lucide-react';
import * as api from './educationApi';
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send initial greeting
  useEffect(() => {
    async function initChat() {
      setIsLoading(true);
      try {
        const result = await api.saveAssessment({ status: 'discovery_in_progress' });
        setAssessmentId(result.id);

        const greeting = await api.callDiscoveryChat([
          { role: 'system', content: DISCOVERY_SYSTEM_PROMPT },
          { role: 'user', content: 'Salom! Men o\'z qiziqishlarimni aniqlashni xohlayman.' },
        ]);

        setMessages([
          { role: 'assistant', content: greeting.content },
        ]);
      } catch (err) {
        console.error('Failed to init chat:', err);
        setMessages([
          { role: 'assistant', content: t('discovery.greeting') },
        ]);
      } finally {
        setIsLoading(false);
      }
    }
    initChat();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
        }

        const displayContent = cleanContent.replace(/\{[\s\S]*\}/, '').trim() || "Rahmat! Sizning qiziqishlaringiz aniqlandi. Endi qisqa testga o'tamiz.";
        setMessages(prev => [...prev, { role: 'assistant', content: displayContent }]);

        const aId = assessmentId ?? '';
        await api.saveAssessment({
          assessmentId: aId,
          discoveryData,
          status: 'discovery_completed',
        });

        setTimeout(() => onComplete(discoveryData, aId), 2000);
      } else {
        setMessages(prev => [...prev, { role: 'assistant', content: aiContent }]);
      }
    } catch (err) {
      console.error('AI chat error:', err);
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: 'Kechirasiz, xatolik yuz berdi. Iltimos qayta urinib ko\'ring.' },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }, [input, messages, isLoading, assessmentId, onComplete]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Exit handlers ──────────────────────────

  const handleExitContinue = () => setShowExitModal(false);

  const handleExitSaveResume = async () => {
    // Save draft state
    if (assessmentId) {
      try {
        await api.saveAssessment({
          assessmentId,
          discoveryData: { partial_conversation: messages.map(m => ({ role: m.role, content: m.content })) },
          status: 'abandoned',
        });
      } catch (err) {
        console.error('Failed to save draft:', err);
      }
    }
    setShowExitModal(false);
    onBack();
  };

  const handleExitSkipToCatalog = async () => {
    // Save as skipped
    if (assessmentId) {
      try {
        await api.saveAssessment({
          assessmentId,
          status: 'skipped',
        });
      } catch (err) {
        console.error('Failed to save skip status:', err);
      }
    }
    setShowExitModal(false);
    onSkipToCatalog();
  };

  return (
    <>
      <div className="edu-chat" role="log" aria-label={t('discovery.title')}>
        {/* Header */}
        <div className="edu-chat__header">
          <div className="edu-chat__header-left">
            <button className="edu-btn edu-btn--ghost" onClick={onBack} style={{ padding: '6px 8px' }}>
              <ArrowLeft size={18} />
            </button>
            <div className="edu-chat__avatar">
              <Sparkles size={20} />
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
            <LogOut size={16} />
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
            <div className="edu-chat__typing">
              <div className="edu-chat__typing-dot" />
              <div className="edu-chat__typing-dot" />
              <div className="edu-chat__typing-dot" />
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="edu-chat__input-bar">
          <input
            ref={inputRef}
            className="edu-chat__input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('discovery.placeholder')}
            disabled={isLoading}
            data-testid="chat-input"
          />
          <button
            className="edu-chat__send"
            onClick={sendMessage}
            disabled={!input.trim() || isLoading}
            data-testid="chat-send"
            title={t('discovery.send')}
          >
            {isLoading ? <Loader2 size={18} className="edu-loading__spinner" /> : <Send size={18} />}
          </button>
        </div>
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
