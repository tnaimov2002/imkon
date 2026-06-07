import { useState, useRef, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles, ArrowLeft, LogOut, Send, X, MessageSquare, Bookmark, ArrowRight } from 'lucide-react';
import { callSkillsDiscoveryChat, saveSkillsAssessment } from './employmentApi';
import './employment.css';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  onComplete: (data: Record<string, unknown>) => void;
  onSkipToCatalog: () => void;
  onBack: () => void;
}

export function SkillsDiscoveryChat({ onComplete, onSkipToCatalog, onBack }: Props) {
  const { t } = useTranslation('employment');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Send initial greeting
  useEffect(() => {
    const greeting: ChatMessage = {
      role: 'assistant',
      content: t('chat.greeting', {
        defaultValue: "Salom! Men sizga mos ish topishda yordam beraman. Keling, birinchi savol — qo'lingizdan qanday ish keladi? Qaysi sohalarda tajribangiz bor?",
      }),
    };
    setMessages([greeting]);

    // Create assessment record
    saveSkillsAssessment({ status: 'discovery_in_progress' })
      .then(({ id }) => setAssessmentId(id))
      .catch(console.error);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { scrollToBottom(); }, [messages, scrollToBottom]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    const userMsg: ChatMessage = { role: 'user', content: text };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput('');
    setIsSending(true);

    try {
      const { content } = await callSkillsDiscoveryChat(
        newMsgs.map(m => ({ role: m.role, content: m.content }))
      );

      // Check for discovery completion
      if (content.includes('DISCOVERY_COMPLETE')) {
        const jsonMatch = content.match(/DISCOVERY_COMPLETE\s*(\{[\s\S]*\})/);
        const displayContent = (content.split('DISCOVERY_COMPLETE')[0] ?? '').trim();
        setMessages(prev => [...prev, { role: 'assistant', content: displayContent || t('chat.complete', { defaultValue: "Rahmat! Endi sizga mos ish o'rinlarini topaman..." }) }]);

        let discoveryData = {};
        if (jsonMatch?.[1]) {
          try { discoveryData = JSON.parse(jsonMatch[1]); } catch { /* ignore */ }
        }

        // Save completed assessment
        if (assessmentId) {
          await saveSkillsAssessment({
            assessmentId,
            discoveryData,
            status: 'analysis_complete',
            specialization: (discoveryData as Record<string, unknown>).specialization as string,
          });
        }

        setTimeout(() => onComplete(discoveryData), 2000);
        return;
      }

      setMessages(prev => [...prev, { role: 'assistant', content }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: t('chat.error', { defaultValue: "Kechirasiz, xatolik yuz berdi. Qaytadan urinib ko'ring." }),
      }]);
    } finally {
      setIsSending(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSaveAndExit = async () => {
    if (assessmentId) {
      await saveSkillsAssessment({ assessmentId, status: 'abandoned' });
    }
    setShowExitModal(false);
    onBack();
  };

  const handleSkipToJobs = async () => {
    if (assessmentId) {
      await saveSkillsAssessment({ assessmentId, status: 'skipped' });
    }
    setShowExitModal(false);
    onSkipToCatalog();
  };

  const questionCount = messages.filter(m => m.role === 'assistant').length;

  return (
    <>
      <div className="emp-chat" role="main" aria-label={t('chat.aria_label', { defaultValue: 'AI suhbat' })}>
        {/* Header */}
        <div className="emp-chat__header">
          <button className="emp-catalog__back" onClick={() => setShowExitModal(true)} aria-label={t('back', { ns: 'common', defaultValue: 'Orqaga' })}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="emp-chat__avatar">
            <Sparkles aria-hidden="true" />
          </div>
          <div className="emp-chat__header-info">
            <div className="emp-chat__header-name">IMKON AI</div>
            <div className="emp-chat__header-status">
              {t('chat.question_count', { count: questionCount, defaultValue: `Savol ${questionCount}/8` })}
            </div>
          </div>
          <button className="emp-chat__exit-btn" onClick={() => setShowExitModal(true)}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {t('chat.exit_btn', { defaultValue: "Tashlab, ishlarga o'tish" })}
          </button>
        </div>

        {/* Messages */}
        <div className="emp-chat__messages" aria-live="polite">
          {messages.map((msg, i) => (
            <div key={i} className={`emp-msg emp-msg--${msg.role === 'assistant' ? 'ai' : 'user'}`}>
              {msg.content}
            </div>
          ))}
          {isSending && (
            <div className="emp-msg emp-msg--ai emp-msg--typing" aria-label={t('chat.typing', { defaultValue: 'AI yozmoqda...' })}>
              <span /><span /><span />
            </div>
          )}
          <div ref={messagesEnd} />
        </div>

        {/* Input */}
        <div className="emp-chat__input-bar">
          <input
            ref={inputRef}
            className="emp-chat__input"
            placeholder={t('chat.placeholder', { defaultValue: 'Javobingizni yozing...' })}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending}
            aria-label={t('chat.input_label', { defaultValue: 'Xabar yozing' })}
          />
          <button
            className="emp-chat__send"
            onClick={handleSend}
            disabled={!input.trim() || isSending}
            aria-label={t('chat.send', { defaultValue: 'Yuborish' })}
          >
            <Send aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Exit Modal */}
      {showExitModal && (
        <div className="emp-exit-modal__overlay" onClick={() => setShowExitModal(false)} role="dialog" aria-modal="true" aria-label={t('exit_modal.title', { defaultValue: "Suhbatni to'xtatmoqchimisiz?" })}>
          <div className="emp-exit-modal" onClick={e => e.stopPropagation()}>
            <button className="emp-exit-modal__close" onClick={() => setShowExitModal(false)} aria-label={t('close', { ns: 'common', defaultValue: 'Yopish' })}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h2 className="emp-exit-modal__title">
              {t('exit_modal.title', { defaultValue: "Suhbatni to'xtatmoqchimisiz?" })}
            </h2>
            <p className="emp-exit-modal__body">
              {t('exit_modal.body', {
                defaultValue: "Hozirgi javoblaringiz saqlanadi. Siz keyinroq davom ettirishingiz yoki yangidan boshlashingiz mumkin.",
              })}
            </p>
            <div className="emp-exit-modal__actions">
              <button className="emp-exit-modal__btn emp-exit-modal__btn--continue" onClick={() => setShowExitModal(false)}>
                <MessageSquare className="h-4 w-4" aria-hidden="true" />
                {t('exit_modal.continue', { defaultValue: 'Suhbatni davom ettirish' })}
              </button>
              <button className="emp-exit-modal__btn emp-exit-modal__btn--save" onClick={handleSaveAndExit}>
                <Bookmark className="h-4 w-4" aria-hidden="true" />
                {t('exit_modal.save_resume', { defaultValue: 'Saqlash va keyinroq davom ettirish' })}
              </button>
              <button className="emp-exit-modal__btn emp-exit-modal__btn--skip" onClick={handleSkipToJobs}>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
                {t('exit_modal.skip_to_catalog', { defaultValue: "Tashlab, ishlarga o'tish" })}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
