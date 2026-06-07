/**
 * MedicalHistoryIntake — Structured conversational medical-history questionnaire
 *
 * PRE-LAUNCH LEGAL REVIEW REQUIRED: All question flows must be reviewed by
 * medical legal counsel.
 *
 * This is a STRUCTURED (non-AI) topic-driven questionnaire presented in a chat
 * UI. Questions and acknowledgements are fixed, localized strings (no model is
 * involved). Each question can be skipped. The collected answers are saved as a
 * structured medical_history record via the save_medical_history RPC.
 */
import { useState, useRef, useEffect, useCallback, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MessageSquare, User, Send, ShieldAlert, ChevronRight,
  SkipForward, Save, CheckCircle,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  topic?: string;
  timestamp: Date;
}

const MEDICAL_TOPICS: { key: string; emoji: string }[] = [
  { key: 'diagnosis', emoji: '🏥' },
  { key: 'onset', emoji: '📅' },
  { key: 'treatments', emoji: '💊' },
  { key: 'surgeries', emoji: '🔪' },
  { key: 'medications', emoji: '💉' },
  { key: 'daily_life', emoji: '🏠' },
  { key: 'mobility', emoji: '🦽' },
  { key: 'pain', emoji: '📊' },
  { key: 'goals', emoji: '🎯' },
  { key: 'support', emoji: '👥' },
];

const ACK_KEYS = ['history.ack_1', 'history.ack_2', 'history.ack_3', 'history.ack_4'] as const;

interface MedicalHistoryIntakeProps {
  onComplete: (historyData: { topics: string[]; messages: ChatMessage[] }) => void;
  onSaveDraft: (historyData: { topics: string[]; messages: ChatMessage[] }) => void;
}

export function MedicalHistoryIntake({ onComplete, onSaveDraft }: MedicalHistoryIntakeProps) {
  const { t } = useTranslation('recovery');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [answered, setAnswered] = useState<Record<string, boolean>>({});
  const [currentTopicIdx, setCurrentTopicIdx] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const answeredCount = Object.values(answered).filter(Boolean).length;
  const completeness = Math.round((answeredCount / MEDICAL_TOPICS.length) * 100);

  const topicQuestion = useCallback(
    (key: string) => t(`history.q_${key}`),
    [t],
  );

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Send initial greeting
  useEffect(() => {
    const greeting: ChatMessage = {
      id: 'greeting',
      role: 'assistant',
      content: t('history.greeting'),
      topic: 'diagnosis',
      timestamp: new Date(),
    };
    setMessages([greeting]);
  }, [t]);

  const addAssistantMessage = (content: string, topic?: string) => {
    setIsTyping(true);
    setTimeout(() => {
      const msg: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content,
        ...(topic !== undefined ? { topic } : {}),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, msg]);
      setIsTyping(false);
    }, 400);
  };

  const moveToNextTopic = () => {
    const nextIdx = currentTopicIdx + 1;
    const nextTopic = nextIdx < MEDICAL_TOPICS.length ? MEDICAL_TOPICS[nextIdx] : undefined;
    if (nextTopic) {
      setCurrentTopicIdx(nextIdx);
      addAssistantMessage(`${nextTopic.emoji} ${topicQuestion(nextTopic.key)}`, nextTopic.key);
    } else {
      addAssistantMessage(t('history.all_topics_done'));
    }
  };

  const handleSend = () => {
    const text = input.trim();
    if (!text || isTyping) return;

    const currentTopic = MEDICAL_TOPICS[currentTopicIdx];
    const currentKey = currentTopic?.key;
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      ...(currentKey ? { topic: currentKey } : {}),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (currentKey) {
      setAnswered((prev) => ({ ...prev, [currentKey]: true }));
    }

    const ackKey = ACK_KEYS[Math.floor(Math.random() * ACK_KEYS.length)]!;
    const ack = t(ackKey);

    setTimeout(() => {
      const nextTopic = currentTopicIdx + 1 < MEDICAL_TOPICS.length ? MEDICAL_TOPICS[currentTopicIdx + 1] : undefined;
      if (nextTopic) {
        addAssistantMessage(`${ack}\n\n${nextTopic.emoji} ${topicQuestion(nextTopic.key)}`, nextTopic.key);
        setCurrentTopicIdx((prev) => prev + 1);
      } else {
        addAssistantMessage(`${ack}\n\n${t('history.final_prompt')}`);
      }
    }, 300);
  };

  const handleSkipTopic = () => {
    moveToNextTopic();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFinish = () => {
    const answeredTopics = MEDICAL_TOPICS.filter((tp) => answered[tp.key]).map((tp) => tp.key);
    onComplete({ topics: answeredTopics, messages });
  };

  const handleSaveDraft = () => {
    const answeredTopics = MEDICAL_TOPICS.filter((tp) => answered[tp.key]).map((tp) => tp.key);
    onSaveDraft({ topics: answeredTopics, messages });
  };

  return (
    <div className="recovery-history">
      <h1 className="recovery-consent__heading">{t('history.heading')}</h1>
      <p className="recovery-consent__sub">{t('history.sub')}</p>

      <div className="recovery-history__layout">
        {/* Topic progress sidebar */}
        <aside className="recovery-history__sidebar" role="navigation" aria-label={t('history.topics_covered')}>
          <div className="recovery-history__topics-header">
            <span>{t('history.topics_covered')}</span>
            <span className="recovery-history__completeness">{completeness}%</span>
          </div>
          <div className="recovery-history__topics-list">
            {MEDICAL_TOPICS.map((topic, i) => {
              const isDone = !!answered[topic.key];
              return (
                <div
                  key={topic.key}
                  className={`recovery-history__topic ${
                    isDone ? 'recovery-history__topic--done' :
                    i === currentTopicIdx ? 'recovery-history__topic--current' : ''
                  }`}
                >
                  <span className="recovery-history__topic-emoji" aria-hidden="true">{topic.emoji}</span>
                  <span className="recovery-history__topic-label">
                    {t(`history.topic_${topic.key}`)}
                  </span>
                  {isDone && <CheckCircle size={14} style={{ color: 'var(--recovery-primary)', marginLeft: 'auto' }} aria-hidden="true" />}
                </div>
              );
            })}
          </div>
          <div className="recovery-history__progress-bar">
            <div className="recovery-history__progress-fill" style={{ width: `${completeness}%` }} />
          </div>
        </aside>

        {/* Chat area */}
        <div className="recovery-history__chat">
          <div className="recovery-history__messages" role="log" aria-live="polite" aria-label={t('history.heading')}>
            {messages.map((msg) => (
              <div key={msg.id} className={`recovery-history__msg recovery-history__msg--${msg.role}`}>
                <div className="recovery-history__msg-avatar">
                  {msg.role === 'assistant' ? (
                    <MessageSquare size={18} aria-hidden="true" />
                  ) : (
                    <User size={18} aria-hidden="true" />
                  )}
                </div>
                <div className="recovery-history__msg-bubble">
                  {msg.content.split('\n').map((line, i) => (
                    <span key={i}>{line}<br /></span>
                  ))}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="recovery-history__msg recovery-history__msg--assistant">
                <div className="recovery-history__msg-avatar">
                  <MessageSquare size={18} aria-hidden="true" />
                </div>
                <div className="recovery-history__msg-bubble recovery-history__msg-typing" aria-label={t('history.typing')}>
                  <span /><span /><span />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="recovery-history__input-area">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('history.placeholder')}
              className="recovery-history__textarea"
              rows={2}
              disabled={isTyping}
              aria-label={t('history.placeholder')}
            />
            <div className="recovery-history__input-actions">
              <button
                type="button"
                className="recovery-btn recovery-btn--ghost"
                onClick={handleSkipTopic}
                disabled={isTyping}
                title={t('history.skip_question')}
              >
                <SkipForward size={16} aria-hidden="true" />
                {t('history.skip_question')}
              </button>
              <button
                type="button"
                className="recovery-btn recovery-btn--primary"
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                style={{ padding: '8px 20px', minHeight: 44 }}
              >
                <Send size={16} aria-hidden="true" />
                {t('history.send')}
              </button>
            </div>
          </div>

          {/* Bottom actions */}
          <div className="recovery-history__bottom-actions">
            <button type="button" className="recovery-btn recovery-btn--secondary" onClick={handleSaveDraft}>
              <Save size={16} aria-hidden="true" />
              {t('history.save_draft')}
            </button>
            <button
              type="button"
              className="recovery-btn recovery-btn--primary"
              onClick={handleFinish}
              disabled={answeredCount < 2}
              aria-disabled={answeredCount < 2}
              style={{ opacity: answeredCount >= 2 ? 1 : 0.5 }}
            >
              {t('history.finish')}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Crisis banner */}
      <div className="recovery-crisis-banner" role="complementary" aria-label={t('crisis_banner_aria')} style={{ marginTop: 24 }}>
        <ShieldAlert size={18} className="recovery-crisis-banner__icon" aria-hidden="true" />
        <span>{t('crisis_banner')}</span>
      </div>
    </div>
  );
}
