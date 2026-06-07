import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Sparkles, ArrowLeft, LogOut, Send, X, MessageSquare, Bookmark, ArrowRight, AlertTriangle } from 'lucide-react';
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
  const [unavailable, setUnavailable] = useState(false);
  const [showExitModal, setShowExitModal] = useState(false);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const messagesEnd = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEnd.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  // Send initial greeting + create assessment record (real persistence)
  useEffect(() => {
    const greeting: ChatMessage = {
      role: 'assistant',
      content: t('chat.greeting', {
        defaultValue: "Salom! Men sizga mos ish topishda yordam beraman. Keling, birinchi savol — qo'lingizdan qanday ish keladi? Qaysi sohalarda tajribangiz bor?",
      }),
    };
    setMessages([greeting]);

    saveSkillsAssessment({ status: 'discovery_in_progress' }).then(({ data }) => {
      if (data) setAssessmentId(data.id);
    });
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

    const reply = await callSkillsDiscoveryChat(
      newMsgs.map(m => ({ role: m.role, content: m.content })),
    );

    setIsSending(false);

    // Honest unavailable state — no scripted fabrication.
    if (!reply.available || !reply.content) {
      setUnavailable(true);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: t('chat.unavailable', {
          defaultValue: 'The AI assistant is unavailable right now. You can browse vacancies directly instead.',
        }),
      }]);
      return;
    }

    const content = reply.content;

    // Completion is gated to GENUINE model output that explicitly emits the
    // DISCOVERY_COMPLETE marker. The data layer never synthesizes this.
    if (content.includes('DISCOVERY_COMPLETE')) {
      const jsonMatch = content.match(/DISCOVERY_COMPLETE\s*(\{[\s\S]*\})/);
      const displayContent = (content.split('DISCOVERY_COMPLETE')[0] ?? '').trim();
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: displayContent || t('chat.complete', { defaultValue: "Rahmat! Endi sizga mos ish o'rinlarini topaman..." }),
      }]);

      let discoveryData: Record<string, unknown> = {};
      if (jsonMatch?.[1]) {
        try { discoveryData = JSON.parse(jsonMatch[1]); } catch { /* ignore malformed model output */ }
      }

      if (assessmentId) {
        const { error } = await saveSkillsAssessment({
          assessmentId,
          discoveryData,
          status: 'analysis_complete',
          specialization: discoveryData.specialization as string | undefined,
        });
        if (error) {
          toast.error(t('chat.error', { defaultValue: 'Sorry, an error occurred. Please try again.' }));
        }
      }

      setTimeout(() => onComplete(discoveryData), 2000);
      setTimeout(() => inputRef.current?.focus(), 100);
      return;
    }

    setMessages(prev => [...prev, { role: 'assistant', content }]);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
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

        {/* Honest unavailable banner with a real fallback action */}
        {unavailable && (
          <div className="emp-chat__unavailable" role="alert">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span>{t('chat.unavailable', { defaultValue: 'The AI assistant is unavailable right now.' })}</span>
            <button className="emp-chat__unavailable-action" onClick={onSkipToCatalog}>
              {t('chat.unavailable_action', { defaultValue: 'Browse vacancies' })}
            </button>
          </div>
        )}

        {/* Input */}
        <div className="emp-chat__input-bar">
          <input
            ref={inputRef}
            className="emp-chat__input"
            placeholder={t('chat.placeholder', { defaultValue: 'Javobingizni yozing...' })}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isSending || unavailable}
            aria-label={t('chat.input_label', { defaultValue: 'Xabar yozing' })}
          />
          <button
            className="emp-chat__send"
            onClick={handleSend}
            disabled={!input.trim() || isSending || unavailable}
            aria-label={t('chat.send', { defaultValue: 'Yuborish' })}
          >
            <Send aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Exit Modal */}
      {showExitModal && (
        <div className="emp-exit-modal__overlay" onClick={() => setShowExitModal(false)} role="presentation">
          <div className="emp-exit-modal" onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="emp-exit-title">
            <button className="emp-exit-modal__close" onClick={() => setShowExitModal(false)} aria-label={t('close', { ns: 'common', defaultValue: 'Yopish' })}>
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h2 className="emp-exit-modal__title" id="emp-exit-title">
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
